'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Search, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

export default function TechnicalNotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    const url = selectedCategory ? `/api/prepare/technical?category=${encodeURIComponent(selectedCategory)}` : '/api/prepare/technical';
    fetch(url)
      .then((res) => res.json())
      .then((data) => setNotes(data.notes || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            Technical Study Notes
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">CS Fundamentals Revision</h1>
          <p className="text-slate-300 text-sm mt-1">Structured notes for DBMS, SQL, OOP, OS, Networks & System Design.</p>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {['', 'DBMS & SQL', 'OOP', 'Operating Systems', 'Computer Networks'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat === '' ? 'All Topics' : cat}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div className="h-64 bg-slate-100 animate-pulse rounded-3xl"></div>
      ) : notes.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500">
          No revision notes available for this topic.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {notes.map((note) => (
            <div key={note.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-600 uppercase">{note.category}</span>
                  <span className="text-slate-400">{note.difficulty}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">{note.title}</h3>
                <p className="text-xs text-slate-600 font-medium">{note.summary}</p>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line font-normal">
                  {note.content}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
