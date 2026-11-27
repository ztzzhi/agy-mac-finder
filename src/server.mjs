import fs from 'node:fs/promises';
import fsSync from 'node:fs';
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
const APP_URI = 'ui://agy-mac-finder/app.html';
const APP_HTML_PATH =
  process.env.AGY_MAC_FINDER_APP_HTML || path.resolve(__dirname, '../ui/app.html');
const BRAIN_DIR = path.join(os.homedir(), '.gemini', 'antigravity', 'brain');

const SKIP_ARTIFACT_PATTERNS = [
  /\.metadata\.json$/i,
  /\.resolved(\.\d+)?$/i,
  /^\./,
];

const SKIP_DIR_NAMES = new Set([
  '.system_generated',
  'browser_sandbox',
  'node_modules',
  '.git',
  '.DS_Store',
]);

function expandHome(p) {
  if (!p) return os.homedir();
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
  const stat = await fs.stat(resolved);
  return { resolved, stat };
}

async function listRecentArtifacts(query = '', limit = 80) {
  const results = [];
  if (!fsSync.existsSync(BRAIN_DIR)) return results;

  let convDirs = [];
  try {
    convDirs = await fs.readdir(BRAIN_DIR, { withFileTypes: true });
  } catch {
    return results;
  }

  const q = query.trim().toLowerCase();

  async function scanDir(dirPath, convId, depth) {
    if (depth > 3) return;
    let entries;
    try {
      entries = await fs.readdir(dirPath, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (SKIP_DIR_NAMES.has(entry.name)) continue;
      if (SKIP_ARTIFACT_PATTERNS.some((re) => re.test(entry.name))) continue;

      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        await scanDir(fullPath, convId, depth + 1);
      } else if (entry.isFile()) {
        if (q && !entry.name.toLowerCase().includes(q) && !fullPath.toLowerCase().includes(q)) {
          continue;
        }
        try {
          const stat = await fs.stat(fullPath);
          const relFromConv = path.relative(path.join(BRAIN_DIR, convId), fullPath);
          results.push({
            name: entry.name,
            path: fullPath,
            relPath: relFromConv,
            convId,
            size: stat.size,
            mtimeMs: stat.mtimeMs,
            isDir: false,
            ext: path.extname(entry.name).toLowerCase(),
          });
        } catch {
          // ignore unreadable file
        }
      }
    }
  }

  await Promise.all(
    convDirs
      .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
      .map((d) => scanDir(path.join(BRAIN_DIR, d.name), d.name, 0))
  );

  results.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return results.slice(0, limit);
}

async function listDirectory(dirPath = '', query = '', showHidden = false) {
  const target = expandHome(dirPath || process.cwd() || os.homedir());
  let resolvedDir = target;
  try {
    const stat = await fs.stat(target);
    if (!stat.isDirectory()) {
      resolvedDir = path.dirname(target);
    }
  } catch {
    resolvedDir = os.homedir();
  }

  const entries = await fs.readdir(resolvedDir, { withFileTypes: true });
  const q = query.trim().toLowerCase();
  const items = [];

  for (const entry of entries) {
    if (!showHidden && entry.name.startsWith('.')) continue;
    if (entry.name === '.DS_Store') continue;
    if (q && !entry.name.toLowerCase().includes(q)) continue;

    const fullPath = path.join(resolvedDir, entry.name);
    let size = 0;
    let mtimeMs = 0;
    try {
      const s = await fs.stat(fullPath);
      size = s.size;
      mtimeMs = s.mtimeMs;
    } catch {
      // ignore broken symlink
    }
    items.push({
      name: entry.name,
      path: fullPath,
      size,
      mtimeMs,
      isDir: entry.isDirectory(),
      ext: entry.isDirectory() ? '' : path.extname(entry.name).toLowerCase(),
    });
  }

  items.sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });

  const parts = resolvedDir.split(path.sep).filter(Boolean);
  const breadcrumbs = [{ label: '/', path: '/' }];
  let acc = '';
  for (const part of parts) {
    acc += `/${part}`;
    breadcrumbs.push({ label: part, path: acc });
  }

  return {
    currentDir: resolvedDir,
    parentDir: path.dirname(resolvedDir) !== resolvedDir ? path.dirname(resolvedDir) : null,
    breadcrumbs,
    items: items.slice(0, 300),
  };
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
    version: '1.0.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

