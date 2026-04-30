import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { decrypt } from '@/lib/crypto';

/**
 * GET /api/v1/sync
 * Full vault sync for mobile — returns all data needed for offline access
 * Query: ?lastSync=<timestamp>
 */
export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const lastSync = searchParams.get('lastSync');

  const user = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      plan: true,
      autoFillEnabled: true,
      autoSubmitEnabled: true,
      aliasDomain: true,
      createdAt: true,
    },
  });

  // Get vaults
  const vaults = await prisma.vault.findMany({
    where: { userId: auth.user.id },
    orderBy: { isDefault: 'desc' },
  });

  // Get credentials (optionally since lastSync)
  const credWhere: any = { userId: auth.user.id };
  if (lastSync) {
    credWhere.updatedAt = { gt: new Date(lastSync) };
  }

  const credentials = await prisma.credential.findMany({
    where: credWhere,
    orderBy: { updatedAt: 'desc' },
  });

  // Decrypt
  const decryptedCreds = credentials.map((cred) => {
    try {
      return {
        id: cred.id,
        vaultId: cred.vaultId,
        siteName: cred.siteName,
        siteUrl: cred.siteUrl,
        siteIconUrl: cred.siteIconUrl,
        siteCategory: cred.siteCategory,
        username: decrypt(cred.username),
        password: decrypt(cred.password),
        email: cred.email ? decrypt(cred.email) : null,
        strength: cred.strength,
        autofillEnabled: cred.autofillEnabled,
        lastUsedAt: cred.lastUsedAt,
        useCount: cred.useCount,
        isCompromised: cred.isCompromised,
        createdAt: cred.createdAt,
        updatedAt: cred.updatedAt,
      };
    } catch {
      return {
        id: cred.id,
        siteName: cred.siteName,
        siteUrl: cred.siteUrl,
        error: 'decryption_failed',
        updatedAt: cred.updatedAt,
      };
    }
  });

  // Get aliases
  const aliases = await prisma.emailAlias.findMany({
    where: { userId: auth.user.id, isActive: true },
  });

  // Stats
  const totalCreds = await prisma.credential.count({ where: { userId: auth.user.id } });

  return NextResponse.json({
    user,
    vaults,
    credentials: decryptedCreds,
    aliases,
    stats: {
      totalCredentials: totalCreds,
      syncedAt: new Date().toISOString(),
    },
    serverTime: new Date().toISOString(),
  });
}
