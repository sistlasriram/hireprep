import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  try {
    const user = await requireAuth(['RECRUITER']);
    const recruiter = await prisma.recruiterProfile.findUnique({
      where: { userId: user.id },
      include: { company: true },
    });

    return NextResponse.json({ recruiter, company: recruiter?.company });
  } catch (err: any) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth(['RECRUITER']);
    const body = await req.json();
    const { name, logoUrl, description, industry, website, location, size, foundedYear } = body;

    if (!name || !description || !industry || !location) {
      return NextResponse.json({ error: 'Company Name, Description, Industry, and Location are required.' }, { status: 400 });
    }

    let company = await prisma.company.findUnique({ where: { name } });

    if (!company) {
      company = await prisma.company.create({
        data: {
          name,
          logoUrl: logoUrl || '',
          description,
          industry,
          website: website || '',
          location,
          size: size || '50-200 Employees',
          foundedYear: foundedYear ? parseInt(foundedYear) : 2020,
        },
      });
    } else {
      company = await prisma.company.update({
        where: { id: company.id },
        data: {
          logoUrl: logoUrl || undefined,
          description: description || undefined,
          industry: industry || undefined,
          website: website || undefined,
          location: location || undefined,
          size: size || undefined,
          foundedYear: foundedYear ? parseInt(foundedYear) : undefined,
        },
      });
    }

    await prisma.recruiterProfile.update({
      where: { userId: user.id },
      data: { companyId: company.id },
    });

    return NextResponse.json({ success: true, company, message: 'Company profile saved.' });
  } catch (err: any) {
    console.error('Company update error:', err);
    return NextResponse.json({ error: 'Failed to update company.' }, { status: 400 });
  }
}
