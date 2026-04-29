import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { decrypt, generateShareToken } from '@/lib/crypto';

/**
 * POST /api/v1/credentials/share
 * Create a temporary share link for a credential
 * Body: { credentialId, expiresInHours? (default 24) }
 */
export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const { credentialId, expiresInHours = 24 } = await request.json();

    if (!credentialId) {
      return NextResponse.json({ error: 'credentialId required' }, { status: 400 });
    }

    // Verify ownership and decrypt
    const credential = await prisma.credential.findFirst({
      where: { id: credentialId, userId: auth.user.id },
    });
    if (!credential) {
      return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
    }

    const token = generateShareToken();
    const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

    // Store share token in audit log metadata (lightweight approach)
    // In production you'd have a dedicated SharedLink model
    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: 'credential.shared',
        resource: credentialId,
        metadata: {
          shareToken: token,
          siteName: credential.siteName,
          expiresAt: expiresAt.toISOString(),
          viewed: false,
        },
      },
    });

    return NextResponse.json({
      success: true,
      shareUrl: `/share/${token}`,
      expiresAt,
    });
  } catch (error) {
    console.error('Share error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
