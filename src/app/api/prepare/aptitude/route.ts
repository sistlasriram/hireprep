import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';
    const topic = searchParams.get('topic') || '';
    const difficulty = searchParams.get('difficulty') || '';

    const where: any = {};
    if (category) where.category = category;
    if (topic) where.topic = topic;
    if (difficulty) where.difficulty = difficulty;

    const questions = await prisma.aptitudeQuestion.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    const categories = await prisma.aptitudeQuestion.groupBy({
      by: ['category'],
      _count: true,
    });

    return NextResponse.json({ questions, categories });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
