'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AptitudePracticePage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMatching, setTotalMatching] = useState(0);
  const [difficultyCounts, setDifficultyCounts] = useState({
    all: 600,
    Easy: 200,
    Medium: 200,
    Hard: 200,
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [stats, setStats] = useState({ correct: 0, wrong: 0 });

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.set('category', selectedCategory);
      if (selectedDifficulty) params.set('difficulty', selectedDifficulty);
      params.set('page', String(page));
      params.set('limit', '30');

      const res = await fetch(`/api/prepare/aptitude?${params.toString()}`);
      const data = await res.json();
      setQuestions(data.questions || []);
      setTotalPages(data.totalPages || 1);
      setTotalMatching(data.total ?? 0);
      if (data.difficultyCounts) setDifficultyCounts(data.difficultyCounts);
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
  }, [selectedCategory, selectedDifficulty, page]);

  const currentQ = questions[currentIndex];

  const handleOptionSelect = (optionKey: string) => {
    if (isAnswered || !currentQ) return;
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
    } else if (page < totalPages) {
      setPage((p) => p + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else if (page > 1) {
      setPage((p) => p - 1);
    }
  };

  const totalAttempted = stats.correct + stats.wrong;
  const accuracy = totalAttempted > 0 ? Math.round((stats.correct / totalAttempted) * 100) : 0;
  const globalQuestionNumber = (page - 1) * 30 + currentIndex + 1;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Stats Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider">
            Placement Aptitude Hub • 600 Questions
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Aptitude Practice Engine</h1>
          <p className="text-slate-300 text-sm mt-1">
            600 curated questions across Easy (200), Medium (200), and Hard (200) in Quant, Logical, Verbal & DI.
          </p>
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

      {/* Difficulty Category Tabs (Easy / Medium / Hard) */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: '', label: `All Difficulties (${difficultyCounts.all})`, activeCls: 'bg-slate-900 text-white shadow-md' },
            { key: 'Easy', label: `Easy (${difficultyCounts.Easy})`, activeCls: 'bg-emerald-600 text-white shadow-md' },
            { key: 'Medium', label: `Medium (${difficultyCounts.Medium})`, activeCls: 'bg-amber-600 text-white shadow-md' },
            { key: 'Hard', label: `Hard (${difficultyCounts.Hard})`, activeCls: 'bg-rose-600 text-white shadow-md' },
          ].map((tab) => (
            <button
              key={tab.key || 'ALL_DIFF'}
              onClick={() => {
                setSelectedDifficulty(tab.key);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedDifficulty === tab.key
                  ? tab.activeCls
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Subject Category Pills */}
        <div className="flex flex-wrap gap-2">
          {['', 'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'].map((cat) => (
            <button
              key={cat || 'ALL_CAT'}
              onClick={() => {
                setSelectedCategory(cat);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat === '' ? 'All Subjects' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Question Card */}
      {loading ? (
        <div className="h-64 bg-slate-100 rounded-3xl animate-pulse"></div>
      ) : !currentQ ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500">
          No practice questions available for this filter.
        </div>
      ) : (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-bold text-brand-600 uppercase">{currentQ.category} • {currentQ.topic}</span>
              <span
                className={`px-2 py-0.5 rounded font-bold ${
                  currentQ.difficulty === 'Easy'
                    ? 'bg-emerald-100 text-emerald-800'
                    : currentQ.difficulty === 'Medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {currentQ.difficulty}
              </span>
            </div>
            <span className="font-semibold text-slate-600">
              Question {globalQuestionNumber} of {totalMatching} (Set {page}/{totalPages})
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
            {currentQ.question}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['A', 'B', 'C', 'D'].map((optKey) => {
              const optValue = currentQ[`option${optKey}`];
              const isSelected = selectedOption === optKey;
              const isCorrect = optKey === currentQ.correctAnswer;

              let btnClass = 'border-slate-200 bg-slate-50 text-slate-800 hover:border-brand-300';
              if (isAnswered) {
                if (isCorrect) btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                else if (isSelected) btnClass = 'border-rose-500 bg-rose-50 text-rose-900';
                else btnClass = 'border-slate-100 bg-slate-50 text-slate-400 opacity-70';
              }

              return (
                <button
                  key={optKey}
                  disabled={isAnswered}
                  onClick={() => handleOptionSelect(optKey)}
                  className={`p-4 rounded-2xl border text-left text-sm font-medium transition-all flex items-center justify-between gap-3 ${btnClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {optKey}
                    </span>
                    <span>{optValue}</span>
                  </div>
                  {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                  {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-5 rounded-2xl bg-brand-50 border border-brand-100 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-brand-700 uppercase">
                <HelpCircle className="w-4 h-4" /> Step-by-Step Solution
              </div>
              <p className="text-sm text-brand-900 leading-relaxed font-medium">
                {currentQ.explanation}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                disabled={currentIndex === 0 && page === 1}
                onClick={handlePrev}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
              >
                Next Set (30) <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {currentIndex < questions.length - 1 || page < totalPages ? (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md flex items-center gap-2"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> All Questions Completed!
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
