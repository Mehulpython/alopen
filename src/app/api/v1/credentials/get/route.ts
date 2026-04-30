import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { decrypt } from '@/lib/crypto';

/**
 * GET /api/v1/credentials/get?siteUrl=...
 * Get credentials for a specific site (for mobile autofill)
 */
export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const siteUrl = searchParams.get('siteUrl');
  const credentialId = searchParams.get('id');

  if (credentialId) {
    // Get specific credential
    const cred = await prisma.credential.findFirst({
      where: { id: credentialId, userId: auth.user.id },
    });
    if (!cred) {
      return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
    }

    // Update last used
    await prisma.credential.update({
      where: { id: cred.id },
      data: { lastUsedAt: new Date(), useCount: { increment: 1 } },
    });

    return NextResponse.json({
      credential: {
        ...cred,
        username: decrypt(cred.username),
        password: decrypt(cred.password),
        email: cred.email ? decrypt(cred.email) : null,
      },
    });
  }

  if (!siteUrl) {
    return NextResponse.json({ error: 'siteUrl or id parameter required' }, { status: 400 });
  }

  // Search by site URL
  const hostname = (() => {
    try { return new URL(siteUrl).hostname.replace(/^www\./, ''); }
    catch { return siteUrl; }
  })();

  const credentials = await prisma.credential.findMany({
    where: {
      userId: auth.user.id,
      OR: [
        { siteUrl: { contains: hostname, mode: 'insensitive' } },
        { siteName: { contains: hostname.split('.')[0], mode: 'insensitive' } },
      ],
    },
    orderBy: { lastUsedAt: 'desc' },
  });

  const decrypted = credentials.map((cred) => {
    try {
      return {
        ...cred,
        username: decrypt(cred.username),
        password: decrypt(cred.password),
        email: cred.email ? decrypt(cred.email) : null,
      };
    } catch {
      return { ...cred, username: '[encrypted]', password: '[encrypted]', email: null };
    }
  });

  return NextResponse.json({ credentials: decrypted });
}
