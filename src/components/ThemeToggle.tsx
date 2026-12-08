import { useEffect, useState } from 'react';

export type ThemeId = 'minimal' | 'slate' | 'paper' | 'terminal';

const DARK_THEMES = new Set<ThemeId>(['slate', 'terminal']);

interface Props {
  labels: Record<ThemeId, string>;
  ariaLabel: string;
}

const THEMES: { id: ThemeId; dot: string }[] = [
  { id: 'minimal', dot: '#2563eb' },
  { id: 'slate', dot: '#60a5fa' },
  { id: 'paper', dot: '#9a3412' },
  { id: 'terminal', dot: '#00ff41' },
];

function applyTheme(next: ThemeId) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle('dark', DARK_THEMES.has(next));
  try {
    localStorage.setItem('resume-theme', next);
  } catch {
    // 隐私模式禁用 storage 时忽略
  }
}

export default function ThemeToggle({ labels, ariaLabel }: Props) {
  const [theme, setTheme] = useState<ThemeId>('minimal');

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
                ? 'bg-card font-medium text-fg shadow-xs'
                : 'text-muted hover:text-fg'
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.dot }}
            />
            <span className="hidden sm:inline">{labels[item.id]}</span>
          </button>
        );
      })}
    </div>
  );
}
