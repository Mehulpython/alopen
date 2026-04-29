/**
 * Alopen Encryption Utilities
 * AES-256-GCM for credential encryption
 * PBKDF2 key derivation from master password
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const SALT_LENGTH = 32;

// Server-side encryption key (for API route encryption)
const SERVER_KEY = process.env.ENCRYPTION_KEY || 'alopen-dev-key-32-chars-change!!';

function getServerKey(): Buffer {
  // Derive a consistent 32-byte key from the server key string
  return crypto.createHash('sha256').update(SERVER_KEY).digest();
}

/**
 * Encrypt plaintext with AES-256-GCM
 */
export function encrypt(plaintext: string): string {
  const key = getServerKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const tag = cipher.getAuthTag();

  // Format: iv:tag:encrypted
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt ciphertext encrypted with AES-256-GCM
 */
export function decrypt(ciphertext: string): string {
  const key = getServerKey();
  const parts = ciphertext.split(':');
  if (parts.length !== 3) throw new Error('Invalid ciphertext format');

  const iv = Buffer.from(parts[0], 'hex');
  const tag = Buffer.from(parts[1], 'hex');
  const encrypted = parts[2];

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * Generate a random encryption key (32 bytes = 256 bits)
 */
export function generateKey(): Buffer {
  return crypto.randomBytes(32);
}

/**
 * Generate a random salt for key derivation
 */
export function generateSalt(): string {
  return crypto.randomBytes(SALT_LENGTH).toString('hex');
}

/**
 * Derive an encryption key from master password + salt
 * Uses PBKDF2 with 600,000 iterations (OWASP recommendation)
 */
export function deriveKey(password: string, salt: string): Buffer {
  return crypto.pbkdf2Sync(password, salt, 600_000, 32, 'sha256');
}

/**
 * Generate a random password
 */
export function generatePassword(length: number = 20): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
  const randomBytes = crypto.randomBytes(length);
  return Array.from(randomBytes)
    .map((byte) => chars[byte % chars.length])
    .join('');
}

/**
 * Generate a random username (adjective + noun pattern)
 */
export function generateUsername(): string {
  const adjectives = ['swift', 'bright', 'calm', 'bold', 'keen', 'wild', 'true', 'wise', 'fast', 'cool'];
  const nouns = ['falcon', 'river', 'stone', 'flame', 'ocean', 'storm', 'eagle', 'wolf', 'bear', 'hawk'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 999);
  return `${adj}_${noun}${num}`;
}

/**
 * Calculate password strength score (0-100)
 */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 15;
  if (/[a-z]/.test(password)) score += 10;
  if (/[A-Z]/.test(password)) score += 10;
  if (/[0-9]/.test(password)) score += 10;
  if (/[^a-zA-Z0-9]/.test(password)) score += 10;
  if (password.length >= 20) score += 10;
  return Math.min(100, score);
}

/**
 * Check if a string is encrypted (has iv:tag:ciphertext format)
 */
export function isEncrypted(value: string): boolean {
  const parts = value.split(':');
  return parts.length === 3 && parts[0].length === 32 && parts[1].length === 32;
}

/**
 * Generate a secure share token
 */
export function generateShareToken(): string {
  return crypto.randomBytes(32).toString('hex');
}
