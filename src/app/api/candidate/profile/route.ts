import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { calculateCompletion } from '@/lib/utils';

export async function GET() {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const profile = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
      include: {
        resumes: true,
        savedJobs: { include: { job: { include: { company: true } } } },
        applications: { include: { job: { include: { company: true } } } },
      },
    });

    const completion = calculateCompletion(profile);

    return NextResponse.json({ profile, completion });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const body = await req.json();

    const {
      fullName,
      phone,
      location,
      college,
      degree,
      branch,
      gradYear,
      cgpa,
      backlogs,
      skills,
      languages,
      experienceYears,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      bio,
    } = body;

    const updated = await prisma.candidateProfile.update({
      where: { userId: user.id },
      data: {
        fullName: fullName || undefined,
        phone: phone || undefined,
        location: location || undefined,
        college: college || undefined,
        degree: degree || undefined,
        branch: branch || undefined,
        gradYear: gradYear ? parseInt(gradYear) : undefined,
        cgpa: cgpa !== undefined ? parseFloat(cgpa) : undefined,
        backlogs: backlogs !== undefined ? parseInt(backlogs) : undefined,
        skills: typeof skills === 'string' ? skills : JSON.stringify(skills || []),
        languages: typeof languages === 'string' ? languages : JSON.stringify(languages || []),
        experienceYears: experienceYears !== undefined ? parseFloat(experienceYears) : undefined,
        linkedinUrl: linkedinUrl || undefined,
        githubUrl: githubUrl || undefined,
        portfolioUrl: portfolioUrl || undefined,
        bio: bio || undefined,
      },
    });

    const completion = calculateCompletion(updated);

    return NextResponse.json({
      success: true,
      profile: updated,
      completion,
      message: 'Profile updated successfully!',
    });
  } catch (err: any) {
    console.error('Update profile error:', err);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 400 });
  }
}
