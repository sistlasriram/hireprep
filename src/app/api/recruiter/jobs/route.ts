import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  try {
    const user = await requireAuth(['RECRUITER']);
    const recruiter = await prisma.recruiterProfile.findUnique({
      where: { userId: user.id },
    });

    if (!recruiter || !recruiter.companyId) {
      return NextResponse.json({ jobs: [] });
    }

    const jobs = await prisma.job.findMany({
      where: { companyId: recruiter.companyId },
      orderBy: { createdAt: 'desc' },
      include: {
        company: true,
        _count: {
          select: { applications: true },
        },
      },
    });

    return NextResponse.json({ jobs });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth(['RECRUITER']);
    const recruiter = await prisma.recruiterProfile.findUnique({
      where: { userId: user.id },
    });

    if (!recruiter || !recruiter.companyId) {
      return NextResponse.json({ error: 'Please set up your company profile before posting a job.' }, { status: 400 });
    }

    const body = await req.json();
    const {
      title,
      description,
      responsibilities,
      requiredSkills,
      preferredSkills,
      location,
      workMode,
      employmentType,
      salaryMin,
      salaryMax,
      experienceYears,
      minCgpa,
      gradYears,
      maxBacklogs,
      degreeReq,
      branchReq,
      deadline,
      openings,
    } = body;

    if (!title || !description || !location) {
      return NextResponse.json({ error: 'Title, description, and location are required.' }, { status: 400 });
    }

    const job = await prisma.job.create({
      data: {
        companyId: recruiter.companyId,
        title,
        description,
        responsibilities: responsibilities || '',
        requiredSkills: typeof requiredSkills === 'string' ? requiredSkills : JSON.stringify(requiredSkills || []),
        preferredSkills: typeof preferredSkills === 'string' ? preferredSkills : JSON.stringify(preferredSkills || []),
        location,
        workMode: workMode || 'On-site',
        employmentType: employmentType || 'Full-time',
        salaryMin: salaryMin ? parseInt(salaryMin) : null,
        salaryMax: salaryMax ? parseInt(salaryMax) : null,
        experienceYears: experienceYears ? parseFloat(experienceYears) : 0,
        minCgpa: minCgpa ? parseFloat(minCgpa) : 0,
        gradYears: typeof gradYears === 'string' ? gradYears : JSON.stringify(gradYears || []),
        maxBacklogs: maxBacklogs ? parseInt(maxBacklogs) : 0,
        degreeReq: typeof degreeReq === 'string' ? degreeReq : JSON.stringify(degreeReq || []),
        branchReq: typeof branchReq === 'string' ? branchReq : JSON.stringify(branchReq || []),
        deadline: deadline ? new Date(deadline) : null,
        openings: openings ? parseInt(openings) : 1,
        status: 'ACTIVE',
      },
    });

    return NextResponse.json({
      success: true,
      job,
      message: 'Job posted successfully!',
    });
  } catch (err: any) {
    console.error('Create job error:', err);
    return NextResponse.json({ error: 'Failed to post job.' }, { status: 400 });
  }
}
