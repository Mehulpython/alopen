// ═══════════════════════════════════════════════════════════════
// ALOPEN — Unit Tests: Auth Utilities
// ═══════════════════════════════════════════════════════════════

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// We test the pure functions directly without DB dependency
const JWT_SECRET = process.env.JWT_SECRET || 'alopen-dev-secret';

describe('Auth Utilities', () => {
  // ─── Password Hashing ──────────────────────────────────────

  describe('password hashing (bcrypt)', () => {
    it('should hash a password', async () => {
      const hash = await bcrypt.hash('mypassword', 12);
      expect(hash).not.toBe('mypassword');
      expect(hash.startsWith('$2')).toBe(true);
    });

    it('should verify correct password', async () => {
      const hash = await bcrypt.hash('testpassword', 12);
      const match = await bcrypt.compare('testpassword', hash);
      expect(match).toBe(true);
    });

    it('should reject wrong password', async () => {
      const hash = await bcrypt.hash('correctpassword', 12);
      const match = await bcrypt.compare('wrongpassword', hash);
      expect(match).toBe(false);
    });

    it('should generate different hashes for same password', async () => {
      const hash1 = await bcrypt.hash('samepassword', 12);
      const hash2 = await bcrypt.hash('samepassword', 12);
      expect(hash1).not.toBe(hash2);
    });
  });

  // ─── JWT Tokens ────────────────────────────────────────────

  describe('JWT tokens', () => {
    const payload = { userId: 'test-id', email: 'test@test.com', plan: 'FREE' };

    it('should generate a valid JWT', () => {
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3);
    });

    it('should verify a valid token', () => {
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
      expect(decoded.plan).toBe(payload.plan);
    });

    it('should reject an expired token', () => {
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '-1s' });
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });

    it('should reject a token signed with wrong secret', () => {
      const token = jwt.sign(payload, 'wrong-secret', { expiresIn: '7d' });
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });

    it('should reject a malformed token', () => {
      expect(() => jwt.verify('not.a.valid.token', JWT_SECRET)).toThrow();
      expect(() => jwt.verify('', JWT_SECRET)).toThrow();
      expect(() => jwt.verify('abc', JWT_SECRET)).toThrow();
    });

    it('should include expiration in token', () => {
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      expect(decoded.exp).toBeDefined();
      expect(decoded.iat).toBeDefined();
    });
  });

  // ─── Auth Request Validation ───────────────────────────────

  describe('authorization header parsing', () => {
    it('should extract token from Bearer header', () => {
      const header = 'Bearer mytoken123';
      expect(header.startsWith('Bearer ')).toBe(true);
      expect(header.substring(7)).toBe('mytoken123');
    });

    it('should reject missing authorization header', () => {
      const header = null;
      expect(header?.startsWith('Bearer ')).toBeFalsy();
    });

    it('should reject non-Bearer scheme', () => {
      const header = 'Basic dXNlcjpwYXNz';
      expect(header.startsWith('Bearer ')).toBe(false);
    });

    it('should reject empty Bearer token', () => {
      const header = 'Bearer ';
      expect(header.substring(7).length).toBe(0);
    });
  });
});
