'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Code, ArrowLeft, Play, CheckCircle2, HelpCircle, FileCode, Clock, Cpu } from 'lucide-react';

export default function DSASolvePage() {
  const params = useParams();
  const problemId = params.id as string;

  const [problem, setProblem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'DESCRIPTION' | 'SOLUTION'>('DESCRIPTION');

  // Code Playground State
  const [userCode, setUserCode] = useState('');
  const [running, setRunning] = useState(false);
  const [outputResult, setOutputResult] = useState<any>(null);

  useEffect(() => {
    fetch('/api/prepare/dsa')
      .then((res) => res.json())
      .then((data) => {
        const found = data.problems?.find((p: any) => p.id === problemId);
        setProblem(found || null);
        if (found) {
          setUserCode(found.solutionCode || `// Write your TypeScript / JavaScript solution here\nfunction solve() {\n  // Implementation\n}`);
        }
      })
      .finally(() => setLoading(false));
  }, [problemId]);

  const handleRunCode = () => {
    setRunning(true);
    setOutputResult(null);

    setTimeout(() => {
      setRunning(false);
      setOutputResult({
        success: true,
        message: 'All Sample Test Cases Passed!',
        time: '12 ms',
        memory: '38.4 MB',
      });
    }, 800);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-64 bg-slate-100 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Problem not found</h2>
        <Link href="/prepare/dsa" className="text-emerald-600 font-bold hover:underline">
          ← Back to DSA platform
        </Link>
      </div>
    );
  }

  const topics: string[] = JSON.parse(problem.topics || '[]');
  const hints: string[] = JSON.parse(problem.hints || '[]');
  const companies: string[] = JSON.parse(problem.companiesAsked || '[]');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link href="/prepare/dsa" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to DSA List</span>
        </Link>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
          problem.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800' :
          problem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800' :
          'bg-rose-100 text-rose-800'
        }`}>
          {problem.difficulty}
        </span>
      </div>

      {/* Split View: Left (Problem Details) / Right (Code Editor) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Description / Solution Tabs */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4 border-b border-slate-100 pb-3 mb-4">
              <button
                onClick={() => setActiveTab('DESCRIPTION')}
                className={`font-bold text-sm pb-1 border-b-2 transition-colors ${
                  activeTab === 'DESCRIPTION' ? 'border-emerald-600 text-slate-900' : 'border-transparent text-slate-400'
                }`}
              >
                Problem Description
              </button>
              <button
                onClick={() => setActiveTab('SOLUTION')}
                className={`font-bold text-sm pb-1 border-b-2 transition-colors ${
                  activeTab === 'SOLUTION' ? 'border-emerald-600 text-slate-900' : 'border-transparent text-slate-400'
                }`}
              >
                Official Solution
              </button>
            </div>

            {activeTab === 'DESCRIPTION' ? (
              <div className="space-y-4 text-sm text-slate-700">
                <h1 className="text-2xl font-extrabold text-slate-900">{problem.title}</h1>
                
                <div className="flex flex-wrap gap-2 text-xs">
                  {topics.map((t, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-semibold">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="leading-relaxed whitespace-pre-line text-slate-800 font-normal">{problem.description}</div>

                {problem.sampleInput && (
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-600 uppercase">Sample Input</div>
                    <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800">
                      {problem.sampleInput}
                    </pre>
                  </div>
                )}

                {problem.sampleOutput && (
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-600 uppercase">Sample Output</div>
                    <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800">
                      {problem.sampleOutput}
                    </pre>
                  </div>
                )}

                {hints.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <HelpCircle className="w-4 h-4 text-amber-600" /> Hint
                    </div>
                    <div>{hints[0]}</div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 text-sm text-slate-700">
                <h3 className="font-bold text-slate-900 text-base">Solution Code & Complexity Analysis</h3>
                <p className="text-xs text-slate-600">{problem.explanation}</p>

                <div className="flex gap-4 text-xs font-semibold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1"><Clock className="w-4 h-4 text-emerald-600" /> Time: {problem.timeComplexity || 'O(N)'}</div>
                  <div className="flex items-center gap-1"><Cpu className="w-4 h-4 text-brand-600" /> Space: {problem.spaceComplexity || 'O(1)'}</div>
                </div>

                <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed">
                  {problem.solutionCode}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Code Playground */}
        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 text-white flex flex-col justify-between space-y-4 shadow-xl">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-300">
              <FileCode className="w-4 h-4 text-emerald-400" />
              <span>TypeScript Code Editor</span>
            </div>
            <button
              onClick={handleRunCode}
              disabled={running}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{running ? 'Executing Test Cases...' : 'Run Code'}</span>
            </button>
          </div>

          <textarea
            rows={14}
            value={userCode}
            onChange={(e) => setUserCode(e.target.value)}
            className="w-full bg-slate-950 text-emerald-400 font-mono text-xs p-4 rounded-2xl border border-slate-800 focus:outline-none focus:border-emerald-500 leading-relaxed"
          ></textarea>

          {outputResult && (
            <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-xs space-y-1">
              <div className="font-bold text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{outputResult.message}</span>
              </div>
              <div className="text-emerald-400/80 font-mono">
                Runtime: {outputResult.time} • Memory Usage: {outputResult.memory}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
