import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const user = await requireAuth();

    if (user.role === 'CANDIDATE') {
      const candidate = await prisma.candidateProfile.findUnique({
        where: { userId: user.id },
      });
      if (!candidate) return NextResponse.json({ applications: [] });

      const applications = await prisma.application.findMany({
        where: { candidateId: candidate.id },
        orderBy: { createdAt: 'desc' },
        include: {
          job: {
            include: {
              company: {
                select: { name: true, logoUrl: true, location: true },
              },
            },
          },
          resume: true,
        },
      });

      return NextResponse.json({ applications });
    } else if (user.role === 'RECRUITER') {
      const recruiter = await prisma.recruiterProfile.findUnique({
        where: { userId: user.id },
      });

      if (!recruiter || !recruiter.companyId) {
        return NextResponse.json({ applications: [] });
      }

      const applications = await prisma.application.findMany({
        where: {
          job: { companyId: recruiter.companyId },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          candidate: true,
          job: true,
          resume: true,
        },
      });

      return NextResponse.json({ applications });
    }

    return NextResponse.json({ applications: [] });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized or server error.' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const { jobId, resumeId, coverLetter } = await req.json();

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required.' }, { status: 400 });
    }

    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate profile required to apply.' }, { status: 400 });
    }

    // Check duplicate application
    const existing = await prisma.application.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: candidate.id,
          jobId,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'You have already submitted an application for this job.' }, { status: 400 });
    }

    const application = await prisma.application.create({
      data: {
        candidateId: candidate.id,
        jobId,
        resumeId: resumeId || null,
        coverLetter: coverLetter || '',
        status: 'Applied',
      },
      include: {
        job: true,
      },
    });

    // Send candidate in-app notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Application Submitted',
        message: `Your application for ${application.job.title} has been received!`,
        type: 'SUCCESS',
        link: '/candidate/applications',
      },
    });

    return NextResponse.json({
      success: true,
      application,
      message: 'Application submitted successfully!',
    });
  } catch (err: any) {
    console.error('Apply error:', err);
    return NextResponse.json({ error: err.message || 'Server error.' }, { status: 400 });
  }
}
