#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# ALOPEN — Multi-Browser Build Script
# Outputs: dist/chrome/ and dist/firefox/
# Usage:  ./build.sh           (build both)
#         ./build.sh chrome    (Chrome only)
#         ./build.sh firefox   (Firefox only)
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SRC="$SCRIPT_DIR"
DIST="$SCRIPT_DIR/dist"

RED='\033[0;31m'
GREEN='\033[0;32m'
PURPLE='\033[0;35m'
NC='\033[0m'

log()  { echo -e "${PURPLE}[Alopen Build]${NC} $1"; }
ok()   { echo -e "${GREEN}[✓]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; }

# ─── Clean ────────────────────────────────────────────────────

clean() {
  rm -rf "$DIST"
  mkdir -p "$DIST"
  log "Cleaned dist/"
}

# ─── Copy shared files ────────────────────────────────────────

copy_shared() {
  local target="$1"
  cp -r "$SRC/icons"              "$target/icons"
  cp "$SRC/src/content/detector.js"  "$target/src/content/detector.js"
  cp "$SRC/src/content/autofill.js"  "$target/src/content/autofill.js"
  cp "$SRC/src/content/overlay.css"  "$target/src/content/overlay.css"
  cp "$SRC/src/popup/popup.html"     "$target/src/popup/popup.html"
  cp "$SRC/src/popup/popup.css"      "$target/src/popup/popup.css"
  cp "$SRC/src/options/options.html" "$target/src/options/options.html"
}

# ─── Build Chrome (Manifest V3) ───────────────────────────────

build_chrome() {
  log "Building Chrome (Manifest V3)..."
  local target="$DIST/chrome"
  mkdir -p "$target/src/"{background,content,popup,options,lib,components}

  # Manifest
  cp "$SRC/manifest.json" "$target/manifest.json"

  # Shared files
  copy_shared "$target"

  # Chrome uses modules natively in service workers
  cp "$SRC/src/lib/config.js"             "$target/src/lib/config.js"
  cp "$SRC/src/background/service-worker.js" "$target/src/background/service-worker.js"
  cp "$SRC/src/popup/popup.js"            "$target/src/popup/popup.js"

  ok "Chrome build → dist/chrome/"
}

# ─── Build Firefox (Manifest V2) ──────────────────────────────

build_firefox() {
  log "Building Firefox (Manifest V2)..."
  local target="$DIST/firefox"
  mkdir -p "$target/src/"{background,content,popup,options,lib,components}

  # Firefox manifest
  cp "$SRC/manifest.firefox.json" "$target/manifest.json"

  # Shared files
  copy_shared "$target"

  # Firefox MV2: no ES modules in background scripts
  # Inline the imports by concatenating lib/config.js into the files that need it
  _bundle_firefox_js "$target"

  ok "Firefox build → dist/firefox/"
}

# ─── Firefox JS Bundler (inlines ES module imports) ───────────

_bundle_firefox_js() {
  local target="$1"
  local lib_content
  lib_content=$(cat "$SRC/src/lib/config.js")

  # Remove export/import statements for Firefox compatibility
  # (Firefox MV2 background scripts can't use ES modules)
  local lib_inlined
  lib_inlined=$(echo "$lib_content" | sed \
    -e 's/^export //g' \
    -e 's/^import .* from .*//g')

  # --- service-worker.js ---
  local sw_content
  sw_content=$(cat "$SRC/src/background/service-worker.js")

  # Remove import statements and replace imported functions with inline versions
  sw_content=$(echo "$sw_content" | sed \
    -e 's/^import .* from .*//g')

  # Write bundled background script
  cat > "$target/src/background/service-worker.js" << FIREFOX_BUNDLE
// ═══════════════════════════════════════════════════════════════
// AUTO-GENERATED FIREFOX BUNDLE — DO NOT EDIT
// Built from: src/lib/config.js + src/background/service-worker.js
// ═══════════════════════════════════════════════════════════════

// --- lib/config.js (inlined) ---
$lib_inlined

// --- background/service-worker.js ---
$sw_content
FIREFOX_BUNDLE

  # --- popup.js ---
  local popup_content
  popup_content=$(cat "$SRC/src/popup/popup.js")

  # Replace import with inline passwordStrengthLocal
  local strength_fn
  strength_fn=$(grep -A 15 'function passwordStrengthLocal' "$SRC/src/lib/config.js" | sed 's/^export //')

  popup_content=$(echo "$popup_content" | sed 's/^import .* from .*//g')

  cat > "$target/src/popup/popup.js" << FIREFOX_POPUP
// ═══════════════════════════════════════════════════════════════
// AUTO-GENERATED FIREFOX BUNDLE — DO NOT EDIT
// ═══════════════════════════════════════════════════════════════

$strength_fn

$popup_content
FIREFOX_POPUP

  # --- options.html: inline the module script ---
  local options_content
  options_content=$(cat "$SRC/src/options/options.html")

  # Get settings-related functions from config.js
  local settings_fns
  settings_fns=$(echo "$lib_inlined" | sed -n '/^async function getSettings/,/^}/p; /^async function saveSettings/,/^}/p; /^async function clearAuth/,/^}/p')

  # Replace the module script tag with an inline non-module script
  local options_js
  options_js=$(grep -A 100 '<script type="module">' "$SRC/src/options/options.html" | sed '1d' | sed '/<\/script>/q' | head -n -1)

  options_content=$(echo "$options_content" | sed '/<script type="module">/,/<\/script>/c\<script>\
// AUTO-GENERATED FIREFOX BUNDLE\
'"$settings_fns"'\
'"$options_js"'\
  <\/script>')

  echo "$options_content" > "$target/src/options/options.html"

  log "Firefox JS bundled (imports inlined)"
}

# ─── Zip for distribution ─────────────────────────────────────

zip_builds() {
  if command -v zip &>/dev/null; then
    if [ -d "$DIST/chrome" ]; then
      (cd "$DIST/chrome" && zip -r "$DIST/alopen-chrome-v$(grep '"version"' manifest.json | head -1 | sed 's/.*: *"//;s/".*//').zip" . -q)
      ok "Chrome ZIP → dist/alopen-chrome-*.zip"
    fi
    if [ -d "$DIST/firefox" ]; then
      (cd "$DIST/firefox" && zip -r "$DIST/alopen-firefox-v$(grep '"version"' manifest.json | head -1 | sed 's/.*: *"//;s/".*//').zip" . -q)
      ok "Firefox ZIP → dist/alopen-firefox-*.zip"
    fi
  fi
}

# ─── Main ─────────────────────────────────────────────────────

TARGET="${1:-both}"

clean

case "$TARGET" in
  chrome)
    build_chrome
    ;;
  firefox)
    build_firefox
    ;;
  both)
    build_chrome
    build_firefox
    ;;
  *)
    err "Unknown target: $TARGET (use: chrome, firefox, or both)"
    exit 1
    ;;
esac

zip_builds

echo ""
log "Build complete! 🚀"
echo ""
[ -d "$DIST/chrome" ]  && echo "  Chrome:  dist/chrome/"
[ -d "$DIST/firefox" ] && echo "  Firefox: dist/firefox/"
echo ""
