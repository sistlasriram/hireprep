'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { HelpCircle, CheckCircle2, AlertTriangle, Sparkles, BookOpen, ArrowRight } from 'lucide-react';

export default function HRQuestionBankPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/prepare/hr')
      .then((res) => res.json())
      .then((data) => setQuestions(data.questions || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-semibold uppercase tracking-wider">
            HR Interview Preparation
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">HR Question Bank & Frameworks</h1>
          <p className="text-slate-300 text-sm mt-1">Master behavioral & situational HR questions with proven answer structures.</p>
        </div>

        <Link
          href="/prepare/mock-hr"
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Try Interactive Mock HR</span>
        </Link>
      </div>

      {/* Questions Accordion / Cards List */}
      <div className="space-y-6">
        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-3xl"></div>
        ) : (
          questions.map((q, idx) => (
            <div key={q.id || idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <span className="text-xs font-bold uppercase text-rose-600 tracking-wider">{q.category}</span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">{q.question}</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-slate-600" />
                    <span>What Interviewer Expects</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{q.expectations}</p>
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
          ))
        )}
      </div>

    </div>
  );
}
