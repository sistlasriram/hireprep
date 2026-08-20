import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { uploadResumeFile } from '@/lib/storage';

export async function GET() {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });

    if (!candidate) return NextResponse.json({ resumes: [] });

    const resumes = await prisma.resume.findMany({
      where: { candidateId: candidate.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ resumes });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No resume file uploaded.' }, { status: 400 });
    }

    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate profile required.' }, { status: 400 });
    }

    const uploadRes = await uploadResumeFile(file, candidate.id);
    if (!uploadRes.success || !uploadRes.result) {
      return NextResponse.json({ error: uploadRes.error || 'Upload failed.' }, { status: 400 });
    }

    // Set first resume as primary automatically
    const existingCount = await prisma.resume.count({ where: { candidateId: candidate.id } });
    const isPrimary = existingCount === 0;

    const resume = await prisma.resume.create({
      data: {
        candidateId: candidate.id,
        fileName: uploadRes.result.fileName,
        fileUrl: uploadRes.result.fileUrl,
        fileType: uploadRes.result.fileType,
        fileSize: uploadRes.result.fileSize,
        isPrimary,
      },
    });

    return NextResponse.json({ success: true, resume, message: 'Resume uploaded successfully!' });
  } catch (err: any) {
    console.error('Resume upload error:', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireAuth(['CANDIDATE']);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'Resume ID required' }, { status: 400 });

    await prisma.resume.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Resume deleted.' });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete resume.' }, { status: 400 });
  }
}
