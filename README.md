<p align="center">
  <img src="assets/logo.svg" width="88" height="88" alt="AGY Mac Finder Logo" />
</p>

<h1 align="center">AGY Mac Finder</h1>

<p align="center">
  <strong>macOS 专用 Google Antigravity 访达直连插件</strong><br/>
  在 Antigravity 侧边栏直接浏览 AI 产物（Artifacts）与本地目录，一键 <b>在访达中打开</b> · <b>直接打开</b> · <b>直接复制文件</b>
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/platform-macOS-007AFF?style=flat-square&logo=apple&logoColor=white" />
  <img alt="Antigravity Plugin" src="https://img.shields.io/badge/Antigravity-MCP%20App%20Plugin-2563EB?style=flat-square" />
  <img alt="Zero Runtime Deps" src="https://img.shields.io/badge/runtime-Zero%20Dependencies-10B981?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-6B7280?style=flat-square" />
</p>

---

## 为什么做这个插件？

在 **Google Antigravity** 对话中，AI 生成的 `.md` 报告、图片等产物文件默认存放在 `~/.gemini/antigravity/brain/<session-id>/` 下。点击蓝字链接只能进内置预览，想把文件发给微信/飞书同事、用 Typora/Preview 打开或在访达里定位非常麻烦。

**AGY Mac Finder** 就是一个轻量、零依赖的 macOS 原生桥接插件，直接嵌入 Antigravity 侧边栏（`aux_pane`）和左侧导航栏（`global`），专注做好 3 个高频动作：

| 功能 | 底层实现 | 实际效果 |
| :--- | :--- | :--- |
| **在访达中打开** | `open -R <path>` | 直接唤起 macOS Finder 并高亮选中该文件 |
| **直接打开** | `open <path>` | 用系统默认程序打开（如 Typora / Preview / VS Code） |
| **直接复制** | AppleScript `POSIX file` | 将**真实文件对象**写入剪贴板，直接在微信、飞书、访达、邮件中 `⌘V` 粘贴发送 |

### 特性亮点
- **最近产物自动聚合**：自动扫描 `~/.gemini/antigravity/brain/`，按修改时间倒序展示最近生成的 `.md` / 图片 / 报告，过滤内部元数据噪音。
- **本地目录与面包屑导航**：内置常用快捷入口（当前工作区 / Brain 产物 / 桌面 / 下载 / 主目录），支持关键词筛选与路径粘贴直达。
- **开箱即用，零 `npm install`**：`dist/` 已预打包为单文件 ESM 服务与单文件 HTML，下载即用，仅需系统自带 Node.js (`>= 20`)。
- **自适应明暗主题**：自动同步 Antigravity 宿主亮色/暗色主题与 CSS 变量。

---

## 安装方式（支持手动安装 & 让 AI 一键安装）

> 前置要求：macOS + Node.js `>= 20`

### 方式一：让 Antigravity AI 一句话帮你装（最省事）

直接把下面这句话发给 Antigravity：

```text
帮我把 https://github.com/ztzzhi/agy-mac-finder 克隆安装到 ~/.gemini/config/plugins/agy-mac-finder 并启用
```

### 方式二：终端一行命令安装

```bash
git clone --depth 1 https://github.com/ztzzhi/agy-mac-finder.git ~/.gemini/config/plugins/agy-mac-finder
```

或者通过 Antigravity CLI（如已安装 `agy`）：

```bash
agy plugin install https://github.com/ztzzhi/agy-mac-finder
```

### 方式三：手动下载 ZIP 安装

1. 点击本仓库右上角 **Code → Download ZIP** 并解压；
2. 进入解压后的目录执行：
   ```bash
   chmod +x scripts/install.sh && ./scripts/install.sh
   ```
   （或直接把整个文件夹放到 `~/.gemini/config/plugins/agy-mac-finder`）

---

## 使用方法

安装后无需重启（如未立即出现可刷新 MCP Servers）：

1. 在 Antigravity 右侧边栏点击 **`+`**，选择 **AGY Mac Finder**（或从左侧导航栏打开）；
2. 也可以直接在对话里说：`打开 AGY Mac Finder`；
3. 在列表中找到目标文件（或粘贴任意路径到顶部输入框），点击 **访达** / **打开** / **复制** 即可。

---

## 本地开发与构建

如果你想修改 UI 或新增功能：

```bash
npm install
npm run build
./scripts/install.sh
```

`npm run build` 会使用 `esbuild` 将 `src/app.js` + `src/template.html` 内联打包为单文件 `dist/ui/app.html`，并将 `src/server.mjs` 打包为零依赖单文件 `dist/server/index.mjs`。

---

## 目录结构

```text
agy-mac-finder/
├── plugin.json                # Antigravity 插件清单
├── mcp_config.json            # MCP Server 配置
├── assets/logo.svg            # 插件图标
├── skills/agy-mac-finder/     # 教 AI 何时自动唤起插件的 Skill
├── src/
│   ├── server.mjs             # MCP Server 源码
│   ├── app.js                 # MCP App 前端逻辑
│   └── template.html          # macOS 风格界面模板
├── dist/                      # 预构建产物（克隆即用，无需 npm install）
│   ├── server/index.mjs
│   └── ui/app.html
└── scripts/
    ├── build.mjs              # 打包脚本
    └── install.sh             # macOS 一键安装脚本
```

## License

[MIT](./LICENSE)
