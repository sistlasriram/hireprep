'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, ArrowRight, Compass, Loader2 } from 'lucide-react';
import { AVAILABLE_ROADMAP_ROLES } from '@/lib/roadmaps';

const GUEST_STORAGE_KEY = 'hireprep_guest_roadmap_progress_v1';

function applyGuestProgress(role: string, rawItemsJson: string): string {
  if (typeof window === 'undefined') return rawItemsJson;
  try {
    const saved = JSON.parse(localStorage.getItem(GUEST_STORAGE_KEY) || '{}');
    const completedSet: number[] = saved[role] || [];
    const items = JSON.parse(rawItemsJson || '[]');
    const merged = items.map((item: any, idx: number) => ({
      ...item,
      completed: completedSet.includes(idx) ? true : Boolean(item.completed),
    }));
    return JSON.stringify(merged);
  } catch {
    return rawItemsJson;
  }
}

function saveGuestProgress(role: string, items: any[]) {
  if (typeof window === 'undefined') return;
  try {
    const saved = JSON.parse(localStorage.getItem(GUEST_STORAGE_KEY) || '{}');
    saved[role] = items
      .map((item, idx) => (item.completed ? idx : -1))
      .filter((idx) => idx !== -1);
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // ignore storage errors
  }
}

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>('Full Stack Developer');

  const fetchRoadmap = async () => {
    try {
      const res = await fetch('/api/roadmap');
      const data = await res.json();
      if (data.roadmap) {
        const guest = Boolean(data.isGuest);
        setIsGuest(guest);
        setSelectedRole(data.roadmap.targetRole);
        const itemsJson = guest
          ? applyGuestProgress(data.roadmap.targetRole, data.roadmap.itemsJson)
          : data.roadmap.itemsJson;
        setRoadmap({ ...data.roadmap, itemsJson });
      }
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleSelectRole = async (targetRole: string) => {
    setSelectedRole(targetRole);
    setSwitching(true);
    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetRole }),
      });
      const data = await res.json();
      if (res.ok && data.roadmap) {
        const guest = Boolean(data.isGuest);
        setIsGuest(guest);
        const itemsJson = guest
          ? applyGuestProgress(data.roadmap.targetRole, data.roadmap.itemsJson)
          : data.roadmap.itemsJson;
        setRoadmap({ ...data.roadmap, itemsJson });
      }
    } catch (err) {
      console.error('Failed to switch roadmap:', err);
    } finally {
      setSwitching(false);
    }
  };

  const handleToggleItem = async (idx: number, completed: boolean) => {
    if (!roadmap) return;
    const currentItems = JSON.parse(roadmap.itemsJson || '[]');
    if (!currentItems[idx]) return;

    const updatedItems = currentItems.map((item: any, i: number) =>
      i === idx ? { ...item, completed: !completed } : item
    );

    // Optimistic UI update
    setRoadmap({ ...roadmap, itemsJson: JSON.stringify(updatedItems) });

    if (isGuest || roadmap.id === 'guest') {
      saveGuestProgress(selectedRole, updatedItems);
      return;
    }

    try {
      const res = await fetch('/api/roadmap', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roadmapId: roadmap.id, itemIndex: idx, completed: !completed }),
      });
      const data = await res.json();
      if (res.ok && data.roadmap) {
        setRoadmap(data.roadmap);
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const items: any[] = roadmap ? JSON.parse(roadmap.itemsJson || '[]') : [];
  const completedCount = items.filter((i: any) => i.completed).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
            Personalized Placement Roadmaps
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Target Career Roadmaps</h1>
          <p className="text-slate-300 text-sm mt-1">
            Structured 4-week preparation paths with direct practice links across software, data, DevOps, & security roles.
          </p>
        </div>

        {totalCount > 0 && (
          <div className="bg-white/10 p-4 rounded-2xl border border-white/10 w-full sm:w-64 space-y-2 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
              <span>Roadmap Progress</span>
              <span className="text-brand-300">{progressPercent}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
              <div className="bg-brand-400 h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">
              {completedCount} of {totalCount} milestones completed
            </div>
          </div>
        )}
      </div>

      {isGuest && (
        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-brand-900">
          <div className="flex items-center gap-2 font-medium">
            <Compass className="w-4 h-4 text-brand-600 flex-shrink-0" />
            <span>You are viewing in guest mode (progress saved in this browser). Sign in as a candidate to sync your roadmap across devices.</span>
          </div>
          <Link href="/auth/login" className="px-4 py-1.5 rounded-lg bg-brand-600 text-white font-bold hover:bg-brand-500">
            Sign In
          </Link>
        </div>
      )}

      {/* Role Selection Tabs */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Select Target Career Path:</label>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_ROADMAP_ROLES.map((role) => (
            <button
              key={role}
              onClick={() => handleSelectRole(role)}
              disabled={switching}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                selectedRole === role
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Roadmap Items List */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-xl">{selectedRole} Roadmap</h3>
            {switching && <Loader2 className="w-4 h-4 text-brand-600 animate-spin" />}
          </div>
          <span className="text-xs text-slate-500 font-medium">Click a milestone to mark complete, or launch practice</span>
        </div>

        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : items.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">Select a target role above to generate your 4-week roadmap.</div>
        ) : (
          <div className="space-y-8">
            {[1, 2, 3, 4].map((w) => {
              const weekItems = items.filter((i: any) => i.week === w);
              if (weekItems.length === 0) return null;
              return (
                <div key={w} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-100 px-3 py-1 rounded-lg">
                      Week {w} Focus
                    </span>
                    <div className="h-[1px] flex-1 bg-slate-100"></div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {weekItems.map((item: any) => {
                      const globalIdx = items.indexOf(item);
                      return (
                        <div
                          key={`${w}-${globalIdx}`}
                          onClick={() => handleToggleItem(globalIdx, item.completed)}
                          className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                            item.completed
                              ? 'bg-emerald-50/70 border-emerald-200 text-slate-500'
                              : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-brand-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              {item.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                              )}
                              <div>
                                <div className={`text-sm font-bold ${item.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                                  {item.title}
                                </div>
                                {item.description && (
                                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.description}</p>
                                )}
                              </div>
                            </div>
                            <span
                              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded flex-shrink-0 ${
                                item.category === 'DSA'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.category === 'Aptitude'
                                  ? 'bg-blue-100 text-blue-800'
                                  : item.category === 'HR'
                                  ? 'bg-rose-100 text-rose-800'
                                  : item.category === 'Tests'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.category}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                            <span className="font-semibold text-slate-500">
                              {item.completed ? 'Completed' : 'Click card to mark done'}
                            </span>
                            {item.href && (
                              <Link
                                href={item.href}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-500"
                              >
                                <span>Start Practice</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
