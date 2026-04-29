// ═══════════════════════════════════════════════════════════════
// ALOPEN — Popup Logic
// ═══════════════════════════════════════════════════════════════

import { passwordStrengthLocal } from '../lib/config.js';

// ─── DOM Elements ─────────────────────────────────────────────

const $ = (id) => document.getElementById(id);

const elements = {
  // Views
  authView: $('auth-view'),
  dashView: $('dashboard-view'),
  loading: $('loading'),

  // Auth forms
  loginForm: $('login-form'),
  signupForm: $('signup-form'),
  showSignup: $('show-signup'),
  showLogin: $('show-login'),

  // Login fields
  loginEmail: $('login-email'),
  loginPassword: $('login-password'),
  loginBtn: $('login-btn'),

  // Signup fields
  signupEmail: $('signup-email'),
  signupUsername: $('signup-username'),
  signupPassword: $('signup-password'),
  signupConfirm: $('signup-confirm'),
  signupBtn: $('signup-btn'),

  // Strength
  strengthFill: $('strength-fill'),
  strengthText: $('strength-text'),

  // Error
  authError: $('auth-error'),

  // Dashboard
  userEmail: $('user-email'),
  logoutBtn: $('logout-btn'),
  currentSite: $('current-site'),
  formStatus: $('form-status'),
  generateBtn: $('generate-btn'),
  saveBtn: $('save-btn'),
  siteCredentials: $('site-credentials'),

  // Generated section
  generatedSection: $('generated-section'),
  genEmail: $('gen-email'),
  genUsername: $('gen-username'),
  genPassword: $('gen-password'),
  copyAllBtn: $('copy-all-btn'),
  useBtn: $('use-btn'),

  // Stats
  statGenerated: $('stat-generated'),
  statFilled: $('stat-filled'),
  statLogins: $('stat-logins'),

  // Footer
  settingsBtn: $('settings-btn'),
};

let currentTab = null;
let generatedCreds = null;

// ─── Init ─────────────────────────────────────────────────────

async function init() {
  // Get current tab info
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab;

  // Check auth status
  const auth = await chrome.runtime.sendMessage({ type: 'CHECK_AUTH' });

  if (auth.authenticated) {
    showDashboard(auth.user);
  } else {
    showAuth();
  }

  setupEventListeners();
}

// ─── View Switching ───────────────────────────────────────────

function showAuth() {
  elements.authView.classList.remove('hidden');
  elements.dashView.classList.add('hidden');
}

function showDashboard(user) {
  elements.authView.classList.add('hidden');
  elements.dashView.classList.remove('hidden');

  elements.userEmail.textContent = user?.email || 'User';

  // Detect current site
  if (currentTab?.url) {
    try {
      const hostname = new URL(currentTab.url).hostname.replace(/^www\./, '');
      const siteName = hostname.split('.')[0];
      elements.currentSite.textContent = siteName.charAt(0).toUpperCase() + siteName.slice(1);

      // Try to detect forms on the page
      chrome.tabs.sendMessage(currentTab.id, { type: 'PING' })
        .then(() => {
          elements.formStatus.textContent = 'Active';
          elements.formStatus.classList.add('active');
        })
        .catch(() => {
          elements.formStatus.textContent = 'No forms';
        });
    } catch {
      elements.currentSite.textContent = 'Unknown';
    }
  }

  loadStats();
  loadSiteCredentials();
}

function showLoading(show) {
  elements.loading.classList.toggle('hidden', !show);
}

function showError(message) {
  elements.authError.textContent = message;
  elements.authError.classList.remove('hidden');
  setTimeout(() => elements.authError.classList.add('hidden'), 4000);
}

// ─── Event Listeners ──────────────────────────────────────────

