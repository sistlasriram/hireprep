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
        { title: { contains: query } },
        { topic: { contains: query } },
        { summary: { contains: query } },
        { tags: { contains: query } },
        { content: { contains: query } },
      ];
    }

    const [notes, allNotes] = await Promise.all([
      prisma.technicalNote.findMany({
        where,
        orderBy: { createdAt: 'asc' },
      }),
      prisma.technicalNote.findMany({
        select: { category: true },
      }),
    ]);

    const categoryCounts: Record<string, number> = { all: allNotes.length };
    for (const n of allNotes) {
      categoryCounts[n.category] = (categoryCounts[n.category] || 0) + 1;
    }

    return NextResponse.json({ notes, categoryCounts });
  } catch (err: any) {
    console.error('Technical Notes GET error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
