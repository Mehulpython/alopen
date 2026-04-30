// Admin Auth API — Current Admin
import { NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';

export async function GET(request: Request) {
  const auth = await authenticateAdmin(request);
  if (!auth.success) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  return NextResponse.json({ admin: auth.admin });
}
