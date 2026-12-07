import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '';

    if (id) {
      const problem = await prisma.dSAProblem.findUnique({ where: { id } });
      if (!problem) {
        return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
      }
      return NextResponse.json({ problem });
    }

    const category = searchParams.get('category') || '';
    const difficulty = searchParams.get('difficulty') || '';
    const query = (searchParams.get('q') || '').trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '30', 10)));

    const where: any = {};
    if (category) where.category = category;
    if (difficulty) where.difficulty = difficulty;
    if (query) {
      where.OR = [
        { title: { contains: query } },
        { topics: { contains: query } },
        { description: { contains: query } },
      ];
    }

    const [problems, total, easyCount, mediumCount, hardCount] = await Promise.all([
      prisma.dSAProblem.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          category: true,
          difficulty: true,
          topics: true,
          companiesAsked: true,
          timeComplexity: true,
          spaceComplexity: true,
        },
      }),
      prisma.dSAProblem.count({ where }),
      prisma.dSAProblem.count({ where: { difficulty: 'Easy' } }),
      prisma.dSAProblem.count({ where: { difficulty: 'Medium' } }),
      prisma.dSAProblem.count({ where: { difficulty: 'Hard' } }),
    ]);

    return NextResponse.json({
      problems,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts: {
        all: easyCount + mediumCount + hardCount,
        Easy: easyCount,
        Medium: mediumCount,
        Hard: hardCount,
      },
    });
  } catch (err: any) {
    console.error('DSA GET error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
