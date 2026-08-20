'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Clock, CheckCircle2, ArrowRight, ArrowLeft, RefreshCw, Trophy, AlertTriangle, XCircle, HelpCircle } from 'lucide-react';

export default function LiveMockTestPage() {
  const params = useParams();
  const testId = params.id as string;
  const router = useRouter();

  const [test, setTest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(3600); // seconds
  const [submitted, setSubmitted] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/tests')
      .then((res) => res.json())
      .then((data) => {
        const found = data.tests?.find((t: any) => t.id === testId);
        setTest(found || null);
        if (found) setTimeLeft(found.durationMinutes * 60);
      })
      .finally(() => setLoading(false));
  }, [testId]);

  useEffect(() => {
    let timer: any = null;
    if (test && !submitted && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && !submitted) {
      handleSubmitTest();
    }
    return () => clearInterval(timer);
  }, [test, submitted, timeLeft]);

  const questions = test ? JSON.parse(test.questionsJson || '[]') : [];

  const handleSelectAnswer = (qId: string, optIdx: number) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmitTest = async () => {
    if (submitting) return;
    setSubmitting(true);

    const timeSpentSeconds = (test?.durationMinutes * 60) - timeLeft;

    try {
      const res = await fetch('/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId,
          userAnswers,
          timeSpentSeconds: timeSpentSeconds > 0 ? timeSpentSeconds : 10,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setTestResult(data.result);
        setSubmitted(true);
      }
    } catch (err) {
      alert('Error submitting test.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="h-64 bg-slate-100 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Test not found</h2>
        <Link href="/tests" className="text-brand-600 font-bold hover:underline">
          ← Back to Mock Tests
        </Link>
      </div>
    );
  }

  const currentQ = questions[currentIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Bar: Title & Live Countdown Timer */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">{test.category}</span>
          <h1 className="text-xl font-bold text-white">{test.title}</h1>
        </div>

        {!submitted ? (
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl text-brand-300 font-mono font-bold text-lg">
            <Clock className="w-5 h-5 text-brand-400" />
            <span>{formatTimer(timeLeft)}</span>
          </div>
        ) : (
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase">
            Test Submitted
          </span>
        )}
      </div>

      {submitted && testResult ? (
        /* COMPREHENSIVE SCORECARD RESULT DASHBOARD */
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
          <div className="text-center space-y-2 border-b border-slate-100 pb-6">
            <h2 className="text-3xl font-extrabold text-slate-900">Test Performance Summary</h2>
            <p className="text-xs text-slate-500">Detailed breakdown of score, accuracy, and section performance.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-5 rounded-2xl bg-brand-50 border border-brand-100">
              <div className="text-xs text-brand-700 font-bold uppercase">Score</div>
              <div className="text-3xl font-extrabold text-brand-900">{testResult.score} / {testResult.maxScore}</div>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100">
              <div className="text-xs text-emerald-700 font-bold uppercase">Accuracy</div>
              <div className="text-3xl font-extrabold text-emerald-900">{testResult.accuracyPercent}%</div>
            </div>
            <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-100">
              <div className="text-xs text-indigo-700 font-bold uppercase">Correct / Wrong</div>
              <div className="text-3xl font-extrabold text-indigo-900">{testResult.correctCount} / {testResult.wrongCount}</div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-100 border border-slate-200">
              <div className="text-xs text-slate-600 font-bold uppercase">Time Spent</div>
              <div className="text-3xl font-extrabold text-slate-900">{Math.round(testResult.timeSpentSeconds / 60)} m</div>
            </div>
          </div>

          <div className="text-center pt-4">
            <Link
              href="/tests"
              className="px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md inline-block"
            >
              Return to Tests Center
            </Link>
          </div>
        </div>
      ) : (
        /* LIVE QUESTION NAVIGATOR */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Question View */}
          <div className="lg:col-span-3 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-slate-100">
                <span className="font-bold text-brand-600 uppercase">{currentQ?.section}</span>
                <span>Question {currentIdx + 1} of {questions.length}</span>
              </div>

              <h2 className="text-xl font-bold text-slate-900 mt-4 leading-relaxed">
                {currentQ?.question}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                {currentQ?.options?.map((opt: string, optIdx: number) => {
                  const isSelected = userAnswers[currentQ.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectAnswer(currentQ.id, optIdx)}
                      className={`p-4 rounded-2xl border text-left text-sm font-medium transition-all flex items-center gap-3 ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-brand-300'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(currentIdx - 1)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs disabled:opacity-40"
              >
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx(currentIdx + 1)}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmitTest}
                  disabled={submitting}
                  className="px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                >
                  Submit Test
                </button>
              )}
            </div>

          </div>

          {/* Question Palette Sidebar */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Question Palette</h4>
            <div className="grid grid-cols-4 gap-2">
              {questions.map((q: any, idx: number) => {
                const isAnswered = userAnswers[q.id] !== undefined;
                const isCurrent = idx === currentIdx;

                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-10 h-10 rounded-xl font-bold text-xs transition-all ${
                      isCurrent
                        ? 'border-2 border-brand-600 bg-brand-600 text-white shadow-md'
                        : isAnswered
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSubmitTest}
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
            >
              Submit Complete Test
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
