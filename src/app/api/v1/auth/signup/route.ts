import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, createSession } from '@/lib/auth';
import { generateSalt, generateKey, encrypt } from '@/lib/crypto';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email('Invalid email'),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().max(50).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = signupSchema.parse(body);

    // Check if email exists
    const existingEmail = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingEmail) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    // Check if username exists
    const existingUsername = await prisma.user.findUnique({ where: { username: data.username } });
    if (existingUsername) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
    }

    const passwordHash = await hashPassword(data.password);
    const masterKeySalt = generateSalt();
    const vaultKeyRaw = generateKey().toString('hex');
    const encryptedKey = encrypt(vaultKeyRaw); // Encrypt vault key with server key

    // Create user + default vault in transaction
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        displayName: data.displayName || data.username,
        masterKeySalt,
        encryptedKey,
        vault: {
          create: {
            name: 'Personal',
            isDefault: true,
          },
        },
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        plan: true,
        createdAt: true,
      },
    });

    const token = await createSession(user.id);

    return NextResponse.json({
      success: true,
      user,
      token,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
