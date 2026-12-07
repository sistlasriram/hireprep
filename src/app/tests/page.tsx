'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, Clock, ArrowRight, Code2, Layers, CheckCircle2 } from 'lucide-react';

export default function MockTestsPage() {
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tests')
      .then((res) => res.json())
      .then((data) => setTests(data.tests || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
            Placement Assessment Center
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Placement Mock Test Engine</h1>
          <p className="text-slate-300 text-sm mt-1">
            Real timed exam environment covering Aptitude, Logical Reasoning, Core CS (OS, DBMS, CN, COA), Advanced CS, and Coding Problems.
          </p>
        </div>
      </div>

      {/* Tests Grid */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3">Available Placement Tests</h3>

        {loading ? (
          <div className="h-64 bg-slate-100 animate-pulse rounded-2xl"></div>
        ) : tests.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">No mock tests available right now.</div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {tests.map((test) => {
              let sections: any[] = [];
              try {
                sections = JSON.parse(test.sectionsJson || '[]');
              } catch {
                sections = [];
              }

              return (
                <div key={test.id} className="p-6 rounded-3xl border border-slate-200 bg-slate-50 hover:border-brand-300 transition-all space-y-5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase border border-brand-200">
                        {test.category}
                      </span>
                      <div className="flex items-center gap-4 text-xs text-slate-600 font-semibold">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-brand-500" /> {test.durationMinutes} Minutes</span>
                        <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> {test.totalQuestions} Questions</span>
                        <span className="flex items-center gap-1"><Award className="w-4 h-4 text-amber-500" /> {test.totalMarks} Total Score</span>
                      </div>
                    </div>

                    <h4 className="font-extrabold text-slate-900 text-2xl">{test.title}</h4>

                    {sections.length > 0 && (
                      <div className="pt-2">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5" /> Test Sections & Marks Breakdown
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {sections.map((sec, i) => (
                            <div key={i} className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                              <div className="font-bold text-slate-800 truncate">{sec.name}</div>
                              <div className="text-slate-500 mt-0.5 flex items-center justify-between">
                                <span>{sec.questionsCount} {sec.name.includes('Coding') ? 'Problems' : 'Qs'}</span>
                                {sec.marks !== undefined && (
                                  <span className="font-bold text-brand-600">{sec.marks} Marks</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-slate-400" />
                      <span>Includes live MCQ + Interactive Coding Evaluation</span>
                    </div>
                    <Link
                      href={`/tests/${test.id}`}
                      className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all"
                    >
                      <span>Start Full Mock Test</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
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
