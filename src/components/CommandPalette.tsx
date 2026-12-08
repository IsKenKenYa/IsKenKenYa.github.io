import { useEffect, useMemo, useRef, useState } from 'react';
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
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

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
    setOpen(false);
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
        document.documentElement.classList.toggle('dark', DARK_THEMES.has(next));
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
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      runItem(filtered[activeIndex]);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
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

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-xs print:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={triggerLabel}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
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
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder={placeholder}
                className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted"
              />
              <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                ESC
              </kbd>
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
          </div>
        </div>
      )}
    </>
  );
}
