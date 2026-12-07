import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';
    const topic = searchParams.get('topic') || '';
    const difficulty = searchParams.get('difficulty') || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '30', 10)));

    const where: any = {};
    if (category) where.category = category;
    if (topic) where.topic = topic;
    if (difficulty) where.difficulty = difficulty;

    const countWhereCategory: any = {};
    if (category) countWhereCategory.category = category;

    const [questions, total, easyCount, mediumCount, hardCount, categories] = await Promise.all([
      prisma.aptitudeQuestion.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.aptitudeQuestion.count({ where }),
      prisma.aptitudeQuestion.count({ where: { ...countWhereCategory, difficulty: 'Easy' } }),
      prisma.aptitudeQuestion.count({ where: { ...countWhereCategory, difficulty: 'Medium' } }),
      prisma.aptitudeQuestion.count({ where: { ...countWhereCategory, difficulty: 'Hard' } }),
      prisma.aptitudeQuestion.groupBy({
        by: ['category'],
        _count: true,
      }),
    ]);

    return NextResponse.json({
      questions,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      difficultyCounts: {
        all: easyCount + mediumCount + hardCount,
        Easy: easyCount,
        Medium: mediumCount,
        Hard: hardCount,
      },
      categories,
    });
  } catch (err: any) {
    console.error('Aptitude GET error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
