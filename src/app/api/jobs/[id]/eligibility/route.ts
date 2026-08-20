import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { evaluateEligibility } from '@/lib/utils';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to check eligibility.' }, { status: 401 });
    }

    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });

    const job = await prisma.job.findUnique({
      where: { id: params.id },
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    const evaluation = evaluateEligibility(candidate, job);

    return NextResponse.json({
      evaluation,
      candidateProfile: candidate,
    });
  } catch (err: any) {
    console.error('Eligibility evaluation error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
