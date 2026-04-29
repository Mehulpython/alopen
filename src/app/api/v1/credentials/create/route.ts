import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { generatePassword, generateUsername, passwordStrength } from '@/lib/crypto';

/**
 * POST /api/v1/credentials/create
 * Create a new credential (either manually or auto-generated)
 * Body: { siteName, siteUrl, username?, password?, email?, autoGenerate? }
 */
export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { siteName, siteUrl, username, password, email, autoGenerate = false } = body;

    if (!siteName || !siteUrl) {
      return NextResponse.json({ error: 'siteName and siteUrl are required' }, { status: 400 });
    }

    // Find or create default vault
    let vault = await prisma.vault.findFirst({
      where: { userId: auth.user.id, isDefault: true },
    });
    if (!vault) {
      vault = await prisma.vault.create({
        data: { userId: auth.user.id, name: 'Personal', isDefault: true },
      });
    }

    // Auto-generate credentials if requested
    const finalUsername = autoGenerate ? generateUsername() : (username || generateUsername());
    const finalPassword = autoGenerate ? generatePassword(20) : (password || generatePassword(20));

    const credential = await prisma.credential.create({
      data: {
        vaultId: vault.id,
        userId: auth.user.id,
        siteName,
        siteUrl,
        username: finalUsername,
        password: finalPassword,
        email: email || null,
        strength: passwordStrength(finalPassword),
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: 'credential.created',
        resource: credential.id,
        metadata: { siteName, autoGenerate },
      },
    });

    return NextResponse.json({
      success: true,
      credential: {
        id: credential.id,
        siteName: credential.siteName,
        siteUrl: credential.siteUrl,
        username: credential.username,
        password: credential.password,
        email: credential.email,
        strength: credential.strength,
        createdAt: credential.createdAt,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Credential create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
