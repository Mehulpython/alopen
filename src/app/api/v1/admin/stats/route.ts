// Admin Stats API — Overview metrics
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/admin-auth';

export async function GET(request: Request) {
  const auth = await authenticateAdmin(request);
  if (!auth.success) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      newUsers30d,
      activeUsers7d,
      totalCredentials,
      totalAliases,
      totalTeams,
      totalShares,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.user.count({ where: { lastLoginAt: { gte: sevenDaysAgo } } }),
      prisma.credential.count(),
      prisma.emailAlias.count(),
      prisma.team.count(),
      prisma.sharedCredential.count(),
    ]);

    const planDistribution = await prisma.user.groupBy({
      by: ['plan'],
      _count: { plan: true },
    });

    const recentSignups = await prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: { id: true, email: true, username: true, plan: true, createdAt: true },
    });

    const compromisedCount = await prisma.credential.count({
      where: { isCompromised: true },
    });

    const weakCount = await prisma.credential.count({
      where: { strength: { lt: 40 } },
    });

    return NextResponse.json({
      metrics: {
        totalUsers,
        newUsers30d,
        activeUsers7d,
        totalCredentials,
        totalAliases,
        totalTeams,
        totalShares,
        compromisedCredentials: compromisedCount,
        weakCredentials: weakCount,
      },
      planDistribution: planDistribution.map(p => ({ plan: p.plan, count: p._count.plan })),
      recentSignups,
    });
  } catch (error) {
    console.error('[Admin Stats Error]', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
