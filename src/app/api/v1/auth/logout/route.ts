import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  // Delete the session
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.substring(7);
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }

  return NextResponse.json({ success: true });
}
