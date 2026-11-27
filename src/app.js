import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'AGY Mac Finder', version: '1.0.0' }, {});

const ICONS = {
  finder:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.3 1.5h4.7A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7z"/></svg>',
  open:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5H3.8A1.3 1.3 0 0 0 2.5 4.8v7.4a1.3 1.3 0 0 0 1.3 1.3h7.4a1.3 1.3 0 0 0 1.3-1.3V9.5"/><path d="M9.5 2.5h4v4"/><path d="M13.5 2.5 7.5 8.5"/></svg>',
  copy:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M3.5 10.5H3A1.5 1.5 0 0 1 1.5 9V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5"/></svg>',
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

const state = {
  tab: 'artifacts',
  query: '',
  artifacts: [],
  directory: { currentDir: '', parentDir: null, breadcrumbs: [], items: [] },
  shortcuts: [],
  showHidden: false,
  loading: false,
  selectedPath: '',
  toastTimer: null,
};

const els = {
  tabArtifacts: document.getElementById('tab-artifacts'),
  tabFiles: document.getElementById('tab-files'),
  artifactCount: document.getElementById('artifact-count'),
  refreshBtn: document.getElementById('btn-refresh'),
  searchInput: document.getElementById('search-input'),
  quickPathInput: document.getElementById('quick-path-input'),
  quickFinderBtn: document.getElementById('quick-finder'),
  quickOpenBtn: document.getElementById('quick-open'),
  quickCopyBtn: document.getElementById('quick-copy'),
  dirSection: document.getElementById('dir-section'),
  upBtn: document.getElementById('btn-up'),
  breadcrumbs: document.getElementById('breadcrumbs'),
  hiddenToggle: document.getElementById('toggle-hidden'),
  shortcutsBar: document.getElementById('shortcuts-bar'),
  list: document.getElementById('file-list'),
  toast: document.getElementById('toast'),
};

function showToast(msg, isError = false) {
  els.toast.textContent = msg;
  els.toast.className = `toast show ${isError ? 'error' : 'ok'}`;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    els.toast.classList.remove('show');
  }, 2400);
}

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatRelativeTime(ms) {
  if (!ms) return '';
  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 60) return '刚刚';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
  const d = new Date(ms);
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return `今天 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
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

async function runAction(toolName, args, successFallback) {
  try {
    const res = await app.callServerTool({ name: toolName, arguments: args });
    if (res?.isError) {
      const errText = res.content?.[0]?.text || '操作失败';
      showToast(errText, true);
      return null;
    }
    const msg = res?.content?.[0]?.text || successFallback;
    if (msg) showToast(msg, false);
    return res?.structuredContent || null;
  } catch (err) {
    showToast(err?.message || '调用失败', true);
    return null;
  }
}

async function reloadCurrentTab() {
  state.loading = true;
  els.refreshBtn.classList.add('spinning');
  render();
  try {
    if (state.tab === 'artifacts') {
      const res = await app.callServerTool({
        name: 'app_list_artifacts',
        arguments: { query: state.query, limit: 80 },
      });
      if (res?.structuredContent?.artifacts) {
        state.artifacts = res.structuredContent.artifacts;
      }
    } else {
      const res = await app.callServerTool({
        name: 'app_list_directory',
        arguments: {
          dirPath: state.directory.currentDir,
          query: state.query,
          showHidden: state.showHidden,
        },
      });
      if (res?.structuredContent?.directory) {
        state.directory = res.structuredContent.directory;
      }
    }
  } catch (err) {
    showToast(err?.message || '刷新失败', true);
  } finally {
    state.loading = false;
    els.refreshBtn.classList.remove('spinning');
    render();
  }
}

async function openDirectory(dirPath) {
  state.tab = 'files';
  state.directory.currentDir = dirPath;
  await reloadCurrentTab();
}

function renderShortcuts() {
  els.shortcutsBar.innerHTML = '';
  for (const s of state.shortcuts) {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = s.label;
    btn.title = s.path;
    btn.onclick = () => openDirectory(s.path);
    els.shortcutsBar.appendChild(btn);
  }
}

function renderBreadcrumbs() {
  els.breadcrumbs.innerHTML = '';
  const crumbs = state.directory.breadcrumbs || [];
  const visible = crumbs.length > 5 ? [{ label: '…', path: null }, ...crumbs.slice(-4)] : crumbs;
  visible.forEach((c, idx) => {
    if (idx > 0) {
      const sep = document.createElement('span');
      sep.className = 'crumb-sep';
      sep.textContent = '/';
      els.breadcrumbs.appendChild(sep);
    }
    const btn = document.createElement('button');
    btn.className = 'crumb';
    btn.textContent = c.label;
    if (c.path) {
      btn.title = c.path;
      btn.onclick = () => openDirectory(c.path);
    } else {
      btn.disabled = true;
    }
    els.breadcrumbs.appendChild(btn);
  });
}

function createActionButton(iconSvg, label, title, primary, onClick) {
  const btn = document.createElement('button');
  btn.className = `act-btn${primary ? ' primary' : ''}`;
  btn.title = title;
  btn.innerHTML = `<span class="btn-ico">${iconSvg}</span><span>${label}</span>`;
  btn.onclick = (e) => {
    e.stopPropagation();
    onClick();
  };
  return btn;
}

function render() {
  els.tabArtifacts.classList.toggle('active', state.tab === 'artifacts');
  els.tabFiles.classList.toggle('active', state.tab === 'files');
  els.artifactCount.textContent = state.artifacts.length > 0 ? String(state.artifacts.length) : '';
  els.dirSection.style.display = state.tab === 'files' ? 'flex' : 'none';

  if (state.tab === 'files') {
    els.upBtn.disabled = !state.directory.parentDir;
    renderBreadcrumbs();
  }

  const items = state.tab === 'artifacts' ? state.artifacts : state.directory.items;

  if (state.loading && items.length === 0) {
    els.list.innerHTML = '<div class="empty">正在扫描本地文件...</div>';
    return;
  }

  if (!items || items.length === 0) {
    els.list.innerHTML = '<div class="empty">没有找到匹配的文件</div>';
    return;
  }

  els.list.innerHTML = '';
  for (const item of items) {
    const row = document.createElement('div');
    row.className = `row${state.selectedPath === item.path ? ' selected' : ''}`;

    const visual = getFileVisual(item);
    const iconBox = document.createElement('div');
    iconBox.className = `file-icon ${visual.tone}`;
    iconBox.innerHTML = visual.icon;

    const main = document.createElement('div');
    main.className = 'row-main';
    main.title = item.path;
    main.onclick = () => {
      state.selectedPath = item.path;
      if (item.isDir) {
        openDirectory(item.path);
      } else {
        els.quickPathInput.value = item.path;
        render();
      }
    };
    main.ondblclick = () => {
      if (!item.isDir) {
        runAction('app_open_file', { filePath: item.path }, '已直接打开');
      }
    };

    const titleLine = document.createElement('div');
    titleLine.className = 'row-title';
    titleLine.textContent = item.name;

    const metaLine = document.createElement('div');
    metaLine.className = 'row-meta';
    const metaParts = [];
    if (state.tab === 'artifacts' && item.convId) {
      metaParts.push(`#${item.convId.slice(0, 8)}`);
    }
    if (!item.isDir && item.size) metaParts.push(formatSize(item.size));
    if (item.mtimeMs) metaParts.push(formatRelativeTime(item.mtimeMs));
    metaLine.textContent = metaParts.join(' · ');

    main.appendChild(titleLine);
    main.appendChild(metaLine);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.appendChild(
      createActionButton(ICONS.finder, '访达', '在访达中打开', false, () =>
        runAction('app_reveal_in_finder', { filePath: item.path }, '已在访达中打开')
      )
    );
    actions.appendChild(
      createActionButton(ICONS.open, '打开', '使用默认应用直接打开', false, () =>
        runAction('app_open_file', { filePath: item.path }, '已直接打开')
      )
    );
    actions.appendChild(
      createActionButton(ICONS.copy, '复制', '直接复制文件到剪贴板（可 ⌘V 粘贴）', true, () =>
        runAction('app_copy_file', { filePath: item.path }, '已复制文件')
      )
    );

    row.appendChild(iconBox);
    row.appendChild(main);
    row.appendChild(actions);
    els.list.appendChild(row);
  }
}

