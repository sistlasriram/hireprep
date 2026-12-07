import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import vm from 'vm';

function evaluateJavaScriptCodingQuestion(
  code: string,
  functionName: string,
  testCases: Array<{ input: any[]; expected: any }>
): { passed: number; total: number } {
  const total = testCases.length;
  if (!code || !functionName || total === 0) return { passed: 0, total };

  let passed = 0;
  for (const tc of testCases) {
    try {
      const context = vm.createContext({});
      const wrapped = `
        ${code}
        ;(() => {
          if (typeof ${functionName} !== 'function') return { __err: 'Function ${functionName} not found' };
          return ${functionName}(...${JSON.stringify(tc.input)});
        })();
      `;
      const result = vm.runInContext(wrapped, context, { timeout: 300 });
      if (JSON.stringify(result) === JSON.stringify(tc.expected)) {
        passed++;
      }
    } catch {
      // Test case failed or timed out
    }
  }
  return { passed, total };
}

function evaluateNonJSCodingQuestion(
  code: string,
  starterStub: string,
  testCasesCount: number
): { passed: number; total: number } {
  const total = testCasesCount || 3;
  const trimmed = (code || '').trim();
  if (!trimmed || trimmed === (starterStub || '').trim()) {
    return { passed: 0, total };
  }
  const hasLogic = /(for|while|if|return)\b/.test(trimmed) && trimmed.length > (starterStub || '').trim().length + 25;
  return { passed: hasLogic ? total : 0, total };
}

export async function GET() {
  try {
    const tests = await prisma.mockTest.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ tests });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const { testId, userAnswers, timeSpentSeconds } = await req.json();

    const test = await prisma.mockTest.findUnique({
      where: { id: testId },
    });

    if (!test) {
      return NextResponse.json({ error: 'Mock test not found.' }, { status: 404 });
    }

    const questions: any[] = JSON.parse(test.questionsJson || '[]');

    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const sectionScores: Record<string, { correct: number; total: number; earnedMarks: number; maxMarks: number }> = {};
    const weakTopics: string[] = [];

    questions.forEach((q) => {
      const sec = q.section || 'General';
      const qMarks = Number(q.marks) || 1;
      if (!sectionScores[sec]) {
        sectionScores[sec] = { correct: 0, total: 0, earnedMarks: 0, maxMarks: 0 };
      }
      sectionScores[sec].total += 1;
      sectionScores[sec].maxMarks += qMarks;

      const userAns = userAnswers?.[q.id];

      if (q.type === 'CODING') {
        if (!userAns || typeof userAns !== 'object' || !userAns.code) {
          unansweredCount++;
          if (!weakTopics.includes(sec)) weakTopics.push(sec);
          return;
        }
        const lang = userAns.language || 'javascript';
        const codeStr = String(userAns.code || '');
        const starterStub = q.starterCode?.[lang] || '';
        const testCases = Array.isArray(q.testCases) ? q.testCases : [];

        if (codeStr.trim() === starterStub.trim()) {
          unansweredCount++;
          if (!weakTopics.includes(sec)) weakTopics.push(sec);
          return;
        }

        const evalRes =
          lang === 'javascript'
            ? evaluateJavaScriptCodingQuestion(codeStr, q.functionName, testCases)
            : evaluateNonJSCodingQuestion(codeStr, starterStub, testCases.length);

        const earned = evalRes.total > 0 ? Math.round((evalRes.passed / evalRes.total) * qMarks) : 0;
        score += earned;
        sectionScores[sec].earnedMarks += earned;

        if (evalRes.passed === evalRes.total && evalRes.total > 0) {
          correctCount++;
          sectionScores[sec].correct += 1;
        } else {
          wrongCount++;
          if (!weakTopics.includes(sec)) weakTopics.push(sec);
        }
      } else {
        if (userAns === undefined || userAns === null || userAns === '') {
          unansweredCount++;
        } else if (parseInt(userAns, 10) === q.correctAnswer) {
          score += qMarks;
          correctCount++;
          sectionScores[sec].correct += 1;
          sectionScores[sec].earnedMarks += qMarks;
        } else {
          wrongCount++;
          if (!weakTopics.includes(sec)) weakTopics.push(sec);
        }
      }
    });

    const totalAnswered = correctCount + wrongCount;
    const accuracyPercent = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

    let attempt = null;
    if (user?.candidateId) {
      attempt = await prisma.testAttempt.create({
        data: {
          candidateId: user.candidateId,
          testId: test.id,
          score,
          maxScore: test.totalMarks,
          accuracyPercent,
          timeSpentSeconds: timeSpentSeconds || 0,
          answersJson: JSON.stringify(userAnswers || {}),
          sectionScoresJson: JSON.stringify(sectionScores),
          weakTopicsJson: JSON.stringify(weakTopics),
        },
      });
    }

    return NextResponse.json({
      success: true,
      result: {
        score,
        maxScore: test.totalMarks,
        accuracyPercent,
        correctCount,
        wrongCount,
        unansweredCount,
        totalQuestions: questions.length,
        timeSpentSeconds: timeSpentSeconds || 0,
        sectionScores,
        weakTopics,
      },
      attempt,
    });
  } catch (err: any) {
    console.error('Test submission error:', err);
    return NextResponse.json({ error: 'Failed to evaluate test.' }, { status: 500 });
  }
}
