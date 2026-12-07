'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Sparkles, BookOpen, Search, Building2 } from 'lucide-react';

const HR_CATEGORIES = [
  '',
  'HR & Behavioral',
  'C & C++',
  'Java',
  'Python & JS',
  'OOPs',
  'Operating Systems',
  'DBMS & SQL',
  'Computer Networks',
  'DSA & System Design',
];

function parseCompanyTags(expectations: string): { companies: string[]; cleanText: string } {
  const match = expectations.match(/^\[Asked in:\s*([^\]]+)\]\s*(.*)$/i);
  if (!match) return { companies: [], cleanText: expectations };
  const companies = match[1]
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
  return { companies, cleanText: match[2] || '' };
}

export default function HRQuestionBankPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    fetch(`/api/prepare/hr?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data.questions || []);
        if (data.categoryCounts) setCategoryCounts(data.categoryCounts);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-semibold uppercase tracking-wider">
            HR & Technical-HR Interview Bank • {categoryCounts.all || questions.length} Questions
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">HR Question Bank & Frameworks</h1>
          <p className="text-slate-300 text-sm mt-1">
            Most frequently asked company interview questions across HR Behavioral, C/C++, Java, Python/JS, OOPs, OS, DBMS, CN & System Design.
          </p>
        </div>

        <Link
          href="/prepare/mock-hr"
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Try Interactive Mock HR</span>
        </Link>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {HR_CATEGORIES.map((cat) => {
            const count = cat === '' ? categoryCounts.all : categoryCounts[cat];
            return (
              <button
                key={cat || 'ALL'}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat === '' ? 'All Questions' : cat}
                {count !== undefined ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by question, company (TCS, Amazon), or topic..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-6">
        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-3xl"></div>
        ) : questions.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500 text-sm">
            No interview questions found matching your filter.
          </div>
        ) : (
          questions.map((q, idx) => {
            const { companies, cleanText } = parseCompanyTags(q.expectations || '');
            return (
              <div key={q.id || idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase text-rose-600 tracking-wider">{q.category}</span>
                      {companies.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 ml-1" />
                          {companies.map((comp) => (
                            <span
                              key={comp}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200"
                            >
                              {comp}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">{q.question}</h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-slate-600" />
                      <span>What Interviewer Expects</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{cleanText}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Common Mistakes to Avoid</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{q.commonMistakes}</p>
                  </div>
                </div>

                {/* Answer Framework */}
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Answer Framework</div>
                  <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 font-normal leading-relaxed whitespace-pre-line">
                    {q.framework}
                  </div>
                </div>

                {/* Sample Response */}
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Sample Strong Response</div>
                  <div className="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs font-normal leading-relaxed italic border border-slate-800">
                    "{q.sampleResponse}"
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
