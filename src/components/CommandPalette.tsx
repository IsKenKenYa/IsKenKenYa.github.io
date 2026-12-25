import { lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useIsLiquidGlassTheme } from '../lib/liquid-glass-theme';
import { notify } from '../lib/notify';
import { useRouter } from '../lib/router';
import { SvgIcon } from './SvgIcon';
import { applyTheme, type ThemeId } from './ThemeToggle';
import { GlassDialog, GlassDialogContent, GlassDialogTitle } from './GlassSecondaryUI';

const GlassSearchPalette = lazy(() => import('./GlassSearchPalette'));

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
  hideTrigger?: boolean;
  autoOpen?: boolean;
}

export default function CommandPalette({
  items,
  placeholder,
  emptyText,
  triggerLabel,
  hideTrigger = false,
  autoOpen = false,
}: Props) {
  const { navigate } = useRouter();
  const isGlass = useIsLiquidGlassTheme();
  const [open, setOpen] = useState(autoOpen);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const openDialog = useCallback(() => {
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery('');
            setActiveIndex(0);
          }
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', openDialog);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', openDialog);
    };
  }, [openDialog]);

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
        navigate(item.href);
      }
      return;
    }
    if (!item.action) return;
    switch (item.action.type) {
      case 'theme': {
        applyTheme(item.action.value);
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
        navigator.clipboard
          ?.writeText(item.action.value)
          .then(() => notify.success(item.action?.type === 'copy' ? item.action.value : ''))
          .catch(() => {});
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
      {!hideTrigger && (
        <button
          type="button"
          onClick={openDialog}
          aria-label={triggerLabel}
          title={`${triggerLabel} (⌘K / Ctrl+K)`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2 text-xs text-muted transition hover:border-accent hover:text-accent print:hidden"
        >
          <SvgIcon name="search" size={16} />
          <kbd className="hidden font-mono text-[11px] sm:inline">⌘K</kbd>
        </button>
      )}

      {open && isGlass ? (
        <Suspense fallback={null}>
          <GlassSearchPalette
            items={items}
            placeholder={placeholder}
            emptyText={emptyText}
            triggerLabel={triggerLabel}
            onSelect={runItem}
            onClose={closeDialog}
          />
        </Suspense>
      ) : (
        <GlassDialog open={open} onOpenChange={setOpen}>
        <GlassDialogContent className="mt-[10vh] mb-auto w-[min(34rem,calc(100vw-2rem))] gap-0 !p-0 print:hidden">
          <GlassDialogTitle className="sr-only">{triggerLabel}</GlassDialogTitle>

          <div className="flex items-center gap-2.5 border-b border-current/12 px-4 py-3.5">
            <SvgIcon name="search" size={16} className="shrink-0 opacity-65" />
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
              className="w-full bg-transparent text-sm text-current outline-none focus-visible:outline-none placeholder:text-current/50"
            />
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close"
              className="cursor-pointer rounded-lg border border-current/15 bg-current/8 px-2 py-0.5 font-mono text-[10px] opacity-75 transition hover:opacity-100"
            >
              ESC
            </button>
          </div>

          <ul className="max-h-80 min-h-0 overflow-y-auto p-2 [scrollbar-width:thin]">
            {filtered.length === 0 ? (
              <li className="px-3 py-8 text-center text-sm opacity-65">{emptyText}</li>
            ) : (
              filtered.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-glass-pick=""
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => runItem(item)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm transition ${
                        active
                          ? 'bg-accent/15 text-accent group-data-[glass-tone=dark]/glass:bg-sky-400/18 group-data-[glass-tone=dark]/glass:text-sky-300'
                          : 'hover:bg-current/8'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.title}</p>
                        {item.subtitle && (
                          <p className="truncate text-xs opacity-70">{item.subtitle}</p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full border border-current/12 bg-current/6 px-2 py-0.5 text-[10px] opacity-75">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </GlassDialogContent>
      </GlassDialog>
      )}
    </>
  );
}
