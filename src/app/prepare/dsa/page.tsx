'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, ChevronLeft, ChevronRight, Code } from 'lucide-react';

export default function DSAPracticePage() {
  const [problems, setProblems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMatching, setTotalMatching] = useState(0);
  const [counts, setCounts] = useState({ all: 750, Easy: 250, Medium: 250, Hard: 250 });

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedDifficulty) params.set('difficulty', selectedDifficulty);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    params.set('page', String(page));
    params.set('limit', '30');

    fetch(`/api/prepare/dsa?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProblems(data.problems || []);
        setTotalPages(data.totalPages || 1);
        setTotalMatching(data.total ?? 0);
        if (data.counts) setCounts(data.counts);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedDifficulty, searchQuery, page]);

  const handleSelectDifficulty = (diff: string) => {
    setSelectedDifficulty(diff);
    setPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
            DSA Placement Platform
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Data Structures & Algorithms</h1>
          <p className="text-slate-300 text-sm mt-1">
            750 curated placement coding problems across Easy (250), Medium (250), and Hard (250).
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10 text-xs">
          <div>
            <div className="text-slate-400">Problem Bank</div>
            <div className="text-xl font-bold text-emerald-400">{counts.all} Total Problems</div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {[
            { key: '', label: `All Problems (${counts.all})`, activeCls: 'bg-slate-900 text-white shadow-md' },
            { key: 'Easy', label: `Easy (${counts.Easy})`, activeCls: 'bg-emerald-600 text-white shadow-md' },
            { key: 'Medium', label: `Medium (${counts.Medium})`, activeCls: 'bg-amber-600 text-white shadow-md' },
            { key: 'Hard', label: `Hard (${counts.Hard})`, activeCls: 'bg-rose-600 text-white shadow-md' },
          ].map((tab) => (
            <button
              key={tab.key || 'ALL'}
              onClick={() => handleSelectDifficulty(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                selectedDifficulty === tab.key
                  ? tab.activeCls
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by title or topic (e.g. DP, Trees)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Problems List */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
            <Code className="w-5 h-5 text-emerald-600" />
            <span>Curated Placement Problems</span>
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Showing {problems.length} of {totalMatching} problems (Page {page} of {totalPages})
          </span>
        </div>

        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : problems.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">
            No problems found matching your filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {problems.map((p) => {
              const topics: string[] = JSON.parse(p.topics || '[]');
              const companies: string[] = JSON.parse(p.companiesAsked || '[]');

              return (
                <div key={p.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 group">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                          p.difficulty === 'Easy'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.difficulty === 'Medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.difficulty}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">
                        {p.category}
                      </span>
                      <h4 className="font-bold text-slate-900 text-base group-hover:text-emerald-600 transition-colors">
                        {p.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>Topics: {topics.join(', ')}</span>
                      {p.timeComplexity && (
                        <span className="text-slate-400">• Time: {p.timeComplexity}</span>
                      )}
                      {companies.length > 0 && (
                        <span className="text-slate-400">• Asked in: {companies.join(', ')}</span>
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <span className="text-xs font-bold text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
