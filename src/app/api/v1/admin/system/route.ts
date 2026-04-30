// Admin System Health API
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateAdmin } from '@/lib/admin-auth';

export async function GET(request: Request) {
  const auth = await authenticateAdmin(request);
  if (!auth.success) return NextResponse.json({ error: auth.error }, { status: 401 });

  const startTime = Date.now();

  // Database health
  let dbStatus = 'healthy';
  let dbLatency = 0;
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    dbLatency = Date.now() - dbStart;
  } catch {
    dbStatus = 'unhealthy';
  }

  // Table counts
  const [users, credentials, sessions, auditLogs, teams] = await Promise.all([
    prisma.user.count(),
    prisma.credential.count(),
    prisma.session.count(),
    prisma.auditLog.count(),
    prisma.team.count(),
  ]);

  // Active sessions (not expired)
  const activeSessions = await prisma.session.count({
    where: { expiresAt: { gt: new Date() } },
  });

  return NextResponse.json({
    status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: {
      status: dbStatus,
      latencyMs: dbLatency,
    },
    counts: {
      users,
      credentials,
      sessions,
      activeSessions,
      auditLogs,
      teams,
    },
    responseTimeMs: Date.now() - startTime,
  });
}
