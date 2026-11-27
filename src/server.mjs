import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_URI = 'ui://agy-mac-finder/bar.html';
const APP_HTML_PATH =
  process.env.AGY_MAC_FINDER_APP_HTML || path.resolve(__dirname, '../ui/app.html');

function expandHome(p) {
  if (!p) return '';
  const trimmed = p.trim();
  if (trimmed === '~') return os.homedir();
  if (trimmed.startsWith('~/')) return path.join(os.homedir(), trimmed.slice(2));
  if (trimmed.startsWith('file://')) {
    try {
      return decodeURIComponent(new URL(trimmed).pathname);
    } catch {
      return path.resolve(trimmed);
    }
  }
  return path.resolve(trimmed);
}

async function ensureExists(targetPath) {
  const resolved = expandHome(targetPath);
  if (!resolved) throw new Error('文件路径为空');
  const stat = await fs.stat(resolved);
  return { resolved, stat };
}

async function inspectFiles(filePaths) {
  const seen = new Set();
  const items = [];

  for (const raw of filePaths) {
    const resolved = expandHome(raw);
    if (!resolved || seen.has(resolved)) continue;
    seen.add(resolved);

    try {
      const stat = await fs.stat(resolved);
      const isDir = stat.isDirectory();
      const parentName = path.basename(path.dirname(resolved));
      items.push({
        name: path.basename(resolved) || resolved,
        path: resolved,
        parentName,
        size: isDir ? 0 : stat.size,
        isDir,
        ext: isDir ? '' : path.extname(resolved).toLowerCase(),
        exists: true,
      });
    } catch {
      items.push({
        name: path.basename(resolved) || raw,
        path: resolved,
        parentName: '',
        size: 0,
        isDir: false,
        ext: path.extname(resolved).toLowerCase(),
        exists: false,
      });
    }
  }

  return items;
}

async function revealInFinder(targetPath) {
  const { resolved } = await ensureExists(targetPath);
  if (process.platform !== 'darwin') {
    throw new Error('AGY Mac Finder 仅支持 macOS');
  }
  await execFileAsync('open', ['-R', resolved]);
  return resolved;
}

async function openDirectly(targetPath) {
  const { resolved } = await ensureExists(targetPath);
  if (process.platform !== 'darwin') {
    throw new Error('AGY Mac Finder 仅支持 macOS');
  }
  await execFileAsync('open', [resolved]);
  return resolved;
}

async function copyFileToClipboard(targetPath) {
  const { resolved } = await ensureExists(targetPath);
  if (process.platform !== 'darwin') {
    throw new Error('AGY Mac Finder 仅支持 macOS');
  }
  const script =
    'on run argv\nset the clipboard to (POSIX file (item 1 of argv))\nend run';
  await execFileAsync('osascript', ['-e', script, resolved]);
  return resolved;
}

const server = new McpServer(
  {
    name: 'agy-mac-finder',
    version: '1.1.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

server.registerResource(
  'agy-mac-finder-bar',
  APP_URI,
  {
    title: 'AGY Mac Finder Action Bar',
    description:
      'Inline macOS file action bar for Reveal in Finder, Open directly, and Copy File.',
    mimeType: 'text/html;profile=mcp-app',
    _meta: {
      ui: {
        prefersBorder: false,
      },
    },
  },
  async () => {
    const html = await fs.readFile(APP_HTML_PATH, 'utf8');
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: 'text/html;profile=mcp-app',
          text: html,
        },
      ],
    };
  }
);

// Inline-only UI: renders right inside the conversation stream without adding a sidebar entry
const INLINE_META = {
  ui: { resourceUri: APP_URI },
};

const APP_ONLY_META = {
  ui: { visibility: ['app'] },
};

server.registerTool(
  'show_file_actions',
  {
    title: 'Show File Actions',
    description:
      'Render a compact inline macOS action bar in chat for one or more local files with one-click Reveal in Finder, Open directly, and Copy file buttons.',
    inputSchema: {
      files: z
        .array(z.string())
        .min(1)
        .max(20)
        .describe('Absolute paths (or file:// URIs) of the files/folders to operate on'),
    },
    _meta: INLINE_META,
  },
  async ({ files }) => {
    const items = await inspectFiles(files);
    const names = items.map((i) => i.name).join(', ');
    return {
      content: [
        {
          type: 'text',
          text: `已为 ${names} 展示快捷操作条（在访达中打开 / 直接打开 / 直接复制）。`,
        },
      ],
      structuredContent: { items },
    };
  }
);

server.registerTool(
  'app_reveal_in_finder',
  {
    title: 'Reveal in Finder',
    description: 'Reveal and select a file or folder in macOS Finder.',
    inputSchema: {
      filePath: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ filePath }) => {
    const resolved = await revealInFinder(filePath);
    return {
      content: [{ type: 'text', text: `已在访达中打开：${path.basename(resolved)}` }],
      structuredContent: { ok: true, path: resolved },
    };
  }
);

server.registerTool(
  'app_open_file',
  {
    title: 'Open File Directly',
    description: 'Open a file or folder with the default macOS application.',
    inputSchema: {
      filePath: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ filePath }) => {
    const resolved = await openDirectly(filePath);
    return {
      content: [{ type: 'text', text: `已直接打开：${path.basename(resolved)}` }],
      structuredContent: { ok: true, path: resolved },
    };
  }
);

server.registerTool(
  'app_copy_file',
  {
    title: 'Copy File to Clipboard',
    description:
      'Copy the actual file object to the macOS clipboard so it can be pasted directly into Finder, WeChat, Feishu, or Mail.',
    inputSchema: {
      filePath: z.string(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ filePath }) => {
    const resolved = await copyFileToClipboard(filePath);
    return {
      content: [{ type: 'text', text: `已复制文件（可直接 ⌘V 粘贴）` }],
      structuredContent: { ok: true, path: resolved, name: path.basename(resolved) },
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
