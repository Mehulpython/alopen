import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { generatePassword, generateUsername, passwordStrength, encrypt } from '@/lib/crypto';
import { z } from 'zod';

const createSchema = z.object({
  siteName: z.string().min(1, 'Site name is required'),
  siteUrl: z.string().min(1, 'Site URL is required'),
  username: z.string().optional(),
  password: z.string().optional(),
  email: z.string().optional(),
  autoGenerate: z.boolean().optional(),
  siteCategory: z.string().optional(),
});

/**
 * POST /api/v1/credentials/create
 * Create a new credential (auto-generated or manual)
 * All sensitive fields are AES-256-GCM encrypted before storage
 */
export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = createSchema.parse(body);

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
    const autoGenerate = data.autoGenerate ?? false;
    const rawUsername = autoGenerate ? generateUsername() : (data.username || generateUsername());
    const rawPassword = autoGenerate ? generatePassword(20) : (data.password || generatePassword(20));
    const rawEmail = data.email || null;

    // Encrypt all sensitive fields before storage
    const encryptedUsername = encrypt(rawUsername);
    const encryptedPassword = encrypt(rawPassword);
    const encryptedEmail = rawEmail ? encrypt(rawEmail) : null;

    const strength = passwordStrength(rawPassword);

    const credential = await prisma.credential.create({
      data: {
        vaultId: vault.id,
        userId: auth.user.id,
        siteName: data.siteName,
        siteUrl: data.siteUrl,
        siteCategory: data.siteCategory || null,
        username: encryptedUsername,
        password: encryptedPassword,
        email: encryptedEmail,
        strength,
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: 'credential.created',
        resource: credential.id,
        metadata: { siteName: data.siteName, autoGenerate },
      },
    });

    return NextResponse.json({
      success: true,
      credential: {
        id: credential.id,
        siteName: credential.siteName,
        siteUrl: credential.siteUrl,
        username: rawUsername,       // Return plaintext for immediate use
        password: rawPassword,       // Return plaintext for immediate use
        email: rawEmail,
        strength: credential.strength,
        createdAt: credential.createdAt,
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error('Credential create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
