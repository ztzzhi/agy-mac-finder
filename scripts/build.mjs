import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

const root = process.cwd();
const outDir = path.join(root, 'dist');
await fs.mkdir(path.join(outDir, 'server'), { recursive: true });
await fs.mkdir(path.join(outDir, 'ui'), { recursive: true });

// 1. Bundle browser UI and inline into a single self-contained HTML file
const uiResult = await build({
  entryPoints: [path.join(root, 'src/app.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  write: false,
});

const jsCode = uiResult.outputFiles[0].text;
const template = await fs.readFile(path.join(root, 'src/template.html'), 'utf8');
const finalHtml = template.replace('/*__APP_BUNDLE__*/', () => jsCode);
await fs.writeFile(path.join(outDir, 'ui/app.html'), finalHtml, 'utf8');

// 2. Bundle MCP server as a single zero-dependency ESM file
await build({
  entryPoints: [path.join(root, 'src/server.mjs')],
  bundle: true,
  minify: false,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile: path.join(outDir, 'server/index.mjs'),
  banner: {
    js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
  },
});

console.log('✅ Built dist/ui/app.html and dist/server/index.mjs');
