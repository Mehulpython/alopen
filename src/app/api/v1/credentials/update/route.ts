import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { encrypt, passwordStrength } from '@/lib/crypto';
import { z } from 'zod';

const updateSchema = z.object({
  id: z.string(),
  username: z.string().optional(),
  password: z.string().optional(),
  email: z.string().optional(),
  siteName: z.string().optional(),
  siteCategory: z.string().optional(),
  autofillEnabled: z.boolean().optional(),
});

/**
 * PATCH /api/v1/credentials/update
 * Update an existing credential
 */
export async function PATCH(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = updateSchema.parse(body);

    // Verify ownership
    const existing = await prisma.credential.findFirst({
      where: { id: data.id, userId: auth.user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
    }

    const updateData: any = {};

    if (data.username) updateData.username = encrypt(data.username);
    if (data.password) {
      updateData.password = encrypt(data.password);
      updateData.strength = passwordStrength(data.password);
    }
    if (data.email) updateData.email = encrypt(data.email);
    if (data.siteName) updateData.siteName = data.siteName;
    if (data.siteCategory) updateData.siteCategory = data.siteCategory;
    if (data.autofillEnabled !== undefined) updateData.autofillEnabled = data.autofillEnabled;

    await prisma.credential.update({
      where: { id: data.id },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: 'credential.updated',
        resource: data.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error('Credential update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
