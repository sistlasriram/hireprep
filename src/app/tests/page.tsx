'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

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
          <p className="text-slate-300 text-sm mt-1">Timed exam environment simulating TCS NQT, Amazon OA, and Full Placement tests.</p>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tests.map((test) => (
              <div key={test.id} className="p-6 rounded-3xl border border-slate-200 bg-slate-50 hover:border-brand-300 transition-all space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-bold uppercase">
                    {test.category}
                  </span>
                  <h4 className="font-bold text-slate-900 text-xl">{test.title}</h4>
                  <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400" /> {test.durationMinutes} Minutes</span>
                    <span>• {test.totalQuestions} Questions</span>
                    <span>• {test.totalMarks} Total Marks</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                  <Link
                    href={`/tests/${test.id}`}
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-sm flex items-center gap-2"
                  >
                    <span>Start Test</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
