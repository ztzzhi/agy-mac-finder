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

## 安装方式

> 前置要求：macOS + Node.js `>= 20`（`dist/` 已预构建为零依赖单文件，无需 `npm install`）

### 方式一：让 Antigravity AI 一句话帮你装（推荐 · 免重启即用）

最省心、零门槛的方式——直接把下面这句话发给 Antigravity，AI 会自动克隆安装并调用 `RefreshMcpServers` 完成热加载，装完不用重启客户端：

```text
帮我把 https://github.com/ztzzhi/agy-mac-finder 克隆安装到 ~/.gemini/config/plugins/agy-mac-finder，并调用 RefreshMcpServers 刷新 MCP 配置，让插件无需重启即刻生效
```

<p align="center">
  <img src="assets/preview-install.png" alt="AGY Mac Finder 一句话免重启安装演示" width="100%" />
</p>

### 方式二：终端 `git clone` 或手动下载 ZIP

```bash
git clone --depth 1 https://github.com/ztzzhi/agy-mac-finder.git ~/.gemini/config/plugins/agy-mac-finder
```

或者点击右上角 **Code → Download ZIP** 解压后执行安装脚本（在 Antigravity 内置终端执行会自动触发 `RefreshMcpServers` 热刷新）：

```bash
chmod +x scripts/install.sh && ./scripts/install.sh
```

---

## 装完如何立刻生效？（不用重启、不用新开会话）

- **不用重启 Antigravity**：通过方式一（AI 一句话安装）或在 Antigravity 内置终端运行 `./scripts/install.sh` 会自动调用 `RefreshMcpServers` 拉起 MCP 服务；如果是在系统外部终端（Terminal / iTerm2）里安装的，只需在 Antigravity 的 **MCP Servers** 设置页点一下 **Refresh** 即可。
- **不用新开会话**：AI 在执行安装的那一轮里还看不到刚装好的工具，这是正常现象——**直接在当前对话里发下一条消息**（比如「给刚才生成的文档显示访达操作条」），工具和规则就会自动生效。

---

## 本地开发与构建

```bash
npm install
npm run build
./scripts/install.sh
```

## License

[MIT](./LICENSE)
