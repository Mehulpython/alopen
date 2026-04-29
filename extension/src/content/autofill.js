// ═══════════════════════════════════════════════════════════════
// ALOPEN — Auto-Fill Logic (Content Script)
// Handles programmatic form filling with framework compatibility
// ═══════════════════════════════════════════════════════════════

(function () {
  if (window.__alopenAutofillLoaded) return;
  window.__alopenAutofillLoaded = true;

  // ─── Framework-Compatible Fill ──────────────────────────────

  /**
   * Fills an input field in a way that works with React, Vue, Angular, etc.
   * Uses native property setters + event dispatch to trigger framework change detection.
   */
  function smartFill(element, value) {
    if (!element || !value) return false;

    // Focus the element first
    element.focus();

    // Try React's internal setter
    const descriptor = Object.getOwnPropertyDescriptor(element, 'value') ||
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

    if (descriptor?.set) {
      descriptor.set.call(element, value);
    } else {
      element.value = value;
    }

    // Dispatch all relevant events to trigger framework listeners
    const events = [
      new KeyboardEvent('keydown', { bubbles: true }),
      new KeyboardEvent('keypress', { bubbles: true }),
      new InputEvent('input', { bubbles: true, data: value, inputType: 'insertText' }),
      new KeyboardEvent('keyup', { bubbles: true }),
      new Event('change', { bubbles: true }),
      new Event('blur', { bubbles: true }),
    ];

    events.forEach(event => element.dispatchEvent(event));

    return true;
  }

  // ─── Form Detection for Auto-Fill ───────────────────────────

  function findLoginForm() {
    // Strategy 1: Look for password fields
    const passwordFields = document.querySelectorAll('input[type="password"]');
    if (passwordFields.length === 0) return null;

    const passwordField = passwordFields[0];
    const form = passwordField.closest('form');

    // Find username/email field
    let usernameField = null;

    if (form) {
      // Look within the form
      const inputs = form.querySelectorAll('input');
      for (const input of inputs) {
        if (input.type === 'email' || input.type === 'text') {
          const attrs = `${input.name} ${input.id} ${input.placeholder} ${input.autocomplete}`.toLowerCase();
          if (attrs.includes('email') || attrs.includes('user') || attrs.includes('login')) {
            usernameField = input;
            break;
          }
        }
      }

      // Fallback: first text/email input before the password
      if (!usernameField) {
        for (const input of inputs) {
          if ((input.type === 'email' || input.type === 'text') && input !== passwordField) {
            usernameField = input;
            break;
          }
        }
      }
    } else {
      // No form — look for nearby inputs
      const allInputs = document.querySelectorAll('input[type="email"], input[type="text"]');
      for (const input of allInputs) {
        usernameField = input;
        break;
      }
    }

    return {
      usernameField,
      passwordField,
      form,
    };
  }

  // ─── Auto-fill Login on Page Load ──────────────────────────

  async function tryAutoFill() {
    // Check if auto-fill is enabled
    const result = await chrome.storage.local.get('settings');
    const settings = result.settings || {};
    if (!settings.autoFill) return;

    const loginForm = findLoginForm();
    if (!loginForm) return;

    // Ask background for credentials
    const response = await chrome.runtime.sendMessage({
      type: 'AUTO_FILL',
      data: { siteUrl: `${window.location.protocol}//${window.location.hostname}` },
    });

    if (response?.filled && loginForm) {
      // Credentials were sent to content script via FILL_CREDENTIALS message
      // The detector.js handles the actual filling
    }
  }

  // ─── Initialize ─────────────────────────────────────────────

  // Try auto-fill after a short delay to let the page settle
  setTimeout(tryAutoFill, 1500);
})();
