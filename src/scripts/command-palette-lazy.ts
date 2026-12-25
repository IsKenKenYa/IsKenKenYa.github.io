import { applySiteTheme, showToast, type ThemeId } from './site-runtime';

interface SearchAction {
  type: 'theme' | 'lens' | 'density' | 'print' | 'copy';
  value?: string;
}

interface SearchItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords?: string;
  href?: string;
  external?: boolean;
  action?: SearchAction;
}

let dialogEl: HTMLDialogElement | null = null;
let inputEl: HTMLInputElement | null = null;
let listEl: HTMLUListElement | null = null;
let cachedItems: SearchItem[] | null = null;
let filtered: SearchItem[] = [];
let activeIdx = 0;

function isEnglish() {
  return document.documentElement.lang.toLowerCase().startsWith('en');
}

async function loadItems(): Promise<SearchItem[]> {
  if (cachedItems) return cachedItems;
  const lang = isEnglish() ? 'en' : 'zh';
  const res = await fetch(`/search-index.${lang}.json`);
  if (!res.ok) throw new Error(`search index HTTP ${res.status}`);
  cachedItems = (await res.json()) as SearchItem[];
  return cachedItems;
}

function runItem(item: SearchItem) {
  dialogEl?.close();
  if (item.href) {
    if (item.external) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = item.href;
    }
    return;
  }
  const act = item.action;
  if (!act) return;
  if (act.type === 'theme' && act.value) {
    applySiteTheme(act.value as ThemeId, true);
  } else if (act.type === 'lens' && act.value) {
    document.documentElement.dataset.lens = act.value;
    window.dispatchEvent(new Event('resume-view-change'));
  } else if (act.type === 'density' && act.value) {
    document.documentElement.dataset.density = act.value;
    window.dispatchEvent(new Event('resume-view-change'));
  } else if (act.type === 'print') {
    window.setTimeout(() => window.print(), 80);
  } else if (act.type === 'copy' && act.value) {
    navigator.clipboard
      ?.writeText(act.value)
      .then(() => showToast(isEnglish() ? 'Email Copied' : '邮箱已复制', act.value))
      .catch(() => {
        window.location.href = `mailto:${act.value}`;
      });
  }
}

function renderList() {
  if (!listEl) return;
  listEl.textContent = '';
  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.className = 'px-3 py-8 text-center text-sm text-muted';
    li.textContent = isEnglish() ? 'No matching results' : '未找到匹配项';
    listEl.appendChild(li);
    return;
  }

  const frag = document.createDocumentFragment();
  filtered.forEach((item, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.idx = String(idx);
    btn.className = `flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
      idx === activeIdx ? 'bg-accent-soft text-accent' : 'text-fg hover:bg-surface'
    }`;

    const left = document.createElement('div');
    left.className = 'min-w-0';
    const title = document.createElement('p');
    title.className = 'truncate font-medium';
    title.textContent = item.title;
    left.appendChild(title);
    if (item.subtitle) {
      const sub = document.createElement('p');
      sub.className = 'truncate text-xs text-muted';
      sub.textContent = item.subtitle;
      left.appendChild(sub);
    }

    const badge = document.createElement('span');
    badge.className = 'shrink-0 rounded bg-surface px-1.5 py-0.5 text-[10px] text-muted';
    badge.textContent = item.group;

    btn.append(left, badge);
    btn.addEventListener('mouseenter', () => {
      if (activeIdx === idx) return;
      activeIdx = idx;
      highlightActive();
    });
    btn.addEventListener('click', () => runItem(item));
    li.appendChild(btn);
    frag.appendChild(li);
  });
  listEl.appendChild(frag);
}

function highlightActive() {
  if (!listEl) return;
  const buttons = listEl.querySelectorAll<HTMLButtonElement>('button[data-idx]');
  buttons.forEach((btn, idx) => {
    const active = idx === activeIdx;
    btn.classList.toggle('bg-accent-soft', active);
    btn.classList.toggle('text-accent', active);
    btn.classList.toggle('text-fg', !active);
    if (active) btn.scrollIntoView({ block: 'nearest' });
  });
}

function ensureDialog() {
  if (dialogEl) return dialogEl;
  const en = isEnglish();
  const dlg = document.createElement('dialog');
  dlg.setAttribute('closedby', 'any');
  dlg.setAttribute('aria-label', en ? 'Command Palette' : '命令面板');
  dlg.className =
    'm-auto mt-[12vh] w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl print:hidden';

  const header = document.createElement('div');
  header.className = 'flex items-center gap-2.5 border-b border-line px-4 py-3';

  const iconWrap = document.createElement('span');
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.className = 'shrink-0 text-muted';
  iconWrap.innerHTML =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  const input = document.createElement('input');
  input.type = 'text';
  input.setAttribute('aria-label', en ? 'Search commands' : '搜索命令');
  input.placeholder = en
    ? 'Search projects, skills (Rust / Flutter / MCP), lens or theme…'
    : '搜索项目、技能（如 Rust / Flutter / MCP）、视角或主题…';
  input.className = 'w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted';

  const escBtn = document.createElement('button');
  escBtn.type = 'button';
  escBtn.textContent = 'ESC';
  escBtn.setAttribute('aria-label', 'Close');
  escBtn.className =
    'rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted transition hover:text-fg';
  escBtn.addEventListener('click', () => dlg.close());

  const ul = document.createElement('ul');
  ul.className = 'max-h-80 overflow-y-auto p-2';

  header.append(iconWrap, input, escBtn);
  dlg.append(header, ul);
  document.body.appendChild(dlg);

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const base = cachedItems ?? [];
    filtered = q
      ? base.filter((item) =>
          `${item.title} ${item.subtitle ?? ''} ${item.keywords ?? ''} ${item.group}`
            .toLowerCase()
            .includes(q),
        )
      : base;
    activeIdx = 0;
    renderList();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length) {
        activeIdx = (activeIdx + 1) % filtered.length;
        highlightActive();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length) {
        activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        highlightActive();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // 兼容中文等 IME 输入法选词确认回车（含 Safari keyCode 229）
      if (e.isComposing || e.keyCode === 229) return;
      if (filtered[activeIdx]) runItem(filtered[activeIdx]);
    }
  });

  // Safari 不支持原生 closedby="any" 时兜底点击遮罩关闭
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (
        e.clientY < r.top ||
        e.clientY > r.bottom ||
        e.clientX < r.left ||
        e.clientX > r.right
      ) {
        dlg.close();
      }
    });
  }

  dialogEl = dlg;
  inputEl = input;
  listEl = ul;
  return dlg;
}

export async function toggleCommandPalette() {
  const dlg = ensureDialog();
  if (dlg.open) {
    dlg.close();
    return;
  }
  if (inputEl) inputEl.value = '';
  activeIdx = 0;
  dlg.showModal();
  requestAnimationFrame(() => inputEl?.focus());

  try {
    const items = await loadItems();
    filtered = items;
    renderList();
  } catch {
    filtered = [];
    renderList();
  }
}
