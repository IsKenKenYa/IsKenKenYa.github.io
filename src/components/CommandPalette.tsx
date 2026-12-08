import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ThemeId } from './ThemeToggle';

export interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords?: string;
  href?: string;
  external?: boolean;
  action?:
    | { type: 'theme'; value: ThemeId }
    | { type: 'lens'; value: 'all' | 'ai' | 'fullstack' | 'native' }
    | { type: 'density'; value: 'full' | 'brief' }
    | { type: 'print' }
    | { type: 'copy'; value: string };
}

interface Props {
  items: CommandItem[];
  placeholder: string;
  emptyText: string;
  triggerLabel: string;
}

const DARK_THEMES = new Set<ThemeId>(['dark', 'code-dark']);

export default function CommandPalette({ items, placeholder, emptyText, triggerLabel }: Props) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const openDialog = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setQuery('');
    setActiveIndex(0);
    dialog.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const closeDialog = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialogRef.current?.open) {
          closeDialog();
        } else {
          openDialog();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Safari 不支持原生 closedby="any" 时的兜底点击遮罩关闭
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const onClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.title} ${item.subtitle ?? ''} ${item.keywords ?? ''} ${item.group}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runItem = (item: CommandItem) => {
    closeDialog();
    if (item.href) {
      if (item.external) {
        window.open(item.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = item.href;
      }
      return;
    }
    if (!item.action) return;
    switch (item.action.type) {
      case 'theme': {
        const next = item.action.value;
        document.documentElement.dataset.theme = next;
        const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.classList.toggle(
          'dark',
          DARK_THEMES.has(next) || (next === 'glass' && sysDark),
        );
        try {
          localStorage.setItem('resume-theme', next);
        } catch {}
        window.dispatchEvent(new Event('resume-theme-change'));
        break;
      }
      case 'lens': {
        document.documentElement.dataset.lens = item.action.value;
        window.dispatchEvent(new Event('resume-view-change'));
        break;
      }
      case 'density': {
        document.documentElement.dataset.density = item.action.value;
        window.dispatchEvent(new Event('resume-view-change'));
        break;
      }
      case 'print': {
        setTimeout(() => window.print(), 80);
        break;
      }
      case 'copy': {
        navigator.clipboard?.writeText(item.action.value).catch(() => {});
        break;
      }
    }
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // 兼容中文等 IME 输入法候选词回车确认（含 Safari keyCode 229 兜底）
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      if (filtered[activeIndex]) runItem(filtered[activeIndex]);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label={triggerLabel}
        title={`${triggerLabel} (⌘K / Ctrl+K)`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2 py-1 text-xs text-muted transition hover:border-accent hover:text-accent print:hidden"
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <kbd className="hidden font-mono text-[11px] sm:inline">⌘K</kbd>
      </button>

      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-label={triggerLabel}
        className="m-auto mt-[12vh] w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl print:hidden"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="shrink-0 text-muted"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <label htmlFor={inputId} className="sr-only">
            {triggerLabel}
          </label>
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close"
            className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted transition hover:text-fg"
          >
            ESC
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-muted">{emptyText}</li>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => runItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                      active ? 'bg-accent-soft text-accent' : 'text-fg hover:bg-surface'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.title}</p>
                      {item.subtitle && (
                        <p className="truncate text-xs text-muted">{item.subtitle}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded bg-surface px-1.5 py-0.5 text-[10px] text-muted">
                      {item.group}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </dialog>
    </>
  );
}
