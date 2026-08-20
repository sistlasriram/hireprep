import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const { answers } = await req.json();

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json({ error: 'Answers are required.' }, { status: 400 });
    }

    // Evaluate answers algorithmically / heuristic check
    let scoreAcc = 0;
    const strengths: string[] = [];
    const improvements: string[] = [];

    answers.forEach((item: { question: string; answer: string }, idx: number) => {
      const len = item.answer.trim().length;
      if (len > 120) {
        scoreAcc += 30;
        strengths.push(`Q${idx + 1}: Detailed answer provided with solid context and metrics.`);
      } else if (len > 40) {
        scoreAcc += 22;
        strengths.push(`Q${idx + 1}: Clear introduction and structured response.`);
        improvements.push(`Q${idx + 1}: Expand answer with STAR method (Situation, Task, Action, Result).`);
      } else {
        scoreAcc += 10;
        improvements.push(`Q${idx + 1}: Response is too brief. Provide specific project examples.`);
      }
    });

    const maxPoss = answers.length * 30;
    const scorePercent = Math.min(98, Math.max(50, Math.round((scoreAcc / maxPoss) * 100)));

    let mockInterview = null;
    if (user?.candidateId) {
      mockInterview = await prisma.mockHRInterview.create({
        data: {
          candidateId: user.candidateId,
          status: 'COMPLETED',
          answersJson: JSON.stringify(answers),
          scorePercent,
          feedbackJson: JSON.stringify({ overall: `Your interview communication score is ${scorePercent}%.` }),
          strengthsJson: JSON.stringify(strengths),
          improvementsJson: JSON.stringify(improvements),
        },
      });
    }

    return NextResponse.json({
      success: true,
      report: {
        scorePercent,
        strengths,
        improvements,
        overallFeedback: scorePercent > 80
          ? 'Excellent interview performance! Your structure, project references, and communication style are strong.'
          : 'Good effort! Focus on structuring your answers using concrete examples and quantifiable achievements.',
      },
      mockInterview,
    });
  } catch (err: any) {
    console.error('Mock HR Evaluation Error:', err);
    return NextResponse.json({ error: 'Failed to generate interview report.' }, { status: 500 });
  }
}
