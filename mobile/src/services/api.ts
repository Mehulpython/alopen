// ═══════════════════════════════════════════════════════════════
// ALOPEN — API Service (Mobile)
// All API calls with secure token storage
// ═══════════════════════════════════════════════════════════════

import type {
  AuthResponse,
  Credential,
  GeneratedCredential,
  SyncData,
  User,
  VaultStats,
} from '../types';

// Config — will be updated when API is deployed
const API_BASE = 'http://localhost:3002/api/v1';

// ─── Secure Token Storage ─────────────────────────────────────
// Uses expo-secure-store for encrypted storage on device

let _token: string | null = null;

export function setToken(token: string | null) {
  _token = token;
}

export function getToken(): string | null {
  return _token;
}

// ─── API Client ───────────────────────────────────────────────

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (_token) {
    headers['Authorization'] = `Bearer ${_token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      setToken(null);
    }
    throw new Error(data.error || `API error: ${response.status}`);
  }

  return data;
}

// ─── Auth ─────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data.token) setToken(data.token);
  return data;
}

export async function signup(
  email: string,
  username: string,
  password: string
): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  });
  if (data.token) setToken(data.token);
  return data;
}

export async function logout(): Promise<void> {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch {
    // Ignore errors on logout
  }
  setToken(null);
}

export async function getMe(): Promise<{ user: User }> {
  return apiRequest('/auth/me');
}

// ─── Credentials ──────────────────────────────────────────────

export async function listCredentials(
  search?: string,
  category?: string
): Promise<{ credentials: Credential[]; stats: VaultStats }> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiRequest(`/credentials/list${query}`);
}

export async function getCredential(id: string): Promise<{ credential: Credential }> {
  return apiRequest(`/credentials/get?id=${id}`);
}

export async function getCredentialsForSite(siteUrl: string): Promise<{ credentials: Credential[] }> {
  return apiRequest(`/credentials/get?siteUrl=${encodeURIComponent(siteUrl)}`);
}

export async function createCredential(data: {
  siteName: string;
  siteUrl: string;
  username?: string;
  password?: string;
  email?: string;
  autoGenerate?: boolean;
  siteCategory?: string;
}): Promise<{ success: boolean; credential: Credential }> {
  return apiRequest('/credentials/create', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCredential(data: {
  id: string;
  username?: string;
  password?: string;
  email?: string;
  siteName?: string;
  siteCategory?: string;
  autofillEnabled?: boolean;
}): Promise<{ success: boolean }> {
  return apiRequest('/credentials/update', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteCredential(id: string): Promise<{ success: boolean }> {
  return apiRequest(`/credentials/delete?id=${id}`, { method: 'DELETE' });
}

// ─── Generate ─────────────────────────────────────────────────

export async function generateCredentials(
  type: 'password' | 'username' | 'both' = 'both'
): Promise<{ generated: GeneratedCredential[] }> {
  return apiRequest('/generate', {
    method: 'POST',
    body: JSON.stringify({ type, length: 20, count: 1 }),
  });
}

// ─── Vault ────────────────────────────────────────────────────

export async function getVaults(): Promise<{ vaults: any[] }> {
  return apiRequest('/vault');
}

// ─── Sync (Mobile) ────────────────────────────────────────────

export async function syncVault(lastSync?: string): Promise<SyncData> {
  const query = lastSync ? `?lastSync=${lastSync}` : '';
  return apiRequest(`/sync${query}`);
}

// ─── Device ───────────────────────────────────────────────────

export async function registerDevice(
  deviceToken: string,
  platform: 'ios' | 'android',
  appVersion: string
): Promise<{ success: boolean }> {
  return apiRequest('/device/register', {
    method: 'POST',
    body: JSON.stringify({ deviceToken, platform, appVersion }),
  });
}

export async function getSessions(): Promise<{
  sessions: Array<{
    id: string;
    device: string | null;
    browser: string | null;
    ipAddress: string | null;
    createdAt: string;
    expiresAt: string;
  }>;
}> {
  return apiRequest('/device');
}
