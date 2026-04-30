import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

/**
 * DELETE /api/v1/credentials/delete
 * Delete a credential by ID
 */
export async function DELETE(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Credential ID required' }, { status: 400 });
  }

  const existing = await prisma.credential.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Credential not found' }, { status: 404 });
  }

  await prisma.credential.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      userId: auth.user.id,
      action: 'credential.deleted',
      resource: id,
    },
  });

  return NextResponse.json({ success: true });
}
