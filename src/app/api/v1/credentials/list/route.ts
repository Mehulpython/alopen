import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

/**
 * GET /api/v1/credentials/list
 * List all credentials for the authenticated user
 * Query params: ?search=&category=&sort=
 */
export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';

  const where: any = {
    userId: auth.user.id,
  };

  if (search) {
    where.OR = [
      { siteName: { contains: search, mode: 'insensitive' } },
      { siteUrl: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (category) {
    where.siteCategory = category;
  }

  const credentials = await prisma.credential.findMany({
    where,
    select: {
      id: true,
      siteName: true,
      siteUrl: true,
      siteIconUrl: true,
      siteCategory: true,
      username: true,
      email: true,
      strength: true,
      lastUsedAt: true,
      useCount: true,
      autofillEnabled: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  // Stats
  const totalSites = await prisma.credential.count({ where: { userId: auth.user.id } });
  const weakPasswords = await prisma.credential.count({
    where: { userId: auth.user.id, strength: { lt: 50 } },
  });

  return NextResponse.json({
    credentials,
    stats: {
      totalSites,
      weakPasswords,
      strongPasswords: totalSites - weakPasswords,
    },
  });
}
