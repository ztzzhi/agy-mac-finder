#!/usr/bin/env bash
set -euo pipefail

PLUGIN_NAME="agy-mac-finder"
TARGET_DIR="${HOME}/.gemini/config/plugins/${PLUGIN_NAME}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "❌ ${PLUGIN_NAME} is designed for macOS only."
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js (>= 20) is required. Please install Node.js first."
  exit 1
fi

mkdir -p "${TARGET_DIR}"

if [[ -f "${REPO_ROOT}/plugin.json" && -f "${REPO_ROOT}/dist/server/index.mjs" ]]; then
  echo "📦 Installing ${PLUGIN_NAME} from local directory..."
  rsync -a --delete \
    --exclude '.git' \
    --exclude 'node_modules' \
    --exclude '.DS_Store' \
    "${REPO_ROOT}/" "${TARGET_DIR}/"
else
  REPO_URL="${AGY_MAC_FINDER_REPO:-https://github.com/ztzzhi/agy-mac-finder.git}"
  echo "📦 Cloning ${PLUGIN_NAME} from ${REPO_URL}..."
  rm -rf "${TARGET_DIR}"
  git clone --depth 1 "${REPO_URL}" "${TARGET_DIR}"
fi

echo "✅ Installed to ${TARGET_DIR}"
echo "👉 Open Antigravity, click '+' in the side pane (or left sidebar), and select 'AGY Mac Finder'."
