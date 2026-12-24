import { useEffect, useRef, useState } from 'react';
import { ICON } from '../data/icons';

export const THEME_IDS = ['clean', 'dark', 'glass', 'paper', 'brutal', 'code-light', 'code-dark'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

/** 主题预览色块：底色 / 强调色 */
const SWATCH: Record<ThemeId, [string, string]> = {
  clean: ['#fafaf9', '#0f766e'],
  dark: ['#0f1115', '#2dd4bf'],
  glass: ['#dbeafe', '#0284c7'],
  paper: ['#f5efe1', '#b42318'],
  brutal: ['#ffe9a8', '#2f3bff'],
  'code-light': ['#f2f2f2', '#047829'],
  'code-dark': ['#0a0a0a', '#00ff41'],
};

/** 液态玻璃跟随系统深浅色，其它主题深浅固定 */
export function isDarkTheme(theme: ThemeId) {
  if (theme === 'dark' || theme === 'code-dark') return true;
  if (theme === 'glass') return window.matchMedia('(prefers-color-scheme: dark)').matches;
  return false;
}

let firaLoaded = false;

export function ensureFiraCode(theme: ThemeId) {
  if (firaLoaded || (theme !== 'code-light' && theme !== 'code-dark')) return;
  firaLoaded = true;
  import('../styles/fira-code.css').catch(() => {});
}

export function applyTheme(next: ThemeId) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle('dark', isDarkTheme(next));
  try {
    localStorage.setItem('resume-theme', next);
  } catch {}
  ensureFiraCode(next);
  window.dispatchEvent(new Event('resume-theme-change'));
}

interface Props {
  labels: Record<ThemeId, string>;
  hints: Record<ThemeId, string>;
  ariaLabel: string;
}

export default function ThemeToggle({ labels, hints, ariaLabel }: Props) {
  const [theme, setTheme] = useState<ThemeId>('clean');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const current = document.documentElement.dataset.theme as ThemeId | undefined;
      if (current && THEME_IDS.includes(current)) setTheme(current);
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    return () => window.removeEventListener('resume-theme-change', sync);
  }, []);

  // popover 位于顶层，打开前按按钮位置对齐到右下方
  useEffect(() => {
    const menu = menuRef.current;
    const button = buttonRef.current;
    if (!menu || !button) return;
    const onBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState !== 'open') return;
      const rect = button.getBoundingClientRect();
      menu.style.top = `${rect.bottom + 8}px`;
      menu.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
    };
    menu.addEventListener('beforetoggle', onBeforeToggle);
    return () => menu.removeEventListener('beforetoggle', onBeforeToggle);
  }, []);

  const select = (next: ThemeId) => {
    applyTheme(next);
    setTheme(next);
    menuRef.current?.hidePopover();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget="theme-menu"
        aria-label={ariaLabel}
        title={ariaLabel}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2 text-xs text-muted transition hover:border-accent hover:text-accent print:hidden"
      >
        <span aria-hidden="true" className={`${ICON.palette} size-4`} />
        <span className="hidden md:inline">{labels[theme]}</span>
      </button>
      <div
        ref={menuRef}
        id="theme-menu"
        popover="auto"
        role="menu"
        aria-label={ariaLabel}
        className="fixed inset-auto m-0 w-60 rounded-xl border border-line bg-bg p-1.5 text-fg shadow-xl print:hidden"
      >
        {THEME_IDS.map((id) => {
          const active = theme === id;
          const [bg, accent] = SWATCH[id];
          return (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => select(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition ${
                active ? 'bg-accent-soft text-accent' : 'hover:bg-surface'
              }`}
            >
              <span
                aria-hidden="true"
                className="relative h-7 w-7 shrink-0 overflow-hidden rounded-md border border-black/10"
                style={{ backgroundColor: bg }}
              >
                <span
                  className="absolute right-1 bottom-1 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{labels[id]}</span>
                <span className="block truncate text-[11px] text-muted">{hints[id]}</span>
              </span>
              {active && <span aria-hidden="true" className={`${ICON.check} size-4 shrink-0`} />}
            </button>
          );
        })}
      </div>
    </>
  );
}
