import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'AGY Mac Finder', version: '1.1.0' }, {});

const ICONS = {
  finder:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.3 1.5h4.7A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7z"/></svg>',
  open:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5H3.8A1.3 1.3 0 0 0 2.5 4.8v7.4a1.3 1.3 0 0 0 1.3 1.3h7.4a1.3 1.3 0 0 0 1.3-1.3V9.5"/><path d="M9.5 2.5h4v4"/><path d="M13.5 2.5 7.5 8.5"/></svg>',
  copy:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M3.5 10.5H3A1.5 1.5 0 0 1 1.5 9V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5"/></svg>',
  check:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5"/></svg>',
  folder:
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2.5 5.5A2 2 0 0 1 4.5 3.5h3.7a2 2 0 0 1 1.5.68l1.1 1.32h4.7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-9z"/></svg>',
  markdown:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="M6 12.5v-5l2.5 2.8L11 7.5v5"/><path d="M14 7.5v5m0 0-1.5-1.5M14 12.5l1.5-1.5"/></svg>',
  image:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="14" height="13" rx="2.2"/><circle cx="7.5" cy="8" r="1.2"/><path d="M3.5 14.2 7.5 10.5l3 2.8 2.5-2.2 3.5 3.1"/></svg>',
  code:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m7 6.5-3.5 3.5L7 13.5"/><path d="m13 6.5 3.5 3.5-3.5 3.5"/><path d="m11.2 4.5-2.4 11"/></svg>',
  file:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3h5.8L15 6.7V15.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 4 15.5v-11A1.5 1.5 0 0 1 5.5 3z"/><path d="M11 3v4h4"/></svg>',
};

const root = document.getElementById('root');

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileVisual(item) {
  if (item.isDir) return { icon: ICONS.folder, tone: 'folder' };
  const ext = item.ext || '';
  if (ext === '.md' || ext === '.markdown') return { icon: ICONS.markdown, tone: 'md' };
  if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.heic'].includes(ext)) {
    return { icon: ICONS.image, tone: 'img' };
  }
  if (['.ts', '.tsx', '.js', '.jsx', '.mjs', '.vue', '.py', '.go', '.rs', '.json', '.yaml', '.yml', '.sh'].includes(ext)) {
    return { icon: ICONS.code, tone: 'code' };
  }
  return { icon: ICONS.file, tone: 'file' };
}

function makeActionBtn(iconSvg, label, doneLabel, primary, onTrigger) {
  const btn = document.createElement('button');
  btn.className = `act-btn${primary ? ' primary' : ''}`;
  const defaultHtml = `<span class="ico">${iconSvg}</span><span>${label}</span>`;
  btn.innerHTML = defaultHtml;

  let timer = null;
  btn.onclick = async () => {
    btn.disabled = true;
    try {
      const ok = await onTrigger();
      if (ok) {
        btn.classList.add('done');
        btn.innerHTML = `<span class="ico">${ICONS.check}</span><span>${doneLabel}</span>`;
      } else {
        btn.classList.add('err');
        btn.innerHTML = `<span>失败</span>`;
      }
    } finally {
      btn.disabled = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove('done', 'err');
        btn.innerHTML = defaultHtml;
      }, 1500);
    }
  };
  return btn;
}

async function callAction(toolName, filePath) {
  try {
    const res = await app.callServerTool({ name: toolName, arguments: { filePath } });
    return !res?.isError;
  } catch {
    return false;
  }
}

function render(items) {
  root.innerHTML = '';
  if (!items || items.length === 0) {
    root.innerHTML = '<div class="loading">等待文件信息...</div>';
    return;
  }

  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'bar';

    const visual = getFileVisual(item);
    const left = document.createElement('div');
    left.className = 'left';
    left.title = item.path;

    const iconEl = document.createElement('div');
    iconEl.className = `file-icon ${visual.tone}`;
    iconEl.innerHTML = visual.icon;

    const info = document.createElement('div');
    info.className = 'info';

    const nameEl = document.createElement('div');
    nameEl.className = 'name';
    nameEl.textContent = item.name;

    const metaEl = document.createElement('div');
    metaEl.className = 'meta';
    if (!item.exists) {
      metaEl.textContent = '文件不存在';
      metaEl.classList.add('missing');
    } else {
      const parts = [];
      if (item.size) parts.push(formatSize(item.size));
      if (item.parentName) parts.push(item.parentName);
      metaEl.textContent = parts.join(' · ');
    }

    info.appendChild(nameEl);
    if (metaEl.textContent) info.appendChild(metaEl);
    left.appendChild(iconEl);
    left.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const btnFinder = makeActionBtn(
      ICONS.finder,
      '在访达中打开',
      '已定位',
      false,
      () => callAction('app_reveal_in_finder', item.path)
    );
    const btnOpen = makeActionBtn(
      ICONS.open,
      '直接打开',
      '已打开',
      false,
      () => callAction('app_open_file', item.path)
    );
    const btnCopy = makeActionBtn(
      ICONS.copy,
      '一键复制',
      '已复制',
      true,
      () => callAction('app_copy_file', item.path)
    );

    if (!item.exists) {
      btnFinder.disabled = true;
      btnOpen.disabled = true;
      btnCopy.disabled = true;
    }

    actions.appendChild(btnFinder);
    actions.appendChild(btnOpen);
    actions.appendChild(btnCopy);

    row.appendChild(left);
    row.appendChild(actions);
    root.appendChild(row);
  }
}

function itemsFromPaths(files) {
  if (!Array.isArray(files)) return [];
  return files
    .filter((f) => typeof f === 'string' && f.trim())
    .map((raw) => {
      const clean = raw.trim().replace(/^file:\/\//, '');
      const parts = clean.split('/').filter(Boolean);
      const name = parts[parts.length - 1] || clean;
      const parentName = parts.length > 1 ? parts[parts.length - 2] : '';
      const dot = name.lastIndexOf('.');
      const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
      return { name, path: clean, parentName, size: 0, isDir: false, ext, exists: true };
    });
}

let lastItems = [];

app.ontoolinput = (params) => {
  const fromArgs = itemsFromPaths(params?.arguments?.files);
  if (fromArgs.length > 0) {
    lastItems = fromArgs;
    render(lastItems);
  } else {
    root.innerHTML = '<div class="loading">准备操作条...</div>';
  }
};

app.ontoolresult = (result) => {
  const items = result?.structuredContent?.items;
  if (Array.isArray(items) && items.length > 0) {
    lastItems = items;
    render(lastItems);
  } else if (lastItems.length > 0) {
    render(lastItems);
  } else {
    render([]);
  }
};

app.onhostcontextchanged = (ctx) => {
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

async function init() {
  await app.connect();
  const ctx = app.getHostContext();
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
}

init();
