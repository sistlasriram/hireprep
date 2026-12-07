import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';
    const query = (searchParams.get('q') || '').trim();

    const where: any = {};
    if (category) where.category = category;
    if (query) {
      where.OR = [
        { question: { contains: query } },
        { expectations: { contains: query } },
        { framework: { contains: query } },
        { sampleResponse: { contains: query } },
        { category: { contains: query } },
      ];
    }

    const [questions, allQuestions] = await Promise.all([
      prisma.hRQuestion.findMany({
        where,
        orderBy: { createdAt: 'asc' },
      }),
      prisma.hRQuestion.findMany({
        select: { category: true },
      }),
    ]);

    const categoryCounts: Record<string, number> = { all: allQuestions.length };
    for (const q of allQuestions) {
      categoryCounts[q.category] = (categoryCounts[q.category] || 0) + 1;
    }

    return NextResponse.json({ questions, categoryCounts });
  } catch (err: any) {
    console.error('HR GET error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
