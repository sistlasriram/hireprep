import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { getRoadmapTemplate } from '@/lib/roadmaps';

export const dynamic = 'force-dynamic';

function enrichRoadmapItems(targetRole: string, rawItemsJson: string) {
  const template = getRoadmapTemplate(targetRole);
  let parsed: any[] = [];
  try {
    parsed = JSON.parse(rawItemsJson || '[]');
  } catch {
    parsed = [];
  }
  if (parsed.length === 0) return template;

  return parsed.map((item, idx) => {
    const fallback = template[idx] || template.find((t) => t.category === item.category) || template[0];
    return {
      ...fallback,
      ...item,
      href: item.href || fallback?.href || '/prepare/technical',
      description: item.description || fallback?.description || '',
    };
  });
}

function computeCurrentWeek(items: any[]): number {
  for (let w = 1; w <= 4; w++) {
    const weekItems = items.filter((i) => i.week === w);
    if (weekItems.some((i) => !i.completed)) return w;
  }
  return 4;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const requestedRole = searchParams.get('role') || '';
    const user = await getSessionUser();

    if (user?.role === 'CANDIDATE') {
      const candidate = await prisma.candidateProfile.findUnique({
        where: { userId: user.id },
        include: {
          testAttempts: { select: { id: true }, take: 1 },
          mockHRInterviews: { select: { id: true }, take: 1 },
        },
      });

      if (candidate) {
        let roadmap = requestedRole
          ? await prisma.personalizedRoadmap.findFirst({
              where: { candidateId: candidate.id, targetRole: requestedRole },
              orderBy: { updatedAt: 'desc' },
            })
          : await prisma.personalizedRoadmap.findFirst({
              where: { candidateId: candidate.id },
              orderBy: { updatedAt: 'desc' },
            });

        if (!roadmap) {
          const role = requestedRole || 'Full Stack Developer';
          const initialItems = getRoadmapTemplate(role);
          roadmap = await prisma.personalizedRoadmap.create({
            data: {
              candidateId: candidate.id,
              targetRole: role,
              currentWeek: 1,
              totalWeeks: 4,
              itemsJson: JSON.stringify(initialItems),
            },
          });
        }

        const enrichedItems = enrichRoadmapItems(roadmap.targetRole, roadmap.itemsJson).map((item) => {
          if (!item.completed && item.category === 'Tests' && candidate.testAttempts.length > 0) {
            return { ...item, completed: true };
          }
          if (!item.completed && item.category === 'HR' && candidate.mockHRInterviews.length > 0) {
            return { ...item, completed: true };
          }
          return item;
        });

        return NextResponse.json({
          roadmap: {
            ...roadmap,
            currentWeek: computeCurrentWeek(enrichedItems),
            itemsJson: JSON.stringify(enrichedItems),
          },
          isGuest: false,
        });
      }
    }

    const fallbackRole = requestedRole || 'Full Stack Developer';
    const template = getRoadmapTemplate(fallbackRole);
    return NextResponse.json({
      roadmap: {
        id: 'guest',
        targetRole: fallbackRole,
        currentWeek: 1,
        totalWeeks: 4,
        itemsJson: JSON.stringify(template),
      },
      isGuest: true,
    });
  } catch (err: any) {
    console.error('Roadmap GET error:', err);
    return NextResponse.json({ error: 'Failed to load roadmap' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { targetRole } = await req.json();
    const role = targetRole || 'Full Stack Developer';
    const user = await getSessionUser();

    if (user?.role === 'CANDIDATE') {
      const candidate = await prisma.candidateProfile.findUnique({
        where: { userId: user.id },
      });

      if (candidate) {
        let roadmap = await prisma.personalizedRoadmap.findFirst({
          where: { candidateId: candidate.id, targetRole: role },
          orderBy: { updatedAt: 'desc' },
        });

        if (!roadmap) {
          const items = getRoadmapTemplate(role);
          roadmap = await prisma.personalizedRoadmap.create({
            data: {
              candidateId: candidate.id,
              targetRole: role,
              currentWeek: 1,
              totalWeeks: 4,
              itemsJson: JSON.stringify(items),
            },
          });
        }

        const enriched = enrichRoadmapItems(roadmap.targetRole, roadmap.itemsJson);
        return NextResponse.json({
          success: true,
          roadmap: {
            ...roadmap,
            currentWeek: computeCurrentWeek(enriched),
            itemsJson: JSON.stringify(enriched),
          },
          isGuest: false,
        });
      }
    }

    const template = getRoadmapTemplate(role);
    return NextResponse.json({
      success: true,
      roadmap: {
        id: 'guest',
        targetRole: role,
        currentWeek: 1,
        totalWeeks: 4,
        itemsJson: JSON.stringify(template),
      },
      isGuest: true,
    });
  } catch (err: any) {
    console.error('Roadmap POST error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { roadmapId, itemIndex, completed } = await req.json();
    const user = await getSessionUser();

    if (!user || user.role !== 'CANDIDATE' || !roadmapId || roadmapId === 'guest') {
      return NextResponse.json({ success: true, isGuest: true });
    }

    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: user.id },
    });
    if (!candidate) {
      return NextResponse.json({ error: 'Candidate profile not found.' }, { status: 404 });
    }

    const roadmap = await prisma.personalizedRoadmap.findUnique({
      where: { id: roadmapId },
    });

    if (!roadmap || roadmap.candidateId !== candidate.id) {
      return NextResponse.json({ error: 'Roadmap not found.' }, { status: 404 });
    }

    const items = enrichRoadmapItems(roadmap.targetRole, roadmap.itemsJson);
    if (items[itemIndex]) {
      items[itemIndex].completed = Boolean(completed);
    }

    const nextWeek = computeCurrentWeek(items);
    const updated = await prisma.personalizedRoadmap.update({
      where: { id: roadmapId },
      data: {
        currentWeek: nextWeek,
        itemsJson: JSON.stringify(items),
      },
    });

    return NextResponse.json({ success: true, roadmap: updated, isGuest: false });
  } catch (err: any) {
    console.error('Roadmap PATCH error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 400 });
  }
}
