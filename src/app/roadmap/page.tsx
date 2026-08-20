'use client';

import React, { useState, useEffect } from 'react';
import { Map, CheckCircle2, Circle, Sparkles, Award, Compass, Layers, CheckSquare } from 'lucide-react';

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState('Full Stack Developer');

  const availableRoles = [
    'Full Stack Developer',
    'Frontend Developer',
    'Backend Developer',
    'Software Developer (SDE)',
    'Data Analyst',
    'Data Scientist / ML Engineer',
    'DevOps & Cloud Engineer',
    'Mobile App Developer',
    'QA & Automation Test Engineer',
    'Cybersecurity Specialist',
  ];

  const fetchRoadmap = async () => {
    try {
      const res = await fetch('/api/roadmap');
      const data = await res.json();
      setRoadmap(data.roadmap || null);
      if (data.roadmap) setSelectedRole(data.roadmap.targetRole);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleSelectRole = async (targetRole: string) => {
    setSelectedRole(targetRole);
    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetRole }),
      });
      const data = await res.json();
      if (res.ok) {
        setRoadmap(data.roadmap);
      }
    } catch (err) {
      alert('Failed to generate roadmap.');
    }
  };

  const handleToggleItem = async (idx: number, completed: boolean) => {
    if (!roadmap) return;
    try {
      const res = await fetch('/api/roadmap', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roadmapId: roadmap.id, itemIndex: idx, completed: !completed }),
      });
      const data = await res.json();
      if (res.ok) {
        setRoadmap(data.roadmap);
      }
    } catch (err) {
      alert('Failed to update task.');
    }
  };

  const items = roadmap ? JSON.parse(roadmap.itemsJson || '[]') : [];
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
          <p className="text-slate-300 text-sm mt-1">Structured 4-week preparation paths across all software, data, DevOps, & security roles.</p>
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

      {/* Role Selection Tabs */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Select Target Career Path:</label>
        <div className="flex flex-wrap gap-2">
          {availableRoles.map((role) => (
            <button
              key={role}
              onClick={() => handleSelectRole(role)}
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
          <h3 className="font-bold text-slate-900 text-xl">{selectedRole} Roadmap</h3>
          <span className="text-xs text-slate-500 font-medium">Click items to mark complete</span>
        </div>

        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : items.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">Select a target role above to generate your 4-week roadmap.</div>
        ) : (
          <div className="space-y-8">
            {[1, 2, 3, 4].map((w) => {
              const weekItems = items.filter((i: any) => i.week === w);
              return (
                <div key={w} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-100 px-3 py-1 rounded-lg">
                      Week {w} Focus
                    </span>
                    <div className="h-[1px] flex-1 bg-slate-100"></div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {weekItems.map((item: any, idx: number) => {
                      const globalIdx = items.indexOf(item);
                      return (
                        <div
                          key={globalIdx}
                          onClick={() => handleToggleItem(globalIdx, item.completed)}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                            item.completed
                              ? 'bg-emerald-50/70 border-emerald-200 text-slate-500 line-through'
                              : 'bg-slate-50 border-slate-200 text-slate-900 font-medium hover:border-brand-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {item.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-400 flex-shrink-0" />
                            )}
                            <span className="text-sm font-semibold">{item.title}</span>
                          </div>
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded flex-shrink-0 ${
                            item.category === 'DSA' ? 'bg-emerald-100 text-emerald-800' :
                            item.category === 'Aptitude' ? 'bg-blue-100 text-blue-800' :
                            item.category === 'HR' ? 'bg-rose-100 text-rose-800' :
                            item.category === 'Tests' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {item.category}
                          </span>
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
