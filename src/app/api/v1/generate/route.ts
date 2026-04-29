import { NextRequest, NextResponse } from 'next/server';
import { generatePassword, generateUsername, passwordStrength } from '@/lib/crypto';

/**
 * POST /api/v1/generate
 * Generate credentials without saving (for browser extension preview)
 * Body: { type: 'password' | 'username' | 'both', length?, count? }
 */
export async function POST(request: NextRequest) {
  try {
    const { type = 'both', length = 20, count = 1 } = await request.json();

    const results: Array<{ username?: string; password?: string; strength?: number }> = [];

    for (let i = 0; i < Math.min(count, 10); i++) {
      const entry: any = {};
      if (type === 'password' || type === 'both') {
        entry.password = generatePassword(length);
        entry.strength = passwordStrength(entry.password);
      }
      if (type === 'username' || type === 'both') {
        entry.username = generateUsername();
      }
      results.push(entry);
    }

    return NextResponse.json({ generated: results });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
