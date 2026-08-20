import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth(['RECRUITER', 'ADMIN']);
    const { status, feedback, interviewDate } = await req.json();

    const application = await prisma.application.update({
      where: { id: params.id },
      data: {
        status,
        feedback: feedback || undefined,
        interviewDate: interviewDate ? new Date(interviewDate) : undefined,
      },
      include: {
        candidate: true,
        job: true,
      },
    });

    // Send candidate notification
    await prisma.notification.create({
      data: {
        userId: application.candidate.userId,
        title: `Application Status Updated: ${status}`,
        message: `Your application status for "${application.job.title}" has changed to ${status}.`,
        type: status === 'Interview' ? 'INTERVIEW' : status === 'Selected' ? 'SUCCESS' : 'INFO',
        link: '/candidate/applications',
      },
    });

    return NextResponse.json({ success: true, application });
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error updating status.' }, { status: 400 });
  }
}
