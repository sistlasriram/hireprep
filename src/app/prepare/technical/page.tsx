'use client';

import React, { useState, useEffect } from 'react';
import { Search, BookOpen, CheckCircle2, Circle, Tag } from 'lucide-react';

const REVISED_STORAGE_KEY = 'hireprep_revised_technical_notes_v1';

const CATEGORIES = [
  '',
  'DBMS & SQL',
  'Operating Systems',
  'Computer Networks',
  'OOP',
  'Computer Architecture (COA)',
  'System Design & DSA',
];

export default function TechnicalNotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [revisedIds, setRevisedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(REVISED_STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setRevisedIds(saved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    fetch(`/api/prepare/technical?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setNotes(data.notes || []);
        if (data.categoryCounts) setCategoryCounts(data.categoryCounts);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchQuery]);

  const toggleRevised = (id: string) => {
    setRevisedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(REVISED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalNotes = categoryCounts.all || notes.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            Technical Study Notes
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">CS Fundamentals Revision</h1>
          <p className="text-slate-300 text-sm mt-1">
            Structured interview-grade notes for DBMS & SQL, Operating Systems, Computer Networks, OOP, COA, and System Design & DSA.
          </p>
        </div>

        <div className="bg-white/10 p-4 rounded-2xl border border-white/10 text-xs min-w-[200px]">
          <div className="text-slate-400 font-semibold uppercase tracking-wider">Revision Progress</div>
          <div className="text-xl font-extrabold text-amber-300 mt-1">
            {revisedIds.length} / {totalNotes} Revised
          </div>
        </div>
      </div>

      {/* Categories & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const count = cat === '' ? categoryCounts.all : categoryCounts[cat];
            return (
              <button
                key={cat || 'ALL'}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat === '' ? 'All Topics' : cat}
                {count !== undefined ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes (e.g. ACID, Paging, TCP)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="h-64 bg-slate-100 animate-pulse rounded-3xl"></div>
      ) : notes.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500 text-sm">
          No revision notes found matching your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {notes.map((note) => {
            const tags: string[] = (() => {
              try {
                return JSON.parse(note.tags || '[]');
              } catch {
                return [];
              }
            })();
            const isRevised = revisedIds.includes(note.id);

            return (
              <div
                key={note.id}
                className={`bg-white p-6 rounded-3xl border shadow-sm space-y-4 flex flex-col justify-between transition-all ${
                  isRevised ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold uppercase border border-amber-200">
                        {note.category}
                      </span>
                      <span className="text-slate-500 font-medium">{note.topic}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        note.difficulty === 'Easy'
                          ? 'bg-emerald-50 text-emerald-700'
                          : note.difficulty === 'Medium'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {note.difficulty}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-slate-900 flex items-start gap-2">
                    <BookOpen className="w-5 h-5 text-amber-600 flex-shrink-0 mt-1" />
                    <span>{note.title}</span>
                  </h3>

                  <p className="text-xs text-slate-600 font-medium leading-relaxed">{note.summary}</p>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line font-mono">
                    {note.content}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tags.map((t, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                        <Tag className="w-2.5 h-2.5" /> {t}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => toggleRevised(note.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      isRevised
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isRevised ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Revised</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        <span>Mark as Revised</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
