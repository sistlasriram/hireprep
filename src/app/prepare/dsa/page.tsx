'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Code, CheckCircle2, ArrowRight, Sparkles, Filter, Building2 } from 'lucide-react';

export default function DSAPracticePage() {
  const [problems, setProblems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedDifficulty) params.set('difficulty', selectedDifficulty);

    fetch(`/api/prepare/dsa?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => setProblems(data.problems || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedDifficulty]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
            DSA Placement Platform
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Data Structures & Algorithms</h1>
          <p className="text-slate-300 text-sm mt-1">Master top placement coding questions asked in Amazon, Google, TCS, & Microsoft.</p>
        </div>

        <div className="flex items-center gap-3 bg-white/10 p-4 rounded-2xl border border-white/10 text-xs">
          <div>
            <div className="text-slate-400">Target Problems</div>
            <div className="text-xl font-bold text-emerald-400">{problems.length} Available</div>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {['', 'Beginner', 'Intermediate', 'Advanced'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat === '' ? 'All Levels' : cat}
          </button>
        ))}
      </div>

      {/* Problems List */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">Curated Placement Problems</h3>

        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : problems.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">
            No problems found for this category.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {problems.map((p) => {
              const topics: string[] = JSON.parse(p.topics || '[]');
              const companies: string[] = JSON.parse(p.companiesAsked || '[]');

              return (
                <div key={p.id} className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 group">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        p.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800' :
                        p.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {p.difficulty}
                      </span>
                      <h4 className="font-bold text-slate-900 text-base group-hover:text-emerald-600 transition-colors">
                        {p.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>Topics: {topics.join(', ')}</span>
                      {companies.length > 0 && (
                        <span className="text-slate-400">| Asked in: {companies.join(', ')}</span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/prepare/dsa/${p.id}`}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm flex items-center gap-2 flex-shrink-0"
                  >
                    <span>Solve Problem</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
