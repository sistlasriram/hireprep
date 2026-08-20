import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';
    const difficulty = searchParams.get('difficulty') || '';

    const where: any = {};
    if (category) where.category = category;
    if (difficulty) where.difficulty = difficulty;

    const problems = await prisma.dSAProblem.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ problems });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