els.tabArtifacts.onclick = () => {
  state.tab = 'artifacts';
  reloadCurrentTab();
};

els.tabFiles.onclick = () => {
  state.tab = 'files';
  reloadCurrentTab();
};

els.refreshBtn.onclick = () => reloadCurrentTab();

let searchDebounce = null;
els.searchInput.oninput = (e) => {
  state.query = e.target.value;
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => reloadCurrentTab(), 160);
};

els.upBtn.onclick = () => {
  if (state.directory.parentDir) {
    openDirectory(state.directory.parentDir);
  }
};

els.hiddenToggle.onchange = (e) => {
  state.showHidden = e.target.checked;
  reloadCurrentTab();
};

function getQuickPath() {
  const val = els.quickPathInput.value.trim();
  if (!val) {
    showToast('请先点选下方文件，或粘贴文件路径', true);
    return null;
  }
  return val;
}

els.quickFinderBtn.onclick = () => {
  const p = getQuickPath();
  if (p) runAction('app_reveal_in_finder', { filePath: p }, '已在访达中打开');
};

els.quickOpenBtn.onclick = () => {
  const p = getQuickPath();
  if (p) runAction('app_open_file', { filePath: p }, '已直接打开');
};

els.quickCopyBtn.onclick = () => {
  const p = getQuickPath();
  if (p) runAction('app_copy_file', { filePath: p }, '已复制文件');
};

app.ontoolinput = () => {
  state.loading = true;
  render();
};

app.ontoolresult = (result) => {
  const data = result?.structuredContent;
  state.loading = false;
  if (data) {
    state.tab = data.initialTab || 'artifacts';
    if (data.focusPath) {
      els.quickPathInput.value = data.focusPath;
      state.selectedPath = data.focusPath;
    }
    if (Array.isArray(data.artifacts)) state.artifacts = data.artifacts;
    if (data.directory) state.directory = data.directory;
    if (Array.isArray(data.shortcuts)) {
      state.shortcuts = data.shortcuts;
      renderShortcuts();
    }
  }
  render();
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
