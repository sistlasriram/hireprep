import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const questions = await prisma.hRQuestion.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ questions });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