function setupEventListeners() {
  // Toggle login/signup
  elements.showSignup.addEventListener('click', (e) => {
    e.preventDefault();
    elements.loginForm.classList.add('hidden');
    elements.signupForm.classList.remove('hidden');
    elements.authError.classList.add('hidden');
  });

  elements.showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    elements.signupForm.classList.add('hidden');
    elements.loginForm.classList.remove('hidden');
    elements.authError.classList.add('hidden');
  });

  // Login
  elements.loginBtn.addEventListener('click', handleLogin);
  elements.loginPassword.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
  });

  // Signup
  elements.signupBtn.addEventListener('click', handleSignup);
  elements.signupConfirm.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSignup();
  });

  // Password strength
  elements.signupPassword.addEventListener('input', updateStrength);

  // Toggle password visibility
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (target.type === 'password') {
        target.type = 'text';
        btn.textContent = '🙈';
      } else {
        target.type = 'password';
        btn.textContent = '👁';
      }
    });
  });

  // Dashboard actions
  elements.logoutBtn.addEventListener('click', handleLogout);
  elements.generateBtn.addEventListener('click', handleGenerate);
  elements.saveBtn.addEventListener('click', handleSave);
  elements.copyAllBtn.addEventListener('click', handleCopyAll);
  elements.useBtn.addEventListener('click', handleUse);
  elements.settingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
}

// ─── Auth Handlers ────────────────────────────────────────────

async function handleLogin() {
  const email = elements.loginEmail.value.trim();
  const password = elements.loginPassword.value;

  if (!email || !password) {
    showError('Please fill in all fields');
    return;
  }

  showLoading(true);
  elements.loginBtn.disabled = true;

  try {
    const result = await chrome.runtime.sendMessage({
      type: 'LOGIN',
      data: { email, password },
    });

    if (result.error) {
      showError(result.error);
    } else if (result.token || result.user) {
      showDashboard(result.user);
    }
  } catch (err) {
    showError('Login failed. Check your credentials.');
  } finally {
    showLoading(false);
    elements.loginBtn.disabled = false;
  }
}

async function handleSignup() {
  const email = elements.signupEmail.value.trim();
  const username = elements.signupUsername.value.trim();
  const password = elements.signupPassword.value;
  const confirm = elements.signupConfirm.value;

  if (!email || !username || !password || !confirm) {
    showError('Please fill in all fields');
    return;
  }

  if (password !== confirm) {
    showError('Passwords do not match');
    return;
  }

  if (password.length < 8) {
    showError('Password must be at least 8 characters');
    return;
  }

  showLoading(true);
  elements.signupBtn.disabled = true;

  try {
    const result = await chrome.runtime.sendMessage({
      type: 'SIGNUP',
      data: { email, username, password },
    });

    if (result.error) {
      showError(result.error);
    } else if (result.token || result.user) {
      showDashboard(result.user);
    }
  } catch (err) {
    showError('Signup failed. Please try again.');
  } finally {
    showLoading(false);
    elements.signupBtn.disabled = false;
  }
}

async function handleLogout() {
  await chrome.runtime.sendMessage({ type: 'LOGOUT' });
  showAuth();
}

// ─── Dashboard Actions ────────────────────────────────────────

async function handleGenerate() {
  elements.generateBtn.disabled = true;
  elements.generateBtn.textContent = '⏳ Generating...';

  try {
    const result = await chrome.runtime.sendMessage({
      type: 'GENERATE_CREDENTIALS',
      data: { type: 'both' },
    });

    if (result.error) {
      showError(result.error);
      return;
    }

    const { username, password } = result.credentials;
    const siteName = elements.currentSite.textContent;
    const auth = await chrome.runtime.sendMessage({ type: 'CHECK_AUTH' });
    const aliasEmail = `${(auth.user?.username || 'user').toLowerCase()}.${siteName.toLowerCase()}@alopen.io`;

    generatedCreds = { email: aliasEmail, username, password };

    elements.genEmail.textContent = aliasEmail;
    elements.genUsername.textContent = username;
    elements.genPassword.textContent = password;
    elements.generatedSection.classList.remove('hidden');
  } catch (err) {
    showError('Failed to generate credentials');
  } finally {
    elements.generateBtn.disabled = false;
    elements.generateBtn.innerHTML = '<span class="btn-icon-left">⚡</span> Generate & Fill';
  }
}

