/**
 * Alopen Admin Authentication
 * JWT-based auth with role-based access
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './db';

const ADMIN_JWT_SECRET = process.env.JWT_SECRET + '-admin';

export interface AdminToken {
  adminId: string;
  email: string;
  role: string;
  name: string;
}

export async function hashAdminPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyAdminPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateAdminToken(payload: AdminToken): string {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ ...payload, jti: crypto.randomUUID() }, ADMIN_JWT_SECRET, { expiresIn: '8h' });
}

export function verifyAdminToken(token: string): AdminToken | null {
  try {
    const jwt = require('jsonwebtoken');
    return jwt.verify(token, ADMIN_JWT_SECRET) as AdminToken;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(request: Request): Promise<{
  success: boolean;
  admin?: { id: string; email: string; name: string; role: string };
  error?: string;
}> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return { success: false, error: 'Missing authorization token' };
  }

  const token = authHeader.substring(7);
  const payload = verifyAdminToken(token);
  if (!payload) {
    return { success: false, error: 'Invalid or expired token' };
  }

  const admin = await prisma.admin.findUnique({
    where: { id: payload.adminId },
    select: { id: true, email: true, name: true, role: true },
  });

  if (!admin) {
    return { success: false, error: 'Admin not found' };
  }

  return { success: true, admin };
}

export function canPerform(role: string, action: string): boolean {
  const VIEWER_ALLOWED = ['read', 'view', 'list', 'export'];
  const ADMIN_ALLOWED = [...VIEWER_ALLOWED, 'create', 'update', 'delete', 'manage'];

  if (role === 'SUPER_ADMIN') return true;
  if (role === 'ADMIN') return ADMIN_ALLOWED.some(a => action.startsWith(a));
  if (role === 'VIEWER') return VIEWER_ALLOWED.some(a => action.startsWith(a));
  return false;
}
