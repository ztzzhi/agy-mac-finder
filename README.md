<p align="center">
  <img src="assets/logo.svg" width="84" height="84" alt="AGY Mac Finder Logo" />
</p>

<h1 align="center">AGY Mac Finder</h1>

<p align="center">
  <strong>macOS 专用 Google Antigravity 对话内联文件操作条</strong><br/>
  不占侧边栏、不跳转页面——AI 生成或更新文件后，直接在对话流中提供 <b>访达中打开</b> · <b>打开</b> · <b>复制</b> 操作
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/platform-macOS-007AFF?style=flat-square&logo=apple&logoColor=white" />
  <img alt="Antigravity Plugin" src="https://img.shields.io/badge/Antigravity-Inline%20MCP%20App-2563EB?style=flat-square" />
  <img alt="Zero Runtime Deps" src="https://img.shields.io/badge/runtime-Zero%20Dependencies-10B981?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-6B7280?style=flat-square" />
</p>

<p align="center">
  <img src="assets/preview-hero.png" alt="AGY Mac Finder 对话内联文件操作条演示" width="100%" />
</p>

---

## 为什么做这个插件？

在 **Google Antigravity** 对话中，AI 生成或更新 `.md` 报告、文档、导出文件后，默认只能点进内置预览，没法直接在对话里定位文件、用本地程序打开或把文件发给微信/飞书。

**AGY Mac Finder** 采用极简的 **Inline MCP App + 自动规则** 设计：
- **零侵入界面**：不占用左侧导航栏，不需要切换独立面板；
- **对话内直达**：AI 生成或更新产物文件时自动在回复中渲染一行紧凑的 macOS 操作条，点击即生效：

| 按钮 | 底层实现 | 实际效果 |
| :--- | :--- | :--- |
| **访达中打开** | `open -R <path>` | 唤起 macOS Finder 并高亮选中该文件 |
| **打开** | `open <path>` | 使用系统默认程序打开（如 Typora / Preview / VS Code） |
| **复制** | AppleScript `POSIX file` | 将**真实文件对象**写入剪贴板，直接在微信、飞书、访达、邮件里 `⌘V` 粘贴发送 |

### 自适应明暗主题 & 即时状态反馈

<p align="center">
  <img src="assets/preview-themes.png" alt="Light Mode 与 Dark Mode 主题对比" width="100%" />
</p>

---

## 安装方式（支持手动安装 & 让 AI 一键安装）

> 前置要求：macOS + Node.js `>= 20`（`dist/` 已预构建为零依赖单文件，无需 `npm install`）

### 方式一：让 Antigravity AI 一句话帮你装

直接把下面这句话发给 Antigravity：

```text
帮我把 https://github.com/ztzzhi/agy-mac-finder 克隆安装到 ~/.gemini/config/plugins/agy-mac-finder 并启用
```

### 方式二：终端一行命令安装

```bash
git clone --depth 1 https://github.com/ztzzhi/agy-mac-finder.git ~/.gemini/config/plugins/agy-mac-finder
```

或使用 Antigravity CLI：

```bash
agy plugin install https://github.com/ztzzhi/agy-mac-finder
```

### 方式三：手动下载 ZIP 安装

1. 点击右上角 **Code → Download ZIP** 并解压；
2. 执行：
   ```bash
   chmod +x scripts/install.sh && ./scripts/install.sh
   ```

---

## 本地开发与构建

```bash
npm install
npm run build
./scripts/install.sh
```

## License

[MIT](./LICENSE)
