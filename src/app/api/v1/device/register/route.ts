import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

/**
 * POST /api/v1/device/register
 * Register a mobile device for push notifications
 */
export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const { deviceToken, platform, appVersion } = await request.json();
    if (!deviceToken || !platform) {
      return NextResponse.json({ error: 'deviceToken and platform required' }, { status: 400 });
    }

    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: 'device.registered',
        metadata: { platform, appVersion, deviceToken: deviceToken.substring(0, 10) + '...' },
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
