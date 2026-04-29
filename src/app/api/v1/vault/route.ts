import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

/**
 * GET /api/v1/vault
 * Get all vaults with credential counts
 */
export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const vaults = await prisma.vault.findMany({
    where: { userId: auth.user.id },
    include: {
      _count: { select: { credentials: true } },
    },
    orderBy: { isDefault: 'desc' },
  });

  return NextResponse.json({ vaults });
}
