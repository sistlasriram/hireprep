'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, CheckCircle2, XCircle, HelpCircle, ArrowRight, RefreshCw, Trophy, Target } from 'lucide-react';

export default function AptitudePracticePage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [stats, setStats] = useState({ correct: 0, wrong: 0 });

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const url = selectedCategory ? `/api/prepare/aptitude?category=${encodeURIComponent(selectedCategory)}` : '/api/prepare/aptitude';
      const res = await fetch(url);
      const data = await res.json();
      setQuestions(data.questions || []);
      setCurrentIndex(0);
      setSelectedOption(null);
      setIsAnswered(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory]);

  const currentQ = questions[currentIndex];

  const handleOptionSelect = (optionKey: string) => {
    if (isAnswered) return;
    setSelectedOption(optionKey);
    setIsAnswered(true);

    if (optionKey === currentQ.correctAnswer) {
      setStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
    } else {
      setStats((prev) => ({ ...prev, wrong: prev.wrong + 1 }));
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    }
  };

  const totalAttempted = stats.correct + stats.wrong;
  const accuracy = totalAttempted > 0 ? Math.round((stats.correct / totalAttempted) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Stats Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
            Placement Aptitude Hub
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Aptitude Practice Engine</h1>
          <p className="text-slate-300 text-sm mt-1">Master Quantitative, Logical Reasoning, Verbal & DI for placement exams.</p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10 text-xs">
          <div>
            <div className="text-slate-400">Score</div>
            <div className="text-xl font-bold text-emerald-400">{stats.correct} Correct</div>
          </div>
          <div className="h-8 w-[1px] bg-white/20"></div>
          <div>
            <div className="text-slate-400">Accuracy</div>
            <div className="text-xl font-bold text-brand-300">{accuracy}%</div>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {['', 'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-brand-600 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat === '' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {/* Question Card */}
      {loading ? (
        <div className="h-64 bg-slate-100 rounded-3xl animate-pulse"></div>
      ) : questions.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500">
          No practice questions available for this category yet.
        </div>
      ) : (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          
          <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-slate-100">
            <span className="font-bold text-brand-600 uppercase">{currentQ.category} • {currentQ.topic}</span>
            <span>Question {currentIndex + 1} of {questions.length}</span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
            {currentQ.question}
          </h2>

          {/* 4 Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'A', text: currentQ.optionA },
              { key: 'B', text: currentQ.optionB },
              { key: 'C', text: currentQ.optionC },
              { key: 'D', text: currentQ.optionD },
            ].map((opt) => {
              const isSelected = selectedOption === opt.key;
              const isCorrect = opt.key === currentQ.correctAnswer;

              let style = 'border-slate-200 bg-slate-50 text-slate-800 hover:border-brand-300';
              if (isAnswered) {
                if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                else if (isSelected && !isCorrect) style = 'border-rose-500 bg-rose-50 text-rose-900';
              }

              return (
                <button
                  key={opt.key}
                  disabled={isAnswered}
                  onClick={() => handleOptionSelect(opt.key)}
                  className={`p-4 rounded-2xl border text-left text-sm font-medium transition-all flex items-center justify-between gap-3 ${style}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {opt.key}
                    </span>
                    <span>{opt.text}</span>
                  </div>
                  {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                  {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          {isAnswered && (
            <div className="p-5 rounded-2xl bg-brand-50 border border-brand-100 text-brand-900 text-sm space-y-2">
              <div className="font-bold flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand-600" />
                <span>Detailed Explanation</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">{currentQ.explanation}</p>
            </div>
          )}

          {/* Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-400">Difficulty: <strong>{currentQ.difficulty}</strong></span>
            <button
              onClick={handleNext}
              disabled={!isAnswered || currentIndex >= questions.length - 1}
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md disabled:opacity-40 transition-all flex items-center gap-2"
            >
              <span>Next Question</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
