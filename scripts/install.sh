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

echo "✅ 已安装到 ${TARGET_DIR}"

LS_ADDR="${ANTIGRAVITY_LS_ADDRESS:-localhost:5387}"
if [[ -n "${ANTIGRAVITY_CSRF_TOKEN:-}" ]]; then
  if curl -sf -X POST \
    -H "Content-Type: application/json" \
    -H "x-codeium-csrf-token: ${ANTIGRAVITY_CSRF_TOKEN}" \
    -d '{}' \
    "http://${LS_ADDR}/exa.language_server_pb.LanguageServerService/RefreshMcpServers" >/dev/null 2>&1; then
    echo "🔄 已自动刷新 Antigravity MCP 服务（无需重启，也无需新开会话）"
    echo "👉 直接在当前对话发送下一条消息即可体验，例如：「给刚才生成的文档显示访达操作条」"
    exit 0
  fi
fi

echo "💡 无需重启 Antigravity，也无需新开会话："
echo "   1. 在 Antigravity 的「MCP Servers」设置页点击一次「Refresh」"
echo "   2. 回到当前对话发送下一条消息即可生效（例如：「给刚才生成的文档显示访达操作条」）"
