import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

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

    const questions: Array<{ id: string; section: string; question: string; options: string[]; correctAnswer: number; marks: number }> = JSON.parse(test.questionsJson || '[]');

    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const sectionScores: Record<string, { correct: number; total: number }> = {};
    const weakTopics: string[] = [];

    questions.forEach((q, idx) => {
      const sec = q.section || 'General';
      if (!sectionScores[sec]) sectionScores[sec] = { correct: 0, total: 0 };
      sectionScores[sec].total += 1;

      const userAns = userAnswers[q.id];
      if (userAns === undefined || userAns === null) {
        unansweredCount++;
      } else if (parseInt(userAns) === q.correctAnswer) {
        score += q.marks;
        correctCount++;
        sectionScores[sec].correct += 1;
      } else {
        wrongCount++;
        if (!weakTopics.includes(sec)) weakTopics.push(sec);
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
          answersJson: JSON.stringify(userAnswers),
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
