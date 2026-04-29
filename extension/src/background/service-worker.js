// ═══════════════════════════════════════════════════════════════
// ALOPEN — Background Service Worker
// ═══════════════════════════════════════════════════════════════

import { isLoggedIn, clearAuth, getSettings, getToken, apiRequest, getStored, setStored } from '../lib/config.js';

// ─── Extension Install / Update ──────────────────────────────

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Set default settings
    await chrome.storage.local.set({
      settings: {
        autoFill: true,
        autoSubmit: false,
        showNotifications: true,
        darkMode: false,
        passwordLength: 20,
      },
      stats: {
        credentialsGenerated: 0,
        formsDetected: 0,
        formsFilled: 0,
        autoLogins: 0,
      },
    });

    // Open welcome page
    chrome.tabs.create({ url: 'http://localhost:3000/signup' });
  }

  if (details.reason === 'update') {
    console.log('[Alopen] Updated to version', chrome.runtime.getManifest().version);
  }
});

// ─── Message Router ──────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then(sendResponse)
    .catch((err) => sendResponse({ error: err.message }));
  return true; // Keep channel open for async response
});

async function handleMessage(message, sender) {
  switch (message.type) {
    case 'GENERATE_CREDENTIALS':
      return handleGenerateCredentials(message);

    case 'SAVE_CREDENTIAL':
      return handleSaveCredential(message);

    case 'GET_CREDENTIALS_FOR_SITE':
      return handleGetCredentialsForSite(message);

    case 'CHECK_AUTH':
      return handleCheckAuth();

    case 'LOGIN':
      return handleLogin(message);

    case 'SIGNUP':
      return handleSignup(message);

    case 'LOGOUT':
      return handleLogout();

    case 'GET_STATS':
      return handleGetStats();

    case 'AUTO_FILL':
      return handleAutoFill(message, sender);

    default:
      throw new Error(`Unknown message type: ${message.type}`);
  }
}

// ─── Auth Handlers ───────────────────────────────────────────

async function handleCheckAuth() {
  const loggedIn = await isLoggedIn();
  if (!loggedIn) return { authenticated: false };

  try {
    const data = await apiRequest('/auth/me');
    return { authenticated: true, user: data.user };
  } catch {
    return { authenticated: false };
  }
}

async function handleLogin({ email, password }) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (data.token) {
    const { setToken, setUser } = await import('../lib/config.js');
    await setToken(data.token);
    if (data.user) await setUser(data.user);
  }

  return data;
}

async function handleSignup({ email, username, password }) {
  const data = await apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  });

  if (data.token) {
    const { setToken, setUser } = await import('../lib/config.js');
    await setToken(data.token);
    if (data.user) await setUser(data.user);
  }

  return data;
}

async function handleLogout() {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch {
    // Ignore — we're clearing local state anyway
  }
  await clearAuth();
  return { success: true };
}

// ─── Credential Handlers ─────────────────────────────────────

async function handleGenerateCredentials({ type = 'both' }) {
  const { generateCredentials } = await import('../lib/config.js');
  const creds = await generateCredentials(type);

  // Update stats
  const stats = await getStored('stats') || {};
  stats.credentialsGenerated = (stats.credentialsGenerated || 0) + 1;
  await setStored({ stats });

  return { credentials: creds };
}

async function handleSaveCredential({ siteName, siteUrl, username, password, email }) {
  const data = await apiRequest('/credentials/create', {
    method: 'POST',
    body: JSON.stringify({ siteName, siteUrl, username, password, email }),
  });

  return data;
}

async function handleGetCredentialsForSite({ siteUrl }) {
  const loggedIn = await isLoggedIn();
  if (!loggedIn) return { credentials: [] };

  try {
    const data = await apiRequest('/credentials/list');
    // Filter credentials matching this site
    const siteHost = new URL(siteUrl).hostname.replace(/^www\./, '');
    const matching = (data.credentials || []).filter((cred) => {
      try {
        const credHost = new URL(cred.siteUrl).hostname.replace(/^www\./, '');
        return credHost === siteHost || credHost.endsWith(`.${siteHost}`) || siteHost.endsWith(`.${credHost}`);
      } catch {
        return cred.siteUrl?.includes(siteHost);
      }
    });
    return { credentials: matching };
  } catch {
    return { credentials: [] };
  }
}

async function handleGetStats() {
  const stats = await getStored('stats') || {
    credentialsGenerated: 0,
    formsDetected: 0,
    formsFilled: 0,
    autoLogins: 0,
  };
  const loggedIn = await isLoggedIn();
  return { ...stats, authenticated: loggedIn };
}

// ─── Auto-Fill Handler ───────────────────────────────────────

async function handleAutoFill({ siteUrl }, sender) {
  const settings = await getSettings();
  if (!settings.autoFill) return { filled: false, reason: 'Auto-fill disabled' };

  const loggedIn = await isLoggedIn();
  if (!loggedIn) return { filled: false, reason: 'Not logged in' };

  const { credentials } = await handleGetCredentialsForSite({ siteUrl });
  if (credentials.length === 0) return { filled: false, reason: 'No saved credentials' };

  const cred = credentials[0];

  // Send fill command to content script
  if (sender.tab?.id) {
    chrome.tabs.sendMessage(sender.tab.id, {
      type: 'FILL_CREDENTIALS',
      username: cred.username,
      password: cred.password,
    });
  }

  // Update stats
  const stats = await getStored('stats') || {};
  stats.autoLogins = (stats.autoLogins || 0) + 1;
  await setStored({ stats });

  return { filled: true, credential: { siteName: cred.siteName } };
}

// ─── Alarm for Periodic Checks ───────────────────────────────

chrome.alarms.create('checkAuth', { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'checkAuth') {
    const loggedIn = await isLoggedIn();
    if (loggedIn) {
      try {
        await apiRequest('/auth/me');
      } catch {
        // Token expired, badge indicator
        chrome.action.setBadgeText({ text: '!' });
        chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
      }
    }
  }
});

// ─── Badge Management ────────────────────────────────────────

async function updateBadge() {
  const loggedIn = await isLoggedIn();
  if (loggedIn) {
    chrome.action.setBadgeText({ text: '' });
  } else {
    chrome.action.setBadgeText({ text: '?' });
    chrome.action.setBadgeBackgroundColor({ color: '#8b5cf6' });
  }
}

// Update badge on startup
updateBadge();

// Listen for storage changes to update badge
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.auth_token) {
    updateBadge();
  }
});
