/**
 * Alopen Authentication
 * JWT-based auth with secure password hashing
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './db';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function getJwtSecret(): string {
  if (!JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production');
    }
    console.warn('[Alopen] WARNING: Using dev JWT secret. Set JWT_SECRET in production.');
    return 'alopen-dev-secret';
  }
  return JWT_SECRET;
}

export interface AuthToken {
  userId: string;
  email: string;
  plan: string;
}

/**
 * Hash a password with bcrypt (12 rounds)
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
  return jwt.sign(
    { ...payload, jti: crypto.randomUUID() },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN as any }
  );
}

/**
 * Verify a JWT token
 */
export function verifyToken(token: string): AuthToken | null {
  try {
    return jwt.verify(token, getJwtSecret()) as AuthToken;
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

  // Also verify session exists in DB (not revoked)
  const session = await prisma.session.findUnique({ where: { token } });
  if (!session || session.expiresAt < new Date()) {
    return { success: false, error: 'Session expired' };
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
