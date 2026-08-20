import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';

    const where: any = {};
    if (category) where.category = category;

    const notes = await prisma.technicalNote.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ notes });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
