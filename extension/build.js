#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════
// ALOPEN — Multi-Browser Build Script
// Outputs: dist/chrome/ and dist/firefox/
// Usage:  node build.js           (build both)
//         node build.js chrome    (Chrome only)
//         node build.js firefox   (Firefox only)
// ═══════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const SRC = __dirname;
const DIST = path.join(__dirname, 'dist');

function log(msg) { console.log(`\x1b[35m[Alopen Build]\x1b[0m ${msg}`); }
function ok(msg)  { console.log(`\x1b[32m[✓]\x1b[0m ${msg}`); }

// ─── Clean ────────────────────────────────────────────────────

function clean() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  log('Cleaned dist/');
}

// ─── Ensure dirs ──────────────────────────────────────────────

function ensureDirs(target) {
  ['src/background', 'src/content', 'src/popup', 'src/options', 'src/lib', 'src/components', 'icons'].forEach(dir => {
    fs.mkdirSync(path.join(target, dir), { recursive: true });
  });
}

// ─── Copy helpers ─────────────────────────────────────────────

function copyFile(src, dest) {
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
  fs.cpSync(src, dest, { recursive: true });
}

// ─── Copy shared files ────────────────────────────────────────

function copyShared(target) {
  copyDir(path.join(SRC, 'icons'), path.join(target, 'icons'));
  copyFile(path.join(SRC, 'src/content/detector.js'), path.join(target, 'src/content/detector.js'));
  copyFile(path.join(SRC, 'src/content/autofill.js'), path.join(target, 'src/content/autofill.js'));
  copyFile(path.join(SRC, 'src/content/overlay.css'), path.join(target, 'src/content/overlay.css'));
  copyFile(path.join(SRC, 'src/popup/popup.html'), path.join(target, 'src/popup/popup.html'));
  copyFile(path.join(SRC, 'src/popup/popup.css'), path.join(target, 'src/popup/popup.css'));
  copyFile(path.join(SRC, 'src/options/options.html'), path.join(target, 'src/options/options.html'));
}

// ─── Strip ES module syntax ───────────────────────────────────

function stripModules(code) {
  return code
    .replace(/^export\s+/gm, '')           // Remove 'export' keyword
    .replace(/^import\s+.*$/gm, '');       // Remove import lines
}

// ─── Build Chrome (Manifest V3) ───────────────────────────────

function buildChrome() {
  log('Building Chrome (Manifest V3)...');
  const target = path.join(DIST, 'chrome');
  ensureDirs(target);

  copyFile(path.join(SRC, 'manifest.json'), path.join(target, 'manifest.json'));
  copyShared(target);

  // Chrome supports ES modules in service workers
  copyFile(path.join(SRC, 'src/lib/config.js'), path.join(target, 'src/lib/config.js'));
  copyFile(path.join(SRC, 'src/background/service-worker.js'), path.join(target, 'src/background/service-worker.js'));
  copyFile(path.join(SRC, 'src/popup/popup.js'), path.join(target, 'src/popup/popup.js'));

  ok('Chrome build → dist/chrome/');
}

// ─── Build Firefox (Manifest V2) ──────────────────────────────

