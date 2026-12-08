import { useEffect, useState } from 'react';

export type ThemeId = 'clean' | 'glass' | 'dark' | 'code-light' | 'code-dark';

const DARK_THEMES = new Set<ThemeId>(['dark', 'code-dark']);

interface Props {
  labels: Record<ThemeId, string>;
  ariaLabel: string;
}

const THEMES: { id: ThemeId; dot: string }[] = [
  { id: 'clean', dot: '#0f766e' },
  { id: 'glass', dot: '#38bdf8' },
  { id: 'dark', dot: '#2dd4bf' },
  { id: 'code-light', dot: '#00aa2c' },
  { id: 'code-dark', dot: '#00ff41' },
];

function isDarkForTheme(theme: ThemeId) {
  if (theme === 'dark' || theme === 'code-dark') return true;
  if (theme === 'glass') return window.matchMedia('(prefers-color-scheme: dark)').matches;
  return false;
}

function applyTheme(next: ThemeId) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle('dark', isDarkForTheme(next));
  try {
    localStorage.setItem('resume-theme', next);
  } catch {}
  window.dispatchEvent(new Event('resume-theme-change'));
}

export default function ThemeToggle({ labels, ariaLabel }: Props) {
  const [theme, setTheme] = useState<ThemeId>('clean');

  useEffect(() => {
    const sync = () => {
      const current = document.documentElement.dataset.theme as ThemeId | undefined;
      if (current && THEMES.some((item) => item.id === current)) {
        setTheme(current);
      }
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    return () => window.removeEventListener('resume-theme-change', sync);
  }, []);

  const select = (next: ThemeId) => {
    applyTheme(next);
    setTheme(next);
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex items-center rounded-lg border border-line bg-surface p-0.5 text-xs print:hidden"
    >
      {THEMES.map((item) => {
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => select(item.id)}
            aria-pressed={active}
            title={labels[item.id]}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition ${
              active
                ? 'bg-bg font-medium text-fg'
                : 'text-muted hover:text-fg'
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full border border-black/15"
              style={{ backgroundColor: item.dot }}
            />
            <span className="hidden sm:inline">{labels[item.id]}</span>
          </button>
        );
      })}
    </div>
  );
}
