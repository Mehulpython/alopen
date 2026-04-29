// ═══════════════════════════════════════════════════════════════
// Alopen — Extension Configuration & Shared Utilities
// ═══════════════════════════════════════════════════════════════

const API_BASE = 'http://localhost:3000';

// ─── API ──────────────────────────────────────────────────────

export async function apiRequest(path, options = {}) {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ─── Auth Storage ─────────────────────────────────────────────

export async function getToken() {
  const result = await chrome.storage.local.get('auth_token');
  return result.auth_token || null;
}

export async function setToken(token) {
  await chrome.storage.local.set({ auth_token: token });
}

export async function getUser() {
  const result = await chrome.storage.local.get('auth_user');
  return result.auth_user || null;
}

export async function setUser(user) {
  await chrome.storage.local.set({ auth_user: user });
}

export async function isLoggedIn() {
  const token = await getToken();
  return !!token;
}

export async function clearAuth() {
  await chrome.storage.local.remove(['auth_token', 'auth_user']);
}

// ─── Settings ─────────────────────────────────────────────────

const DEFAULT_SETTINGS = {
  autoFill: true,
  autoSubmit: false,
  showNotifications: true,
  darkMode: false,
  passwordLength: 20,
};

export async function getSettings() {
  const result = await chrome.storage.local.get('settings');
  return { ...DEFAULT_SETTINGS, ...result.settings };
}

export async function saveSettings(settings) {
  await chrome.storage.local.set({ settings: { ...DEFAULT_SETTINGS, ...settings } });
}

// ─── Generic Storage ──────────────────────────────────────────

export async function getStored(key) {
  if (typeof key === 'string') {
    const result = await chrome.storage.local.get(key);
    return result[key];
  }
  return (await chrome.storage.local.get(key))[key];
}

export async function setStored(data) {
  await chrome.storage.local.set(data);
}

export async function removeStored(keys) {
  await chrome.storage.local.remove(keys);
}

// ─── Credential Generation (local, no server needed) ──────────

export function generatePasswordLocal(length = 20) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  return Array.from(array).map((n) => chars[n % chars.length]).join('');
}

export function generateUsernameLocal() {
  const adjectives = ['swift', 'bright', 'calm', 'bold', 'keen', 'wild', 'true', 'wise', 'fast', 'cool'];
  const nouns = ['falcon', 'river', 'stone', 'flame', 'ocean', 'storm', 'eagle', 'wolf', 'bear', 'hawk'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 999);
  return `${adj}_${noun}${num}`;
}

export function passwordStrengthLocal(password) {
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

export async function generateCredentials(type = 'both', length) {
  const settings = await getSettings();
  const len = length || settings.passwordLength || 20;
  const result = {};

  if (type === 'password' || type === 'both') {
    result.password = generatePasswordLocal(len);
    result.strength = passwordStrengthLocal(result.password);
  }
  if (type === 'username' || type === 'both') {
    result.username = generateUsernameLocal();
  }

  return result;
}