function buildFirefox() {
  log('Building Firefox (Manifest V2)...');
  const target = path.join(DIST, 'firefox');
  ensureDirs(target);

  copyFile(path.join(SRC, 'manifest.firefox.json'), path.join(target, 'manifest.json'));
  copyShared(target);

  // Read source files
  const libCode = fs.readFileSync(path.join(SRC, 'src/lib/config.js'), 'utf8');
  const swCode = fs.readFileSync(path.join(SRC, 'src/background/service-worker.js'), 'utf8');
  const popupCode = fs.readFileSync(path.join(SRC, 'src/popup/popup.js'), 'utf8');
  const optionsCode = fs.readFileSync(path.join(SRC, 'src/options/options.html'), 'utf8');

  // Bundle background: lib + service-worker (no ES modules)
  const bundledSW = `// ═══════════════════════════════════════════════════════════════
// AUTO-GENERATED FIREFOX BUNDLE — DO NOT EDIT
// Built from: lib/config.js + background/service-worker.js
// ═══════════════════════════════════════════════════════════════

// --- lib/config.js ---
${stripModules(libCode)}

// --- background/service-worker.js ---
${stripModules(swCode)}
`;
  fs.writeFileSync(path.join(target, 'src/background/service-worker.js'), bundledSW);

  // Bundle popup: inline passwordStrengthLocal
  const strengthFn = libCode.match(/function passwordStrengthLocal[\s\S]*?\n\}/)?.[0] || '';
  const bundledPopup = `// AUTO-GENERATED FIREFOX BUNDLE
${strengthFn}

${stripModules(popupCode)}
`;
  fs.writeFileSync(path.join(target, 'src/popup/popup.js'), bundledPopup);

  // Bundle options: replace module script with inline
  const libInlined = stripModules(libCode);
  const optionsJsMatch = optionsCode.match(/<script type="module">([\s\S]*?)<\/script>/);
  const optionsJs = optionsJsMatch ? optionsJsMatch[1].trim() : '';

  // Extract only the functions needed by options
  const getSettingsFn = libInlined.match(/async function getSettings[\s\S]*?\n\}/)?.[0] || '';
  const saveSettingsFn = libInlined.match(/async function saveSettings[\s\S]*?\n\}/)?.[0] || '';
  const clearAuthFn = libInlined.match(/async function clearAuth[\s\S]*?\n\}/)?.[0] || '';
  const getStoredFn = libInlined.match(/async function getStored[\s\S]*?\n\}/)?.[0] || '';
  const setStoredFn = libInlined.match(/async function setStored[\s\S]*?\n\}/)?.[0] || '';
  const removeStoredFn = libInlined.match(/async function removeStored[\s\S]*?\n\}/)?.[0] || '';

  const bundledOptions = optionsCode.replace(
    /<script type="module">[\s\S]*?<\/script>/,
    `<script>
// AUTO-GENERATED FIREFOX BUNDLE
${getStoredFn}
${setStoredFn}
${removeStoredFn}
${getSettingsFn}
${saveSettingsFn}
${clearAuthFn}
${optionsJs}
</script>`
  );
  fs.writeFileSync(path.join(target, 'src/options/options.html'), bundledOptions);

  ok('Firefox build → dist/firefox/');
}

// ─── Zip ──────────────────────────────────────────────────────

function getVersion() {
  const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
  return manifest.version;
}

function zipBuild(browserDir, name) {
  const version = getVersion();
  const zipPath = path.join(DIST, `${name}-v${version}.zip`);
  const { execSync } = require('child_process');
  try {
    execSync(`cd "${path.join(DIST, browserDir)}" && zip -r "${zipPath}" . -q`, { stdio: 'pipe' });
    ok(`${name} ZIP → dist/${name}-v${version}.zip`);
  } catch {
    log(`(zip not available, skipping ZIP for ${name})`);
  }
}

// ─── File counts ──────────────────────────────────────────────

function countFiles(dir) {
  let count = 0;
  function walk(d) {
    const entries = fs.readdirSync(d, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else count++;
    }
  }
  walk(dir);
  return count;
}

// ─── Main ─────────────────────────────────────────────────────

const target = process.argv[2] || 'both';

clean();

if (target === 'chrome' || target === 'both') buildChrome();
if (target === 'firefox' || target === 'both') buildFirefox();

// Zip
if (process.platform !== 'win32' || process.env.WSL_DISTRO_NAME) {
  if (target === 'chrome' || target === 'both') zipBuild('chrome', 'alopen-chrome');
  if (target === 'firefox' || target === 'both') zipBuild('firefox', 'alopen-firefox');
}

console.log('');
log('Build complete! 🚀');
console.log('');
if (fs.existsSync(path.join(DIST, 'chrome'))) {
  const files = countFiles(path.join(DIST, 'chrome'));
  console.log(`  Chrome:  dist/chrome/  (${files} files)`);
}
if (fs.existsSync(path.join(DIST, 'firefox'))) {
  const files = countFiles(path.join(DIST, 'firefox'));
  console.log(`  Firefox: dist/firefox/ (${files} files)`);
}
console.log('');
