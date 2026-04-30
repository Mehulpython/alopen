// ═══════════════════════════════════════════════════════════════
// ALOPEN — Unit Tests: Crypto Utilities
// ═══════════════════════════════════════════════════════════════

import {
  encrypt,
  decrypt,
  generatePassword,
  generateUsername,
  passwordStrength,
  generateKey,
  generateSalt,
  deriveKey,
  isEncrypted,
  generateShareToken,
} from '@/lib/crypto';

describe('Crypto Utilities', () => {
  // ─── AES-256-GCM Encryption ────────────────────────────────

  describe('encrypt/decrypt', () => {
    it('should encrypt and decrypt a string correctly', () => {
      const plaintext = 'mySecretPassword123!';
      const encrypted = encrypt(plaintext);
      expect(encrypted).not.toBe(plaintext);
      expect(decrypt(encrypted)).toBe(plaintext);
    });

    it('should produce different ciphertext each time (random IV)', () => {
      const plaintext = 'same-input';
      const enc1 = encrypt(plaintext);
      const enc2 = encrypt(plaintext);
      expect(enc1).not.toBe(enc2);
      expect(decrypt(enc1)).toBe(plaintext);
      expect(decrypt(enc2)).toBe(plaintext);
    });

    it('should format ciphertext as iv:tag:data', () => {
      const encrypted = encrypt('test');
      const parts = encrypted.split(':');
      expect(parts).toHaveLength(3);
      expect(parts[0].length).toBe(32); // IV (16 bytes = 32 hex chars)
      expect(parts[1].length).toBe(32); // Tag (16 bytes = 32 hex chars)
      expect(parts[2].length).toBeGreaterThan(0);
    });

    it('should handle empty strings', () => {
      const encrypted = encrypt('');
      expect(decrypt(encrypted)).toBe('');
    });

    it('should handle special characters', () => {
      const special = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`"\'\\';
      const encrypted = encrypt(special);
      expect(decrypt(encrypted)).toBe(special);
    });

    it('should handle unicode characters', () => {
      const unicode = '密码パスワード🔑🔐';
      const encrypted = encrypt(unicode);
      expect(decrypt(encrypted)).toBe(unicode);
    });

    it('should handle very long strings', () => {
      const long = 'a'.repeat(10000);
      const encrypted = encrypt(long);
      expect(decrypt(encrypted)).toBe(long);
    });

    it('should throw on invalid ciphertext format', () => {
      expect(() => decrypt('invalid')).toThrow();
      expect(() => decrypt('not:enough:parts:here')).toThrow();
    });

    it('should throw on tampered ciphertext', () => {
      const encrypted = encrypt('sensitive');
      const parts = encrypted.split(':');
      parts[2] = parts[2].replace(/./g, '0'); // Tamper with data
      expect(() => decrypt(parts.join(':'))).toThrow();
    });
  });

  // ─── Password Generation ───────────────────────────────────

  describe('generatePassword', () => {
    it('should generate password of specified length', () => {
      expect(generatePassword(8).length).toBe(8);
      expect(generatePassword(20).length).toBe(20);
      expect(generatePassword(64).length).toBe(64);
    });

    it('should default to 20 characters', () => {
      expect(generatePassword().length).toBe(20);
    });

    it('should contain mixed character types', () => {
      const pw = generatePassword(50);
      expect(/[a-z]/.test(pw)).toBe(true);
      expect(/[A-Z]/.test(pw)).toBe(true);
      expect(/[0-9]/.test(pw)).toBe(true);
      expect(/[^a-zA-Z0-9]/.test(pw)).toBe(true);
    });

    it('should generate unique passwords', () => {
      const passwords = new Set(Array.from({ length: 100 }, () => generatePassword()));
      expect(passwords.size).toBe(100);
    });
  });

  // ─── Username Generation ───────────────────────────────────

  describe('generateUsername', () => {
    it('should match adjective_noun### pattern', () => {
      const username = generateUsername();
      expect(username).toMatch(/^[a-z]+_[a-z]+\d+$/);
    });

    it('should generate unique usernames', () => {
      const usernames = new Set(Array.from({ length: 100 }, () => generateUsername()));
      // Some may collide due to randomness, but should be mostly unique
      expect(usernames.size).toBeGreaterThan(80);
    });
  });

  // ─── Password Strength ─────────────────────────────────────

  describe('passwordStrength', () => {
    it('should return 0 for empty string', () => {
      expect(passwordStrength('')).toBe(0);
    });

    it('should score weak passwords low', () => {
      expect(passwordStrength('abc')).toBeLessThan(30);
      expect(passwordStrength('password')).toBeLessThan(40);
    });

    it('should score strong passwords high', () => {
      const strong = 'Kx$9mP#vL2nR!wF4qZ';
      expect(passwordStrength(strong)).toBeGreaterThanOrEqual(80);
    });

    it('should reward length', () => {
      const short = 'Ab1!';
      const long = 'Ab1!Ab1!Ab1!Ab1!Ab1!';
      expect(passwordStrength(long)).toBeGreaterThan(passwordStrength(short));
    });

    it('should reward character diversity', () => {
      const letters = 'abcdefghijklmnop';
      const mixed = 'aB1!cD2@eF3#gH4$';
      expect(passwordStrength(mixed)).toBeGreaterThan(passwordStrength(letters));
    });

    it('should cap at 100', () => {
      const veryStrong = 'aB1!cD2@eF3#gH4$iJ5%kL6^mN7&oP8*';
      expect(passwordStrength(veryStrong)).toBeLessThanOrEqual(100);
    });
  });

  // ─── Key Derivation ────────────────────────────────────────

  describe('deriveKey', () => {
    it('should derive a 32-byte key', () => {
      const key = deriveKey('password123', generateSalt());
      expect(key).toBeInstanceOf(Buffer);
      expect(key.length).toBe(32);
    });

    it('should produce same key from same password + salt', () => {
      const salt = generateSalt();
      const key1 = deriveKey('mypassword', salt);
      const key2 = deriveKey('mypassword', salt);
      expect(key1.equals(key2)).toBe(true);
    });

    it('should produce different keys from different passwords', () => {
      const salt = generateSalt();
      const key1 = deriveKey('password1', salt);
      const key2 = deriveKey('password2', salt);
      expect(key1.equals(key2)).toBe(false);
    });

    it('should produce different keys from different salts', () => {
      const key1 = deriveKey('password', generateSalt());
      const key2 = deriveKey('password', generateSalt());
      expect(key1.equals(key2)).toBe(false);
    });
  });

  // ─── Helper Functions ──────────────────────────────────────

  describe('isEncrypted', () => {
    it('should detect encrypted format', () => {
      const encrypted = encrypt('test');
      expect(isEncrypted(encrypted)).toBe(true);
    });

    it('should reject plaintext', () => {
      expect(isEncrypted('plaintext')).toBe(false);
      expect(isEncrypted('')).toBe(false);
    });

    it('should reject malformed strings', () => {
      expect(isEncrypted('a:b:c')).toBe(false); // parts too short
    });
  });

  describe('generateKey', () => {
    it('should generate 32-byte random key', () => {
      const key = generateKey();
      expect(key.length).toBe(32);
    });

    it('should generate unique keys', () => {
      const keys = new Set(Array.from({ length: 100 }, () => generateKey().toString('hex')));
      expect(keys.size).toBe(100);
    });
  });

  describe('generateSalt', () => {
    it('should generate 64-char hex string (32 bytes)', () => {
      const salt = generateSalt();
      expect(salt.length).toBe(64);
      expect(salt).toMatch(/^[0-9a-f]+$/);
    });
  });

  describe('generateShareToken', () => {
    it('should generate 64-char hex string', () => {
      const token = generateShareToken();
      expect(token.length).toBe(64);
      expect(token).toMatch(/^[0-9a-f]+$/);
    });
  });
});
