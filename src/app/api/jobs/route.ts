import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const query = searchParams.get('q') || '';
    const location = searchParams.get('location') || '';
    const employmentType = searchParams.get('employmentType') || '';
    const workMode = searchParams.get('workMode') || '';
    const minSalary = searchParams.get('minSalary') ? parseInt(searchParams.get('minSalary')!) : 0;
    const maxExp = searchParams.get('maxExp') ? parseFloat(searchParams.get('maxExp')!) : 100;
    const companyId = searchParams.get('companyId') || '';
    const sortBy = searchParams.get('sortBy') || 'latest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: any = {
      status: 'ACTIVE',
    };

    if (query) {
      where.OR = [
        { title: { contains: query } },
        { description: { contains: query } },
        { requiredSkills: { contains: query } },
      ];
    }

    if (location) {
      where.location = { contains: location };
    }

    if (employmentType) {
      where.employmentType = employmentType;
    }

    if (workMode) {
      where.workMode = workMode;
    }

    if (companyId) {
      where.companyId = companyId;
    }

    if (minSalary > 0) {
      where.salaryMax = { gte: minSalary };
    }

    if (maxExp < 100) {
      where.experienceYears = { lte: maxExp };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'salary') {
      orderBy = { salaryMax: 'desc' };
    } else if (sortBy === 'oldest') {
      orderBy = { createdAt: 'asc' };
    }

    const total = await prisma.job.count({ where });
    const jobs = await prisma.job.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
            industry: true,
            location: true,
          },
        },
      },
    });

    return NextResponse.json({
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    console.error('Job search API error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
