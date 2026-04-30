// ═══════════════════════════════════════════════════════════════
// ALOPEN — API Integration Tests
// Tests the full API stack against the running dev server
// Run with: npm test -- tests/api/
// Prerequisite: npm run dev (server must be running on port 3002)
// ═══════════════════════════════════════════════════════════════

const API_BASE = 'http://localhost:3002/api/v1';

// Helper for API requests
async function api(endpoint: string, options: RequestInit = {}): Promise<{ status: number; data: any }> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers as any },
    ...options,
  });
  const data = await res.json();
  return { status: res.status, data };
}

// Generate unique test data
const TEST_ID = Date.now().toString(36);
const TEST_EMAIL = `test-${TEST_ID}@alopen.test`;
const TEST_USERNAME = `testuser_${TEST_ID}`;
const TEST_PASSWORD = 'TestPass123!Strong';

let authToken = '';
let testCredentialId = '';

// ═══════════════════════════════════════════════════════════════
// AUTH TESTS
// ═══════════════════════════════════════════════════════════════

describe('Auth API', () => {
  describe('POST /api/v1/auth/signup', () => {
    it('should create a new account', async () => {
      const { status, data } = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: TEST_EMAIL,
          username: TEST_USERNAME,
          password: TEST_PASSWORD,
        }),
      });
      expect(status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.user.email).toBe(TEST_EMAIL);
      expect(data.user.username).toBe(TEST_USERNAME);
      expect(data.user.plan).toBe('FREE');
      expect(data.token).toBeTruthy();
      authToken = data.token;
    });

    it('should reject duplicate email', async () => {
      const { status, data } = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: TEST_EMAIL,
          username: 'different',
          password: TEST_PASSWORD,
        }),
      });
      expect(status).toBe(409);
      expect(data.error).toBeTruthy();
    });

    it('should reject duplicate username', async () => {
      const { status, data } = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: `other-${TEST_ID}@test.com`,
          username: TEST_USERNAME,
          password: TEST_PASSWORD,
        }),
      });
      expect(status).toBe(409);
    });

    it('should reject missing fields', async () => {
      const { status } = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email: 'test@test.com' }),
      });
      expect(status).toBeGreaterThanOrEqual(400);
    });

    it('should reject short password', async () => {
      const { status } = await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: `short-${TEST_ID}@test.com`,
          username: `short_${TEST_ID}`,
          password: '123',
        }),
      });
      expect(status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with correct credentials', async () => {
      const { status, data } = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: TEST_EMAIL,
          password: TEST_PASSWORD,
        }),
      });
      expect(status).toBe(200);
      expect(data.token).toBeTruthy();
      expect(data.user.email).toBe(TEST_EMAIL);
    });

    it('should reject wrong password', async () => {
      const { status } = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: TEST_EMAIL,
          password: 'wrongpassword',
        }),
      });
      expect(status).toBe(401);
    });

    it('should reject non-existent email', async () => {
      const { status } = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'nonexistent@test.com',
          password: 'anything',
        }),
      });
      expect(status).toBe(401);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return user with valid token', async () => {
      const { status, data } = await api('/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      expect(data.user.email).toBe(TEST_EMAIL);
    });

    it('should reject request without token', async () => {
      const { status } = await api('/auth/me');
      expect(status).toBe(401);
    });

    it('should reject invalid token', async () => {
      const { status } = await api('/auth/me', {
        headers: { Authorization: 'Bearer invalidtoken123' },
      });
      expect(status).toBe(401);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// CREDENTIAL GENERATION TESTS
// ═══════════════════════════════════════════════════════════════

describe('Credential Generation API', () => {
  describe('POST /api/v1/generate', () => {
    it('should generate both username and password', async () => {
      const { status, data } = await api('/generate', {
        method: 'POST',
        body: JSON.stringify({ type: 'both', length: 20 }),
      });
      expect(status).toBe(200);
      expect(data.generated).toHaveLength(1);
      expect(data.generated[0].username).toBeTruthy();
      expect(data.generated[0].password).toBeTruthy();
      expect(data.generated[0].strength).toBeGreaterThanOrEqual(0);
      expect(data.generated[0].password.length).toBe(20);
    });

    it('should generate only password', async () => {
      const { status, data } = await api('/generate', {
        method: 'POST',
        body: JSON.stringify({ type: 'password', length: 32 }),
      });
      expect(status).toBe(200);
      expect(data.generated[0].password).toBeTruthy();
      expect(data.generated[0].username).toBeUndefined();
      expect(data.generated[0].password.length).toBe(32);
    });

    it('should generate only username', async () => {
      const { status, data } = await api('/generate', {
        method: 'POST',
        body: JSON.stringify({ type: 'username' }),
      });
      expect(status).toBe(200);
      expect(data.generated[0].username).toBeTruthy();
      expect(data.generated[0].password).toBeUndefined();
    });

    it('should generate multiple credentials', async () => {
      const { status, data } = await api('/generate', {
        method: 'POST',
        body: JSON.stringify({ type: 'both', count: 5 }),
      });
      expect(status).toBe(200);
      expect(data.generated).toHaveLength(5);
    });

    it('should cap at 10 credentials max', async () => {
      const { status, data } = await api('/generate', {
        method: 'POST',
        body: JSON.stringify({ type: 'both', count: 100 }),
      });
      expect(status).toBe(200);
      expect(data.generated.length).toBeLessThanOrEqual(10);
    });

    it('should not require auth', async () => {
      const { status } = await api('/generate', {
        method: 'POST',
        body: JSON.stringify({ type: 'both' }),
      });
      expect(status).toBe(200);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// CREDENTIAL CRUD TESTS
// ═══════════════════════════════════════════════════════════════

describe('Credentials API', () => {
  describe('POST /api/v1/credentials/create', () => {
    it('should create a credential with auto-generated values', async () => {
      const { status, data } = await api('/credentials/create', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          siteName: 'TestSite',
          siteUrl: 'https://testsite.com',
          autoGenerate: true,
        }),
      });
      expect(status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.credential.siteName).toBe('TestSite');
      expect(data.credential.username).toBeTruthy();
      expect(data.credential.password).toBeTruthy();
      expect(data.credential.strength).toBeGreaterThanOrEqual(80);
      testCredentialId = data.credential.id;
    });

    it('should create a credential with manual values', async () => {
      const { status, data } = await api('/credentials/create', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          siteName: 'ManualSite',
          siteUrl: 'https://manualsite.com',
          username: 'myuser',
          password: 'MyP@ssw0rd!',
          email: 'myuser@alopen.io',
        }),
      });
      expect(status).toBe(201);
      expect(data.credential.username).toBe('myuser');
      expect(data.credential.password).toBe('MyP@ssw0rd!');
    });

    it('should reject without auth', async () => {
      const { status } = await api('/credentials/create', {
        method: 'POST',
        body: JSON.stringify({
          siteName: 'Test',
          siteUrl: 'https://test.com',
        }),
      });
      expect(status).toBe(401);
    });

    it('should reject missing required fields', async () => {
      const { status } = await api('/credentials/create', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ siteName: 'Test' }),
      });
      expect(status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('GET /api/v1/credentials/list', () => {
    it('should list all credentials with stats', async () => {
      const { status, data } = await api('/credentials/list', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      expect(Array.isArray(data.credentials)).toBe(true);
      expect(data.stats).toBeDefined();
      expect(data.stats.totalSites).toBeGreaterThanOrEqual(0);
      expect(data.stats.healthScore).toBeGreaterThanOrEqual(0);
      expect(data.stats.healthScore).toBeLessThanOrEqual(100);
    });

    it('should support search filtering', async () => {
      const { status, data } = await api('/credentials/list?search=TestSite', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      const matches = data.credentials.filter((c: any) => c.siteName.includes('TestSite'));
      expect(matches.length).toBeGreaterThan(0);
    });

    it('should return decrypted credentials', async () => {
      const { data } = await api('/credentials/list', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      for (const cred of data.credentials) {
        // Should NOT be in iv:tag:encrypted format
        expect(cred.username).not.toMatch(/^[0-9a-f]{32}:[0-9a-f]{32}:/);
      }
    });
  });

  describe('GET /api/v1/credentials/get', () => {
    it('should find credentials by site URL', async () => {
      const { status, data } = await api('/credentials/get?siteUrl=testsite.com', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      expect(data.credentials.length).toBeGreaterThan(0);
      expect(data.credentials[0].siteName).toBe('TestSite');
    });

    it('should return empty for unknown site', async () => {
      const { status, data } = await api('/credentials/get?siteUrl=unknownsite999.com', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      expect(data.credentials).toHaveLength(0);
    });

    it('should get credential by ID', async () => {
      const { status, data } = await api(`/credentials/get?id=${testCredentialId}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      expect(data.credential.id).toBe(testCredentialId);
    });

    it('should return 404 for non-existent ID', async () => {
      const { status } = await api('/credentials/get?id=00000000-0000-0000-0000-000000000000', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(404);
    });

    it('should require siteUrl or id parameter', async () => {
      const { status } = await api('/credentials/get', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(400);
    });
  });

  describe('PATCH /api/v1/credentials/update', () => {
    it('should update a credential', async () => {
      const { status, data } = await api('/credentials/update', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          id: testCredentialId,
          siteName: 'UpdatedSite',
          autofillEnabled: false,
        }),
      });
      expect(status).toBe(200);
      expect(data.success).toBe(true);
    });

    it('should return 404 for non-existent credential', async () => {
      const { status } = await api('/credentials/update', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          id: '00000000-0000-0000-0000-000000000000',
          siteName: 'Test',
        }),
      });
      expect(status).toBe(404);
    });
  });

  describe('DELETE /api/v1/credentials/delete', () => {
    it('should delete a credential', async () => {
      const { status, data } = await api(`/credentials/delete?id=${testCredentialId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(200);
      expect(data.success).toBe(true);
    });

    it('should return 404 when deleting non-existent', async () => {
      const { status } = await api('/credentials/delete?id=00000000-0000-0000-0000-000000000000', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(404);
    });

    it('should require id parameter', async () => {
      const { status } = await api('/credentials/delete', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(status).toBe(400);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// VAULT TESTS
// ═══════════════════════════════════════════════════════════════

describe('Vault API', () => {
  it('should list user vaults', async () => {
    const { status, data } = await api('/vault', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(status).toBe(200);
    expect(Array.isArray(data.vaults)).toBe(true);
    expect(data.vaults.length).toBeGreaterThanOrEqual(1);
    expect(data.vaults[0].name).toBeTruthy();
  });

  it('should require auth', async () => {
    const { status } = await api('/vault');
    expect(status).toBe(401);
  });
});

// ═══════════════════════════════════════════════════════════════
// SYNC TESTS (Mobile)
// ═══════════════════════════════════════════════════════════════

describe('Sync API', () => {
  it('should return full vault sync data', async () => {
    const { status, data } = await api('/sync', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(status).toBe(200);
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe(TEST_EMAIL);
    expect(Array.isArray(data.vaults)).toBe(true);
    expect(Array.isArray(data.credentials)).toBe(true);
    expect(data.stats).toBeDefined();
    expect(data.stats.syncedAt).toBeTruthy();
    expect(data.serverTime).toBeTruthy();
  });

  it('should support incremental sync with lastSync param', async () => {
    const { status, data } = await api('/sync?lastSync=2020-01-01T00:00:00Z', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(status).toBe(200);
    expect(data.credentials).toBeDefined();
  });

  it('should require auth', async () => {
    const { status } = await api('/sync');
    expect(status).toBe(401);
  });
});

// ═══════════════════════════════════════════════════════════════
// DEVICE / SESSION TESTS
// ═══════════════════════════════════════════════════════════════

describe('Device API', () => {
  it('should list active sessions', async () => {
    const { status, data } = await api('/device', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(status).toBe(200);
    expect(Array.isArray(data.sessions)).toBe(true);
  });

  it('should register a device', async () => {
    const { status, data } = await api('/device/register', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        deviceToken: 'test-device-token-123',
        platform: 'ios',
        appVersion: '1.0.0',
      }),
    });
    expect(status).toBe(200);
    expect(data.success).toBe(true);
  });

  it('should reject missing device token', async () => {
    const { status } = await api('/device/register', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ platform: 'ios' }),
    });
    expect(status).toBe(400);
  });
});

// ═══════════════════════════════════════════════════════════════
// AUTH LOGOUT
// ═══════════════════════════════════════════════════════════════

describe('POST /api/v1/auth/logout', () => {
  it('should logout and invalidate token', async () => {
    // Login fresh for logout test
    const { data: loginData } = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD }),
    });
    const token = loginData.token;

    // Logout
    const { status, data } = await api('/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(status).toBe(200);
    expect(data.success).toBe(true);

    // Verify token is invalidated
    const { status: meStatus } = await api('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(meStatus).toBe(401);
  });
});
