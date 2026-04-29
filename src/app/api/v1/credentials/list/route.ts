import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { decrypt } from '@/lib/crypto';

/**
 * GET /api/v1/credentials/list
 * List all credentials for the authenticated user (decrypted)
 * Query params: ?search=&category=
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
      password: true,
      email: true,
      strength: true,
      lastUsedAt: true,
      useCount: true,
      autofillEnabled: true,
      isCompromised: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  // Decrypt all credential fields
  const decrypted = credentials.map((cred) => {
    try {
      return {
        ...cred,
        username: decrypt(cred.username),
        password: decrypt(cred.password),
        email: cred.email ? decrypt(cred.email) : null,
      };
    } catch {
      // If decryption fails, return masked
      return {
        ...cred,
        username: '[encrypted]',
        password: '[encrypted]',
        email: null,
      };
    }
  });

  // Stats
  const totalSites = credentials.length;
  const weakPasswords = credentials.filter((c) => c.strength < 50).length;
  const compromised = credentials.filter((c) => c.isCompromised).length;

  // Detect reused passwords (compare decrypted)
  const passwordCounts = new Map<string, number>();
  for (const c of decrypted) {
    if (c.password !== '[encrypted]') {
      passwordCounts.set(c.password, (passwordCounts.get(c.password) || 0) + 1);
    }
  }
  const reusedPasswords = [...passwordCounts.values()].filter((v) => v > 1).length;

  return NextResponse.json({
    credentials: decrypted,
    stats: {
      totalSites,
      weakPasswords,
      strongPasswords: totalSites - weakPasswords,
      compromised,
      reusedPasswords,
      healthScore: Math.max(0, Math.round(
        ((totalSites - weakPasswords * 2 - compromised * 3 - reusedPasswords * 2) / Math.max(totalSites, 1)) * 100
      )),
    },
  });
}
