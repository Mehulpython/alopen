import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

/**
 * GET /api/v1/aliases
 * List email aliases for the user
 */
export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const aliases = await prisma.emailAlias.findMany({
    where: { userId: auth.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ aliases });
}

/**
 * POST /api/v1/aliases
 * Create a new email alias for a site
 */
export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const { siteName, siteUrl, alias, domain, forwardTo } = await request.json();

    if (!alias || !domain || !forwardTo) {
      return NextResponse.json({ error: 'alias, domain, and forwardTo are required' }, { status: 400 });
    }

    const emailAlias = await prisma.emailAlias.create({
      data: {
        userId: auth.user.id,
        alias,
        domain,
        forwardTo,
        siteName: siteName || null,
        siteUrl: siteUrl || null,
      },
    });

    return NextResponse.json({ success: true, alias: emailAlias }, { status: 201 });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Alias already exists' }, { status: 409 });
    }
    console.error('Alias create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
