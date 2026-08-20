'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, ArrowRight, RefreshCw, Trophy, AlertCircle } from 'lucide-react';

export default function MockHRPage() {
  const [started, setStarted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  const mockQuestions = [
    'Tell me about yourself and your technical background.',
    'Why do you want to join our organization?',
    'Describe a challenging technical project problem you solved and how you handled it.',
    'What is your biggest weakness and how are you working to improve it?',
  ];

  const handleNextQuestion = () => {
    if (!currentInput.trim()) return;

    const newAnswers = [
      ...answers,
      { question: mockQuestions[currentQIndex], answer: currentInput.trim() },
    ];
    setAnswers(newAnswers);
    setCurrentInput('');

    if (currentQIndex < mockQuestions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      // Finished all questions -> Submit for evaluation
      submitEvaluation(newAnswers);
    }
  };

  const submitEvaluation = async (finalAnswers: any[]) => {
    setLoading(true);
    try {
      const res = await fetch('/api/prepare/mock-hr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = await res.json();
      if (res.ok) {
        setReport(data.report);
      }
    } catch (err) {
      alert('Failed to evaluate mock interview.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-8 rounded-3xl shadow-xl text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Simulated HR Interview Simulator</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Interactive Mock HR Interview</h1>
        <p className="text-slate-300 text-sm max-w-xl mx-auto">
          Practice responding to realistic behavioral interview questions and receive a comprehensive score report with feedback.
        </p>
      </div>

      {!started ? (
        <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm text-center space-y-6">
          <h2 className="text-2xl font-bold text-slate-900">Ready to start your practice interview?</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You will answer 4 core HR questions. Provide detailed responses as if you were in a live video/audio interview.
          </p>
          <button
            onClick={() => setStarted(true)}
            className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md transition-all inline-flex items-center gap-2"
          >
            <span>Start Mock Interview</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : report ? (
        /* FINAL REPORT */
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
          
          <div className="text-center space-y-2 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Evaluation Complete</span>
            <h2 className="text-3xl font-extrabold text-slate-900">Your HR Interview Performance Report</h2>
          </div>

          {/* Scorecard Box */}
          <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 text-center space-y-2">
            <div className="text-xs text-indigo-700 font-bold uppercase tracking-wider">Overall Communication & Relevance Score</div>
            <div className="text-5xl font-extrabold text-indigo-900">{report.scorePercent}%</div>
            <p className="text-xs text-slate-600 max-w-md mx-auto">{report.overallFeedback}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-3">
              <h3 className="font-bold text-emerald-900 text-base flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Key Strengths
              </h3>
              <ul className="space-y-2 text-xs text-emerald-900">
                {report.strengths.map((s: string, idx: number) => (
                  <li key={idx}>✓ {s}</li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 space-y-3">
              <h3 className="font-bold text-amber-900 text-base flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600" /> Areas to Improve
              </h3>
              <ul className="space-y-2 text-xs text-amber-900">
                {report.improvements.map((imp: string, idx: number) => (
                  <li key={idx}>• {imp}</li>
                ))}
              </ul>
            </div>

          </div>

          <div className="text-center pt-4">
            <button
              onClick={() => {
                setStarted(false);
                setReport(null);
                setCurrentQIndex(0);
                setAnswers([]);
              }}
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
            >
              Take Another Mock Interview
            </button>
          </div>

        </div>
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <h3 className="font-bold text-slate-900">Evaluating your interview responses...</h3>
        </div>
      ) : (
        /* INTERVIEW QUESTION STEP */
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-100 pb-3">
            <span>Question {currentQIndex + 1} of {mockQuestions.length}</span>
            <span className="font-bold text-indigo-600">Simulated Interview Round</span>
          </div>

          <h2 className="text-xl font-bold text-slate-900 leading-relaxed">
            "{mockQuestions[currentQIndex]}"
          </h2>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Your Answer</label>
            <textarea
              rows={6}
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              placeholder="Type your response here. High scoring answers use specific STAR project examples..."
              className="w-full p-4 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
            ></textarea>
          </div>

          <div className="pt-2 flex items-center justify-end">
            <button
              onClick={handleNextQuestion}
              disabled={!currentInput.trim()}
              className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md disabled:opacity-40 flex items-center gap-2"
            >
              <span>{currentQIndex < mockQuestions.length - 1 ? 'Next Question' : 'Submit for Evaluation'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
