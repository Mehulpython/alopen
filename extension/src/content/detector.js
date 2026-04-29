// ═══════════════════════════════════════════════════════════════
// ALOPEN — Form Detector (Content Script)
// Detects signup and login forms on any webpage
// ═══════════════════════════════════════════════════════════════

(function () {
  // Prevent double-injection
  if (window.__alopenDetectorLoaded) return;
  window.__alopenDetectorLoaded = true;

  const SIGNUP_KEYWORDS = ['signup', 'sign-up', 'sign up', 'register', 'create account', 'join', 'get started', 'enroll'];
  const LOGIN_KEYWORDS = ['login', 'log in', 'signin', 'sign in', 'log-in'];

  let detectedForms = [];
  let overlayInjected = false;

  // ─── Form Detection ─────────────────────────────────────────

  function detectForms() {
    const forms = document.querySelectorAll('form');
    const detected = [];

    forms.forEach((form, index) => {
      const analysis = analyzeForm(form);
      if (analysis) {
        detected.push({ ...analysis, element: form, index });
      }
    });

    // Also check for formless inputs (some modern sites don't use <form>)
    const formlessInputs = detectFormlessInputs();
    if (formlessInputs) {
      detected.push(formlessInputs);
    }

    return detected;
  }

  function analyzeForm(form) {
    const inputs = form.querySelectorAll('input, select, textarea');
    const inputList = [];

    inputs.forEach((input) => {
      inputList.push({
        type: input.type,
        name: input.name?.toLowerCase() || '',
        id: input.id?.toLowerCase() || '',
        placeholder: input.placeholder?.toLowerCase() || '',
        autocomplete: input.autocomplete?.toLowerCase() || '',
        required: input.required,
      });
    });

    const formText = form.textContent?.toLowerCase() || '';
    const formAction = form.action?.toLowerCase() || '';
    const formId = form.id?.toLowerCase() || '';
    const formClass = form.className?.toLowerCase() || '';

    const contextText = `${formText} ${formAction} ${formId} ${formClass}`;

    // Score for signup vs login
    let signupScore = 0;
    let loginScore = 0;

    // Check form context keywords
    SIGNUP_KEYWORDS.forEach(kw => { if (contextText.includes(kw)) signupScore += 3; });
    LOGIN_KEYWORDS.forEach(kw => { if (contextText.includes(kw)) loginScore += 3; });

    // Check for password confirmation (strong signup indicator)
    const passwordInputs = inputList.filter(i => i.type === 'password');
    if (passwordInputs.length >= 2) signupScore += 5;
    if (passwordInputs.length === 1) loginScore += 2;

    // Check for name fields (signup indicator)
    const nameFields = inputList.filter(i =>
      i.name.includes('name') || i.id.includes('name') ||
      i.placeholder.includes('name') || i.type === 'name' ||
      i.autocomplete?.includes('name')
    );
    if (nameFields.length > 0) signupScore += 3;

    // Check for email field
    const emailFields = inputList.filter(i =>
      i.type === 'email' || i.name.includes('email') || i.id.includes('email') ||
      i.placeholder.includes('email') || i.autocomplete?.includes('email')
    );
    const hasEmail = emailFields.length > 0;

    // Check for username field
    const usernameFields = inputList.filter(i =>
      i.name.includes('user') || i.id.includes('user') ||
      i.placeholder.includes('user') || i.autocomplete?.includes('username')
    );
    const hasUsername = usernameFields.length > 0;

    // Must have at least email or username + password
    if (passwordInputs.length === 0) return null;
    if (!hasEmail && !hasUsername) return null;

    // Determine form type
    let formType;
    if (signupScore > loginScore + 2) {
      formType = 'signup';
    } else if (loginScore > signupScore + 2) {
      formType = 'login';
    } else if (signupScore > 0 && passwordInputs.length >= 2) {
      formType = 'signup';
    } else {
      formType = 'login'; // Default to login
    }

    return {
      type: formType,
      hasEmail,
      hasUsername,
      hasPasswordConfirm: passwordInputs.length >= 2,
      fields: {
        email: findInput(form, ['email'], ['type', 'name', 'id', 'placeholder', 'autocomplete']),
        username: findInput(form, ['user'], ['name', 'id', 'placeholder', 'autocomplete']),
        password: findInput(form, ['password'], ['type', 'name', 'id']),
        passwordConfirm: passwordInputs.length >= 2 ? passwordInputs[1] : null,
        firstName: findInput(form, ['first', 'fname', 'given'], ['name', 'id', 'placeholder', 'autocomplete']),
        lastName: findInput(form, ['last', 'lname', 'family'], ['name', 'id', 'placeholder', 'autocomplete']),
      },
      formElement: form,
    };
  }

  function findInput(form, keywords, searchProps) {
    const inputs = form.querySelectorAll('input');
    for (const input of inputs) {
      for (const prop of searchProps) {
        const value = (input[prop] || '').toLowerCase();
        for (const kw of keywords) {
          if (value.includes(kw)) return input;
        }
      }
    }
    return null;
  }

  function detectFormlessInputs() {
    const emailInput = document.querySelector('input[type="email"]');
    const passwordInput = document.querySelector('input[type="password"]');
    if (!emailInput || !passwordInput) return null;

    // Check if they're already in a detected form
    if (emailInput.closest('form') || passwordInput.closest('form')) return null;

    return {
      type: 'signup', // Assume signup if formless
      hasEmail: true,
      hasUsername: false,
      hasPasswordConfirm: false,
      fields: {
        email: emailInput,
        username: null,
        password: passwordInput,
        passwordConfirm: null,
        firstName: null,
        lastName: null,
      },
      formElement: null,
    };
  }

  // ─── Alopen Button Injection ────────────────────────────────

  function injectAlopenButton(formInfo) {
    const { fields, type } = formInfo;

    // Find the best target field to attach the button to
    const targetField = fields.email || fields.username || fields.password;
    if (!targetField) return;

    // Don't double-inject
    if (targetField.parentElement.querySelector('.alopen-btn')) return;

    // Create the Alopen button
    const btn = document.createElement('div');
    btn.className = 'alopen-btn';
    btn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
      </svg>
    `;
    btn.title = type === 'signup' ? 'Alopen: Generate credentials' : 'Alopen: Auto-fill login';

    // Style
    const rect = targetField.getBoundingClientRect();
    btn.style.cssText = `
      position: fixed;
      top: ${rect.top + window.scrollY + (rect.height / 2) - 15}px;
      left: ${rect.right + window.scrollX - 40}px;
      width: 30px;
      height: 30px;
      background: linear-gradient(135deg, #7c3aed, #ec4899);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 2147483647;
      color: white;
      box-shadow: 0 2px 8px rgba(124, 58, 237, 0.4);
      transition: transform 0.2s, box-shadow 0.2s;
    `;

    // Hover effects
    btn.addEventListener('mouseenter', () => {
      btn.style.transform = 'scale(1.1)';
      btn.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.6)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'scale(1)';
      btn.style.boxShadow = '0 2px 8px rgba(124, 58, 237, 0.4)';
    });

    // Click handler
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleAlopenClick(formInfo);
    });

    document.body.appendChild(btn);
    return btn;
  }

  // ─── Click Handler ──────────────────────────────────────────

  async function handleAlopenClick(formInfo) {
    const { type, fields } = formInfo;

    // Check auth
    const auth = await chrome.runtime.sendMessage({ type: 'CHECK_AUTH' });
    if (!auth.authenticated) {
      showNotification('Please log in to Alopen first', 'warning');
      chrome.runtime.sendMessage({ type: 'OPEN_POPUP' });
      return;
    }

    if (type === 'signup') {
      await handleSignupFill(formInfo);
    } else {
      await handleLoginFill(formInfo);
    }
  }

  async function handleSignupFill(formInfo) {
    const { fields } = formInfo;

    // Generate credentials
    const result = await chrome.runtime.sendMessage({ type: 'GENERATE_CREDENTIALS', data: { type: 'both' } });
    if (result.error) {
      showNotification('Error generating credentials', 'error');
      return;
    }

    const { username, password } = result.credentials;
    const siteName = getSiteName();
    const siteUrl = getSiteUrl();

    // Generate email alias
    const auth = await chrome.runtime.sendMessage({ type: 'CHECK_AUTH' });
    const aliasEmail = `${auth.user?.username || 'user'}.${siteName.toLowerCase()}@alopen.io`;

    // Fill fields
    if (fields.email) fillField(fields.email, aliasEmail);
    if (fields.username) fillField(fields.username, username);
    if (fields.password) fillField(fields.password, password);
    if (fields.passwordConfirm) fillField(fields.passwordConfirm, password);

    // Show confirmation
    showCredentialPanel({ email: aliasEmail, username, password, siteName });

    // Save credential to vault
    chrome.runtime.sendMessage({
      type: 'SAVE_CREDENTIAL',
      data: { siteName, siteUrl, username, password, email: aliasEmail },
    });

    // Update stats
    showNotification(`Credentials generated for ${siteName}! ✨`, 'success');
  }

  async function handleLoginFill(formInfo) {
    const siteUrl = getSiteUrl();
    const result = await chrome.runtime.sendMessage({
      type: 'GET_CREDENTIALS_FOR_SITE',
      data: { siteUrl },
    });

    if (!result.credentials || result.credentials.length === 0) {
      showNotification('No saved credentials for this site', 'info');
      return;
    }

    const cred = result.credentials[0];
    const { fields } = formInfo;

    if (fields.email && cred.email) fillField(fields.email, cred.email);
    if (fields.username) fillField(fields.username, cred.username);
    if (fields.password) fillField(fields.password, cred.password);

    showNotification(`Filled credentials for ${cred.siteName} 🔓`, 'success');
  }

  // ─── Field Filler ───────────────────────────────────────────

  function fillField(element, value) {
    if (!element) return;

    // Set value using native setter to trigger React/Vue/etc. change detection
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 'value'
    )?.set || Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype, 'value'
    )?.set;

    if (nativeInputValueSetter) {
      nativeInputValueSetter.call(element, value);
    } else {
      element.value = value;
    }

    // Trigger events
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));

    // Visual feedback
    element.style.transition = 'box-shadow 0.3s';
    element.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.3)';
    setTimeout(() => {
      element.style.boxShadow = '';
    }, 1500);
  }

  // ─── Credential Panel ───────────────────────────────────────

  function showCredentialPanel({ email, username, password, siteName }) {
    // Remove existing panel
    const existing = document.getElementById('alopen-panel');
    if (existing) existing.remove();

    const panel = document.createElement('div');
    panel.id = 'alopen-panel';
    panel.innerHTML = `
      <div class="alopen-panel-inner">
        <div class="alopen-panel-header">
          <div class="alopen-panel-logo">🔑</div>
          <div>
            <div class="alopen-panel-title">Alopen</div>
            <div class="alopen-panel-subtitle">Credentials for ${siteName}</div>
          </div>
          <button class="alopen-panel-close" id="alopen-close">×</button>
        </div>
        <div class="alopen-panel-body">
          <div class="alopen-field-row">
            <label>Email</label>
            <code>${email}</code>
          </div>
          <div class="alopen-field-row">
            <label>Username</label>
            <code>${username}</code>
          </div>
          <div class="alopen-field-row">
            <label>Password</label>
            <code class="alopen-password">${password}</code>
          </div>
        </div>
        <div class="alopen-panel-footer">
          ✨ Auto-generated & saved to vault
        </div>
      </div>
    `;

    document.body.appendChild(panel);

    // Close handler
    document.getElementById('alopen-close')?.addEventListener('click', () => {
      panel.remove();
    });

    // Auto-remove after 8 seconds
    setTimeout(() => panel.remove(), 8000);
  }

  // ─── Notification ───────────────────────────────────────────

  function showNotification(message, type = 'info') {
    const existing = document.getElementById('alopen-notification');
    if (existing) existing.remove();

    const colors = {
      success: { bg: '#10b981', icon: '✅' },
      warning: { bg: '#f59e0b', icon: '⚠️' },
      error: { bg: '#ef4444', icon: '❌' },
      info: { bg: '#7c3aed', icon: '💡' },
    };
    const { bg, icon } = colors[type] || colors.info;

    const notif = document.createElement('div');
    notif.id = 'alopen-notification';
    notif.innerHTML = `<span>${icon} ${message}</span>`;
    notif.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${bg};
      color: white;
      padding: 12px 20px;
      border-radius: 12px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      font-weight: 500;
      z-index: 2147483647;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: alopen-slide-in 0.3s ease-out;
      cursor: pointer;
    `;

    notif.addEventListener('click', () => notif.remove());
    document.body.appendChild(notif);

    setTimeout(() => {
      notif.style.animation = 'alopen-slide-out 0.3s ease-in forwards';
      setTimeout(() => notif.remove(), 300);
    }, 3000);
  }

  // ─── Helpers ────────────────────────────────────────────────

  function getSiteName() {
    try {
      const hostname = window.location.hostname.replace(/^www\./, '');
      const parts = hostname.split('.');
      return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    } catch {
      return 'Unknown';
    }
  }

  function getSiteUrl() {
    return `${window.location.protocol}//${window.location.hostname}`;
  }

  // ─── MutationObserver (detect dynamic forms) ────────────────

  function startObserving() {
    const observer = new MutationObserver((mutations) => {
      let shouldScan = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === 1) { // Element node
              if (node.tagName === 'FORM' || node.querySelector?.('form') || node.tagName === 'INPUT') {
                shouldScan = true;
                break;
              }
            }
          }
        }
        if (shouldScan) break;
      }

      if (shouldScan) {
        clearTimeout(window.__alopenScanTimer);
        window.__alopenScanTimer = setTimeout(scanAndInject, 500);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // ─── Main Scan ──────────────────────────────────────────────

  function scanAndInject() {
    // Remove old buttons
    document.querySelectorAll('.alopen-btn').forEach(btn => btn.remove());

    detectedForms = detectForms();

    detectedForms.forEach((form) => {
      injectAlopenButton(form);
    });

    // Notify background of detected forms
    if (detectedForms.length > 0) {
      chrome.runtime.sendMessage({
        type: 'FORMS_DETECTED',
        data: {
          count: detectedForms.length,
          types: detectedForms.map(f => f.type),
          url: window.location.href,
        },
      });

      // Update stats
      chrome.storage.local.get('stats', (result) => {
        const stats = result.stats || {};
        stats.formsDetected = (stats.formsDetected || 0) + detectedForms.length;
        chrome.storage.local.set({ stats });
      });
    }
  }

  // ─── Listen for Fill Commands from Background ───────────────

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'FILL_CREDENTIALS') {
      const forms = detectForms();
      if (forms.length > 0) {
        const form = forms[0];
        if (form.fields.username) fillField(form.fields.username, message.username);
        if (form.fields.email) fillField(form.fields.email, message.username); // Sometimes email is used as username
        if (form.fields.password) fillField(form.fields.password, message.password);
      }
      sendResponse({ filled: true });
    }
    return true;
  });

  // ─── Initialize ─────────────────────────────────────────────

  function init() {
    // Wait for page to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(scanAndInject, 1000);
        startObserving();
      });
    } else {
      setTimeout(scanAndInject, 1000);
      startObserving();
    }
  }

  init();
})();
