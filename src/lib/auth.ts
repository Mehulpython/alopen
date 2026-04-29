/**
 * Alopen Authentication
 * JWT-based auth with secure password hashing
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'alopen-dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface AuthToken {
  userId: string;
  email: string;
  plan: string;
}

/**
 * Hash a password with bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token
 */
export function generateToken(payload: AuthToken): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' as any });
}

/**
 * Verify a JWT token
 */
export function verifyToken(token: string): AuthToken | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthToken;
  } catch {
    return null;
  }
}

/**
 * Create a user session
 */
export async function createSession(
  userId: string,
  device?: string,
  browser?: string,
  ipAddress?: string
): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const token = generateToken({
    userId: user.id,
    email: user.email,
    plan: user.plan,
  });

  await prisma.session.create({
    data: {
      userId,
      token,
      device,
      browser,
      ipAddress,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return token;
}

/**
 * Verify a request's authorization header
 */
export async function authenticateRequest(request: Request): Promise<{
  success: boolean;
  user?: {
    id: string;
    email: string;
    username: string;
    displayName: string | null;
    plan: string;
  };
  error?: string;
}> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return { success: false, error: 'Missing authorization token' };
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);
  if (!payload) {
    return { success: false, error: 'Invalid or expired token' };
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      plan: true,
    },
  });

  if (!user) {
    return { success: false, error: 'User not found' };
  }

  return { success: true, user };
}