async function handleSave() {
  if (!generatedCreds) {
    showError('Generate credentials first');
    return;
  }

  const siteName = elements.currentSite.textContent;
  const siteUrl = currentTab?.url ? new URL(currentTab.url).origin : '';

  try {
    await chrome.runtime.sendMessage({
      type: 'SAVE_CREDENTIAL',
      data: {
        siteName,
        siteUrl,
        username: generatedCreds.username,
        password: generatedCreds.password,
        email: generatedCreds.email,
      },
    });
    elements.saveBtn.textContent = '✅ Saved!';
    setTimeout(() => {
      elements.saveBtn.innerHTML = '<span class="btn-icon-left">💾</span> Save Current';
    }, 2000);
    loadSiteCredentials();
  } catch {
    showError('Failed to save credential');
  }
}

async function handleCopyAll() {
  if (!generatedCreds) return;
  const text = `Email: ${generatedCreds.email}\nUsername: ${generatedCreds.username}\nPassword: ${generatedCreds.password}`;
  await navigator.clipboard.writeText(text);
  elements.copyAllBtn.textContent = '✅ Copied!';
  setTimeout(() => {
    elements.copyAllBtn.innerHTML = '<span class="btn-icon-left">📋</span> Copy All';
  }, 2000);
}

async function handleUse() {
  if (!generatedCreds || !currentTab?.id) return;

  try {
    await chrome.tabs.sendMessage(currentTab.id, {
      type: 'FILL_CREDENTIALS',
      username: generatedCreds.username,
      password: generatedCreds.password,
    });
    elements.useBtn.textContent = '✅ Filled!';
    setTimeout(() => {
      elements.useBtn.innerHTML = '<span class="btn-icon-left">✨</span> Fill Into Page';
    }, 2000);
  } catch {
    showError('Could not fill form on this page');
  }
}

// ─── Stats & Credentials ──────────────────────────────────────

async function loadStats() {
  const stats = await chrome.runtime.sendMessage({ type: 'GET_STATS' });
  elements.statGenerated.textContent = stats.credentialsGenerated || 0;
  elements.statFilled.textContent = stats.formsFilled || 0;
  elements.statLogins.textContent = stats.autoLogins || 0;
}

async function loadSiteCredentials() {
  if (!currentTab?.url) return;

  const siteUrl = new URL(currentTab.url).origin;
  const result = await chrome.runtime.sendMessage({
    type: 'GET_CREDENTIALS_FOR_SITE',
    data: { siteUrl },
  });

  if (result.credentials && result.credentials.length > 0) {
    elements.siteCredentials.innerHTML = result.credentials.map((cred) => `
      <div class="cred-card" style="margin-bottom: 6px;">
        <div class="cred-row">
          <span class="cred-label">Username</span>
          <code class="cred-value">${cred.username}</code>
        </div>
        <div class="cred-row">
          <span class="cred-label">Password</span>
          <code class="cred-value cred-password">••••••••</code>
        </div>
      </div>
    `).join('');
  } else {
    elements.siteCredentials.innerHTML = '<p style="text-align:center;color:#94a3b8;font-size:12px;padding:8px;">No saved credentials for this site</p>';
  }
}

// ─── Password Strength ────────────────────────────────────────

function updateStrength() {
  const password = elements.signupPassword.value;
  const score = passwordStrengthLocal(password);

  elements.strengthFill.style.width = `${score}%`;

  if (score < 30) {
    elements.strengthFill.style.background = '#ef4444';
    elements.strengthText.textContent = 'Weak';
    elements.strengthText.style.color = '#ef4444';
  } else if (score < 60) {
    elements.strengthFill.style.background = '#f59e0b';
    elements.strengthText.textContent = 'Fair';
    elements.strengthText.style.color = '#f59e0b';
  } else if (score < 80) {
    elements.strengthFill.style.background = '#3b82f6';
    elements.strengthText.textContent = 'Good';
    elements.strengthText.style.color = '#3b82f6';
  } else {
    elements.strengthFill.style.background = '#10b981';
    elements.strengthText.textContent = 'Strong';
    elements.strengthText.style.color = '#10b981';
  }
}

// ─── Start ────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', init);