server.registerResource(
  'agy-mac-finder-app',
  APP_URI,
  {
    title: 'AGY Mac Finder',
    description:
      'macOS-native file and Antigravity artifact panel with Reveal in Finder, Open directly, and Copy file.',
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

const PANE_META = {
  ui: { resourceUri: APP_URI },
  'com.google.antigravity/ui': {
    entrypoints: [
      { type: 'aux_pane', title: 'AGY Mac Finder' },
      { type: 'global', title: 'AGY Mac Finder' },
    ],
  },
};

const APP_ONLY_META = {
  ui: { visibility: ['app'] },
};

server.registerTool(
  'open_mac_finder',
  {
    title: 'AGY Mac Finder',
    description:
      'Open AGY Mac Finder side panel to browse recent Antigravity artifacts and local files with Reveal in Finder, Open directly, and Copy file to clipboard.',
    inputSchema: {
      path: z.string().optional().describe('Optional file or directory path to focus'),
      tab: z.enum(['artifacts', 'files']).optional().describe('Initial tab: artifacts or files'),
    },
    _meta: PANE_META,
  },
  async ({ path: initialPath, tab } = {}) => {
    const [artifacts, dirListing] = await Promise.all([
      listRecentArtifacts('', 80),
      listDirectory(initialPath || process.cwd() || os.homedir()),
    ]);
    const home = os.homedir();
    const shortcuts = [
      { label: '当前工作区', path: process.cwd() || home },
      { label: 'Brain 产物', path: BRAIN_DIR },
      { label: '桌面', path: path.join(home, 'Desktop') },
      { label: '下载', path: path.join(home, 'Downloads') },
      { label: '主目录', path: home },
    ];

    const payload = {
      initialTab: tab || (initialPath ? 'files' : 'artifacts'),
      focusPath: initialPath ? expandHome(initialPath) : '',
      artifacts,
      directory: dirListing,
      shortcuts,
    };

    return {
      content: [
        {
          type: 'text',
          text: `AGY Mac Finder 已打开（共发现 ${artifacts.length} 个近期产物文件）。`,
        },
      ],
      structuredContent: payload,
    };
  }
);

server.registerTool(
  'app_list_artifacts',
  {
    title: 'List Recent Artifacts',
    description: 'List recent artifact files under ~/.gemini/antigravity/brain.',
    inputSchema: {
      query: z.string().optional(),
      limit: z.number().int().min(1).max(200).optional(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ query = '', limit = 80 } = {}) => {
    const artifacts = await listRecentArtifacts(query, limit);
    return {
      content: [{ type: 'text', text: `${artifacts.length} artifacts` }],
      structuredContent: { artifacts },
    };
  }
);

server.registerTool(
  'app_list_directory',
  {
    title: 'List Directory',
    description: 'List files and folders in a local directory.',
    inputSchema: {
      dirPath: z.string().optional(),
      query: z.string().optional(),
      showHidden: z.boolean().optional(),
    },
    _meta: APP_ONLY_META,
  },
  async ({ dirPath = '', query = '', showHidden = false } = {}) => {
    const directory = await listDirectory(dirPath, query, showHidden);
    return {
      content: [{ type: 'text', text: `${directory.items.length} items in ${directory.currentDir}` }],
      structuredContent: { directory },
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
      content: [{ type: 'text', text: `已在访达中定位：${path.basename(resolved)}` }],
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
      content: [{ type: 'text', text: `已复制文件：${path.basename(resolved)}（可直接 ⌘V 粘贴）` }],
      structuredContent: { ok: true, path: resolved, name: path.basename(resolved) },
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
