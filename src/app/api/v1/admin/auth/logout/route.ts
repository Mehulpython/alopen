// Admin Auth API — Logout
import { NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';

export async function POST(request: Request) {
  const auth = await authenticateAdmin(request);
  
  const response = NextResponse.json({ success: true });
  response.cookies.set('alopen_admin_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });

  return response;
}
