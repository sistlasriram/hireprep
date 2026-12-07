'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Clock, CheckCircle2, Code2, Play, Trophy, AlertCircle, Layers } from 'lucide-react';

export default function LiveMockTestPage() {
  const params = useParams();
  const testId = params.id as string;

  const [test, setTest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeSectionFilter, setActiveSectionFilter] = useState<string>('ALL');
  const [userAnswers, setUserAnswers] = useState<Record<string, any>>({});
  const [codingLangs, setCodingLangs] = useState<Record<string, string>>({});
  const [sampleRunOutput, setSampleRunOutput] = useState<Record<string, { passed: number; total: number; details: string[] }>>({});
  const [timeLeft, setTimeLeft] = useState(9000);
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
    } else if (test && timeLeft === 0 && !submitted) {
      handleSubmitTest();
    }
    return () => clearInterval(timer);
  }, [test, submitted, timeLeft]);

  const questions: any[] = useMemo(() => {
    if (!test) return [];
    try {
      return JSON.parse(test.questionsJson || '[]');
    } catch {
      return [];
    }
  }, [test]);

  const sectionsList: string[] = useMemo(() => {
    const seen: string[] = [];
    questions.forEach((q) => {
      if (q.section && !seen.includes(q.section)) seen.push(q.section);
    });
    return seen;
  }, [questions]);

  const handleSelectAnswer = (qId: string, optIdx: number) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleCodingChange = (q: any, lang: string, code: string) => {
    if (submitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [q.id]: { language: lang, code },
    }));
  };

  const handleLanguageSwitch = (q: any, newLang: string) => {
    setCodingLangs((prev) => ({ ...prev, [q.id]: newLang }));
    const currentAns = userAnswers[q.id];
    const stub = q.starterCode?.[newLang] || '';
    if (!currentAns || currentAns.language !== newLang) {
      setUserAnswers((prev) => ({
        ...prev,
        [q.id]: { language: newLang, code: stub },
      }));
    }
  };

  const handleRunSampleTests = (q: any) => {
    const lang = codingLangs[q.id] || 'javascript';
    const code = userAnswers[q.id]?.code ?? q.starterCode?.[lang] ?? '';
    const testCases = q.testCases || [];

    if (lang !== 'javascript') {
      setSampleRunOutput((prev) => ({
        ...prev,
        [q.id]: {
          passed: 0,
          total: testCases.length,
          details: [
            `Syntax saved for ${lang.toUpperCase()}. Note: Live browser execution runs JavaScript; ${lang.toUpperCase()} code will be evaluated upon final submission.`,
          ],
        },
      }));
      return;
    }

    let passed = 0;
    const details: string[] = [];
    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      try {
        const runner = new Function(`
          "use strict";
          ${code}
          if (typeof ${q.functionName} !== 'function') {
            throw new Error('Function ${q.functionName} is not defined.');
          }
          return ${q.functionName}(...${JSON.stringify(tc.input)});
        `);
        const actual = runner();
        const ok = JSON.stringify(actual) === JSON.stringify(tc.expected);
        if (ok) {
          passed++;
          details.push(`Case ${i + 1}: PASS (${tc.displayInput} -> ${JSON.stringify(actual)})`);
        } else {
          details.push(`Case ${i + 1}: FAIL (Expected ${tc.displayOutput}, got ${JSON.stringify(actual)})`);
        }
      } catch (err: any) {
        details.push(`Case ${i + 1}: ERROR (${err.message})`);
      }
    }

    setSampleRunOutput((prev) => ({
      ...prev,
      [q.id]: { passed, total: testCases.length, details },
    }));
  };

  const handleSubmitTest = async () => {
    if (submitting) return;
    setSubmitting(true);

    const timeSpentSeconds = (test?.durationMinutes || 150) * 60 - timeLeft;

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
      } else {
        alert(data.error || 'Error submitting test.');
      }
    } catch {
      alert('Error submitting test.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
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
  const isCoding = currentQ?.type === 'CODING';
  const currentLang = (currentQ && codingLangs[currentQ.id]) || 'javascript';
  const currentCode =
    (currentQ && userAnswers[currentQ.id]?.code !== undefined
      ? userAnswers[currentQ.id].code
      : currentQ?.starterCode?.[currentLang]) || '';

  const paletteIndices = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => activeSectionFilter === 'ALL' || q.section === activeSectionFilter);

  const answeredCount = questions.filter((q) => {
    const ans = userAnswers[q.id];
    if (q.type === 'CODING') {
      if (!ans || typeof ans !== 'object') return false;
      const stub = q.starterCode?.[ans.language || 'javascript'] || '';
      return Boolean(ans.code && ans.code.trim() !== stub.trim());
    }
    return ans !== undefined && ans !== null && ans !== '';
  }).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Bar: Title & Live Countdown Timer */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">
            {test.category} • {questions.length} Questions • {test.totalMarks} Marks
          </span>
          <h1 className="text-xl font-bold text-white mt-0.5">{test.title}</h1>
        </div>

        {!submitted ? (
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-300 font-semibold">
              Answered: <span className="text-emerald-400 font-bold">{answeredCount}</span> / {questions.length}
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl text-brand-300 font-mono font-bold text-lg">
              <Clock className="w-5 h-5 text-brand-400" />
              <span>{formatTimer(timeLeft)}</span>
            </div>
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
            <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-2">
              <Trophy className="w-7 h-7" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900">Test Performance Summary</h2>
            <p className="text-xs text-slate-500">Detailed breakdown of score out of {testResult.maxScore}, accuracy, and category performance.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-5 rounded-2xl bg-brand-50 border border-brand-100">
              <div className="text-xs text-brand-700 font-bold uppercase">Total Score</div>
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
              <div className="text-3xl font-extrabold text-slate-900">{Math.max(1, Math.round(testResult.timeSpentSeconds / 60))} m</div>
            </div>
          </div>

          {/* Section-Wise Breakdown */}
          {testResult.sectionScores && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-brand-600" /> Section-Wise Score Breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(testResult.sectionScores).map(([secName, stats]: [string, any]) => {
                  const pct = stats.maxMarks > 0 ? Math.round((stats.earnedMarks / stats.maxMarks) * 100) : 0;
                  return (
                    <div key={secName} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                      <div className="font-bold text-slate-800 text-xs truncate">{secName}</div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-extrabold text-brand-700">
                          {stats.earnedMarks} / {stats.maxMarks} <span className="text-xs font-normal text-slate-500">pts</span>
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          {stats.correct}/{stats.total} Qs
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-brand-600 h-1.5 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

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
        <div className="space-y-4">
          {/* Section Jump Tabs */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveSectionFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeSectionFilter === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All ({questions.length})
            </button>
            {sectionsList.map((sec) => {
              const firstIdx = questions.findIndex((q) => q.section === sec);
              const count = questions.filter((q) => q.section === sec).length;
              return (
                <button
                  key={sec}
                  onClick={() => {
                    setActiveSectionFilter(sec);
                    if (firstIdx >= 0) setCurrentIdx(firstIdx);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    activeSectionFilter === sec
                      ? 'bg-brand-600 text-white'
                      : currentQ?.section === sec
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {sec} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Question View */}
            <div className="lg:col-span-3 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-brand-600 uppercase">{currentQ?.section}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                      {currentQ?.marks || 1} {currentQ?.marks > 1 ? 'Marks' : 'Mark'}
                    </span>
                    {isCoding && currentQ?.difficulty && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold">
                        {currentQ.difficulty}
                      </span>
                    )}
                  </div>
                  <span>Question {currentIdx + 1} of {questions.length}</span>
                </div>

                {isCoding ? (
                  <div className="mt-4 space-y-5">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                        <Code2 className="w-5 h-5 text-brand-600" /> {currentQ.title}
                      </h2>
                      <p className="text-sm text-slate-700 mt-2 leading-relaxed">{currentQ.question}</p>
                      {currentQ.constraints && (
                        <div className="mt-2 text-xs font-mono bg-slate-100 text-slate-700 p-2.5 rounded-xl border border-slate-200">
                          <strong>Constraints:</strong> {currentQ.constraints}
                        </div>
                      )}
                    </div>

                    {/* Sample Test Cases */}
                    {currentQ.testCases && currentQ.testCases.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {currentQ.testCases.map((tc: any, idx: number) => (
                          <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
                            <div className="font-bold text-slate-500">Sample Case {idx + 1}</div>
                            <div className="text-slate-800 truncate">In: {tc.displayInput}</div>
                            <div className="text-emerald-700 font-bold">Out: {tc.displayOutput}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Code Editor */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold text-slate-700">Language:</label>
                          <select
                            value={currentLang}
                            onChange={(e) => handleLanguageSwitch(currentQ, e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                          >
                            <option value="javascript">JavaScript (Live Runner)</option>
                            <option value="python">Python</option>
                            <option value="cpp">C++</option>
                            <option value="java">Java</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRunSampleTests(currentQ)}
                          className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5 text-emerald-400" /> Run Sample Tests
                        </button>
                      </div>

                      <textarea
                        value={currentCode}
                        onChange={(e) => handleCodingChange(currentQ, currentLang, e.target.value)}
                        rows={11}
                        spellCheck={false}
                        className="w-full p-4 rounded-2xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />

                      {sampleRunOutput[currentQ.id] && (
                        <div className="p-4 rounded-2xl bg-slate-900 text-slate-200 font-mono text-xs space-y-1.5 border border-slate-700">
                          <div className="font-bold text-brand-300 flex items-center gap-1.5">
                            {sampleRunOutput[currentQ.id].passed === sampleRunOutput[currentQ.id].total ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-amber-400" />
                            )}
                            Passed {sampleRunOutput[currentQ.id].passed} / {sampleRunOutput[currentQ.id].total} Sample Cases
                          </div>
                          {sampleRunOutput[currentQ.id].details.map((line, i) => (
                            <div key={i} className="text-slate-300">{line}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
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
                  </>
                )}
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
                    {submitting ? 'Submitting...' : 'Submit Test'}
                  </button>
                )}
              </div>
            </div>

            {/* Question Palette Sidebar */}
            <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h4 className="font-bold text-slate-900 text-sm">Question Palette</h4>
                  <span className="text-xs font-semibold text-slate-500">{paletteIndices.length} shown</span>
                </div>

                <div className="grid grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
                  {paletteIndices.map(({ q, idx }) => {
                    const ans = userAnswers[q.id];
                    const isAnswered =
                      q.type === 'CODING'
                        ? Boolean(ans?.code && ans.code.trim() !== (q.starterCode?.[ans.language || 'javascript'] || '').trim())
                        : ans !== undefined && ans !== null && ans !== '';
                    const isCurrent = idx === currentIdx;

                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentIdx(idx)}
                        title={q.section}
                        className={`h-9 rounded-xl font-bold text-xs transition-all ${
                          isCurrent
                            ? 'border-2 border-brand-600 bg-brand-600 text-white shadow-md'
                            : isAnswered
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : q.type === 'CODING'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleSubmitTest}
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
              >
                {submitting ? 'Evaluating...' : 'Submit Complete Test'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
