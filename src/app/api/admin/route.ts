import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  try {
    await requireAuth(['ADMIN']);

    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalCompanies,
      totalJobs,
      totalApplications,
      totalAptitudeQuestions,
      totalDSAProblems,
      totalMockTests,
      totalNotes,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.candidateProfile.count(),
      prisma.recruiterProfile.count(),
      prisma.company.count(),
      prisma.job.count(),
      prisma.application.count(),
      prisma.aptitudeQuestion.count(),
      prisma.dSAProblem.count(),
      prisma.mockTest.count(),
      prisma.technicalNote.count(),
    ]);

    const recentUsers = await prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: { id: true, email: true, role: true, isVerified: true, createdAt: true },
    });

    const recentJobs = await prisma.job.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { company: { select: { name: true } } },
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalCandidates,
        totalRecruiters,
        totalCompanies,
        totalJobs,
        totalApplications,
        totalAptitudeQuestions,
        totalDSAProblems,
        totalMockTests,
        totalNotes,
      },
      recentUsers,
      recentJobs,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized Admin Access' }, { status: 403 });
  }
}
