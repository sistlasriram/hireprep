import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const { answers, track, telemetry } = await req.json();

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json({ error: 'Answers are required.' }, { status: 400 });
    }

    let totalPoints = 0;
    const maxPoints = answers.length * 30;
    const strengths: string[] = [];
    const improvements: string[] = [];
    const questionBreakdown: Array<{
      question: string;
      score: number;
      maxScore: number;
      feedback: string;
    }> = [];

    const starActionRegex = /\b(built|designed|implemented|optimized|led|resolved|reduced|improved|created|debugged|tested|deployed)\b/i;
    const metricRegex = /(\d+%|\d+x|\d+\s*(ms|sec|seconds|minutes|hours|days|users|rows|requests))/i;

    answers.forEach((item: { question: string; answer: string }, idx: number) => {
      const text = (item.answer || '').trim();
      const words = text ? text.split(/\s+/).length : 0;
      const hasAction = starActionRegex.test(text);
      const hasMetric = metricRegex.test(text);

      let qScore = 8;
      if (words >= 35) qScore += 12;
      else if (words >= 15) qScore += 7;
      else if (words >= 6) qScore += 3;

      if (hasAction) qScore += 5;
      if (hasMetric) qScore += 5;
      qScore = Math.min(30, qScore);
      totalPoints += qScore;

      let feedback = '';
      if (qScore >= 24) {
        feedback = 'Strong structured response with clear ownership and concrete details.';
        strengths.push(`Q${idx + 1}: Well-structured answer (${words} words) with strong ownership.`);
      } else if (qScore >= 16) {
        feedback = 'Good response; adding quantifiable impact (%, time saved) will make it stand out.';
        strengths.push(`Q${idx + 1}: Clear and relevant response.`);
        improvements.push(`Q${idx + 1}: Include measurable results or a specific STAR example.`);
      } else {
        feedback = 'Too brief. Expand with Situation, Task, Action, and Result.';
        improvements.push(`Q${idx + 1}: Expand your answer beyond ${words} words with concrete examples.`);
      }

      questionBreakdown.push({
        question: item.question,
        score: qScore,
        maxScore: 30,
        feedback,
      });
    });

    const contentScore = Math.round((totalPoints / maxPoints) * 100);
    const presencePercent = typeof telemetry?.presencePercent === 'number' ? telemetry.presencePercent : null;
    const scorePercent =
      presencePercent !== null
        ? Math.min(98, Math.max(45, Math.round(contentScore * 0.8 + presencePercent * 0.2)))
        : Math.min(98, Math.max(45, contentScore));

    if (presencePercent !== null) {
      if (presencePercent >= 75) {
        strengths.push(`Camera Presence (${presencePercent}%): Strong eye contact, framing, and lighting throughout the interview.`);
      } else {
        improvements.push(`Camera Presence (${presencePercent}%): Keep your face centered and well-lit during video interviews.`);
      }
    }

    if (strengths.length === 0) {
      strengths.push('Completed all interview questions in sequence.');
    }
    if (improvements.length === 0) {
      improvements.push('Keep practicing timed responses under 90 seconds for maximum impact.');
    }

    const report = {
      scorePercent,
      contentScore,
      presencePercent,
      track: track || 'HR & Behavioral',
      strengths,
      improvements,
      questionBreakdown,
      overallFeedback:
        scorePercent >= 80
          ? 'Excellent live interview performance! Your structure, confidence, and concrete examples are interview-ready.'
          : 'Solid practice round! Focus on using the STAR framework with measurable outcomes in each answer.',
    };

    let mockInterview = null;
    if (user?.candidateId) {
      mockInterview = await prisma.mockHRInterview.create({
        data: {
          candidateId: user.candidateId,
          status: 'COMPLETED',
          answersJson: JSON.stringify(answers),
          scorePercent,
          feedbackJson: JSON.stringify({ overall: report.overallFeedback, telemetry }),
          strengthsJson: JSON.stringify(strengths),
          improvementsJson: JSON.stringify(improvements),
        },
      });
    }

    return NextResponse.json({
      success: true,
      report,
      mockInterview,
    });
  } catch (err: any) {
    console.error('Mock HR Evaluation Error:', err);
    return NextResponse.json({ error: 'Failed to generate interview report.' }, { status: 500 });
  }
}
