// Admin User Detail API
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/admin-auth';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticateAdmin(request);
  if (!auth.success) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, email: true, username: true, displayName: true, avatarUrl: true,
      plan: true, autoFillEnabled: true, autoSubmitEnabled: true, darkMode: true,
      emailVerified: true, createdAt: true, updatedAt: true, lastLoginAt: true,
      currentPeriodEnd: true,
      _count: { select: { credentials: true, emailAliases: true, sessions: true, auditLogs: true, teamMemberships: true } },
      sessions: { take: 10, orderBy: { createdAt: 'desc' }, select: { id: true, device: true, browser: true, ipAddress: true, createdAt: true } },
      auditLogs: { take: 20, orderBy: { createdAt: 'desc' }, select: { action: true, resource: true, createdAt: true, ipAddress: true } },
    },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const credStats = await prisma.credential.aggregate({
    where: { userId: id },
    _count: true,
    _avg: { strength: true },
  });

  const compromised = await prisma.credential.count({ where: { userId: id, isCompromised: true } });

  return NextResponse.json({ user, credentialStats: { ...credStats, compromised } });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticateAdmin(request);
  if (!auth.success) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const data = await request.json();

  const user = await prisma.user.update({
    where: { id },
    data: { plan: data.plan },
    select: { id: true, email: true, plan: true },
  });

  return NextResponse.json({ user });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticateAdmin(request);
  if (!auth.success) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
