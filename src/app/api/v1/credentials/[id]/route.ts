import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { encrypt, passwordStrength } from '@/lib/crypto';

/**
 * GET /api/v1/credentials/[id]
 * Get a single credential by ID (decrypted)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { id } = await params;

  const credential = await prisma.credential.findFirst({
    where: { id, userId: auth.user.id },
  });

  if (!credential) {
    return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
  }

  // Decrypt
  const { decrypt } = await import('@/lib/crypto');
  return NextResponse.json({
    credential: {
      ...credential,
      username: decrypt(credential.username),
      password: decrypt(credential.password),
      email: credential.email ? decrypt(credential.email) : null,
      notes: credential.notes ? decrypt(credential.notes) : null,
    },
  });
}

/**
 * PATCH /api/v1/credentials/[id]
 * Update a credential
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { id } = await params;

  // Verify ownership
  const existing = await prisma.credential.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updates: any = {};

    if (body.siteName !== undefined) updates.siteName = body.siteName;
    if (body.siteUrl !== undefined) updates.siteUrl = body.siteUrl;
    if (body.siteCategory !== undefined) updates.siteCategory = body.siteCategory;
    if (body.siteIconUrl !== undefined) updates.siteIconUrl = body.siteIconUrl;

    // Encrypt sensitive fields if provided
    if (body.username !== undefined) updates.username = encrypt(body.username);
    if (body.password !== undefined) {
      updates.password = encrypt(body.password);
      updates.strength = passwordStrength(body.password);
    }
    if (body.email !== undefined) updates.email = body.email ? encrypt(body.email) : null;
    if (body.notes !== undefined) updates.notes = body.notes ? encrypt(body.notes) : null;
    if (body.autofillEnabled !== undefined) updates.autofillEnabled = body.autofillEnabled;

    const credential = await prisma.credential.update({
      where: { id },
      data: updates,
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: 'credential.updated',
        resource: id,
        metadata: { fields: Object.keys(updates) },
      },
    });

    return NextResponse.json({ success: true, credential: { id: credential.id } });
  } catch (error) {
    console.error('Credential update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE /api/v1/credentials/[id]
 * Delete a credential
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { id } = await params;

  // Verify ownership
  const existing = await prisma.credential.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
  }

  await prisma.credential.delete({ where: { id } });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: auth.user.id,
      action: 'credential.deleted',
      resource: id,
      metadata: { siteName: existing.siteName },
    },
  });

  return NextResponse.json({ success: true });
}
