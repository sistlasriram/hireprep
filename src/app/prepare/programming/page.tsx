'use client';

import React, { useState } from 'react';
import { Layers, CheckCircle2, XCircle, Code, HelpCircle } from 'lucide-react';

export default function ProgrammingPracticePage() {
  const [selectedLang, setSelectedLang] = useState('Java');
  const [selectedAns, setSelectedAns] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const sampleQuestions: Record<string, any> = {
    Java: {
      title: 'Method Overriding & Polymorphism',
      code: `class Animal { void sound() { System.out.print("Animal "); } }\nclass Dog extends Animal { void sound() { System.out.print("Dog "); } }\npublic class Test {\n  public static void main(String[] args) {\n    Animal a = new Dog();\n    a.sound();\n  }\n}`,
      options: ['Animal', 'Dog', 'Compilation Error', 'Runtime Exception'],
      correct: 'Dog',
      explanation: 'Method resolution happens at runtime based on the actual object type (Dog), demonstrating Dynamic Method Dispatch.',
    },
    Python: {
      title: 'List Comprehension & Filtering',
      code: `print([x**2 for x in range(5) if x % 2 == 0])`,
      options: ['[0, 1, 4, 9, 16]', '[0, 4, 16]', '[1, 9]', '[0, 2, 4]'],
      correct: '[0, 4, 16]',
      explanation: 'range(5) produces 0, 1, 2, 3, 4. Even numbers are 0, 2, 4. Their squares are 0, 4, 16.',
    },
    'C++': {
      title: 'Pointers & Dereferencing',
      code: `int a = 10;\nint *p = &a;\n*p = 20;\nstd::cout << a;`,
      options: ['10', '20', 'Garbage Value', 'Compiler Error'],
      correct: '20',
      explanation: '*p modifies the value stored at address &a, so variable `a` becomes 20.',
    },
    C: {
      title: 'Pre-increment vs Post-increment',
      code: `int x = 5;\nint y = x++ + ++x;\nprintf("%d", y);`,
      options: ['10', '11', '12', 'Undefined Behavior'],
      correct: '12',
      explanation: 'First x++ yields 5 (x becomes 6). Then ++x increments x to 7 and yields 7. 5 + 7 = 12.',
    },
    JavaScript: {
      title: 'Event Loop & Promises Microtasks',
      code: `console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nconsole.log('4');`,
      options: ['1 2 3 4', '1 4 3 2', '1 4 2 3', '1 3 4 2'],
      correct: '1 4 3 2',
      explanation: 'Synchronous logs 1 & 4 run first. Microtasks (Promise.then) run next (3), followed by macrotasks (setTimeout - 2).',
    },
  };

  const currentQ = sampleQuestions[selectedLang];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold uppercase tracking-wider">
            Programming Practice
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Core Language Concepts & MCQs</h1>
          <p className="text-slate-300 text-sm mt-1">Practice C, C++, Java, Python, and JavaScript interview questions.</p>
        </div>
      </div>

      {/* Language Pills */}
      <div className="flex flex-wrap gap-2">
        {['Java', 'Python', 'C++', 'C', 'JavaScript'].map((lang) => (
          <button
            key={lang}
            onClick={() => {
              setSelectedLang(lang);
              setSelectedAns(null);
              setIsAnswered(false);
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              selectedLang === lang
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      {/* Question Card */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900">{currentQ.title}</h2>

        <pre className="p-4 rounded-2xl bg-slate-900 text-purple-300 font-mono text-xs overflow-x-auto leading-relaxed">
          {currentQ.code}
        </pre>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {currentQ.options.map((opt: string) => {
            const isSelected = selectedAns === opt;
            const isCorrect = opt === currentQ.correct;

            let style = 'border-slate-200 bg-slate-50 text-slate-800 hover:border-purple-300';
            if (isAnswered) {
              if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
              else if (isSelected && !isCorrect) style = 'border-rose-500 bg-rose-50 text-rose-900';
            }

            return (
              <button
                key={opt}
                disabled={isAnswered}
                onClick={() => {
                  setSelectedAns(opt);
                  setIsAnswered(true);
                }}
                className={`p-4 rounded-2xl border text-left text-sm font-medium transition-all flex items-center justify-between gap-3 ${style}`}
              >
                <span>{opt}</span>
                {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="p-5 rounded-2xl bg-purple-50 border border-purple-100 text-purple-900 text-sm space-y-1">
            <div className="font-bold flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-purple-600" /> Explanation
            </div>
            <p className="text-xs text-slate-700">{currentQ.explanation}</p>
          </div>
        )}
      </div>

    </div>
  );
}
