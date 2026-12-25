import { useEffect, useState } from 'react';
import type { Lang } from '../i18n/ui';
import { preloadLiquidGlassKit, probeHardwareWebGL2Async } from '../lib/liquid-glass-theme';
import { notify } from '../lib/notify';
import { Link, type ActiveWorld } from '../lib/router';
import { applyTheme, ensureFiraCode, THEME_IDS, type ThemeId } from './ThemeToggle';
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from './GlassUI';

const ICON_SVG = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function SearchIcon() {
  return (
    <svg {...ICON_SVG}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h5a3 3 0 0 0 0-6Z" />
      <circle cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg {...ICON_SVG}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z" />
    </svg>
  );
}

const SWATCH: Record<ThemeId, [string, string]> = {
  glass: ['#dbeafe', '#0284c7'],
  clean: ['#fafaf9', '#0f766e'],
  dark: ['#0f1115', '#2dd4bf'],
  paper: ['#f5efe1', '#b42318'],
  brutal: ['#ffe9a8', '#2f3bff'],
  'code-light': ['#f2f2f2', '#047829'],
  'code-dark': ['#0a0a0a', '#00ff41'],
};

const MENU_THEME_ORDER: ThemeId[] = [
  'clean',
  'dark',
  'glass',
  'paper',
  'brutal',
  'code-light',
  'code-dark',
];

export interface SiteGlassHeaderProps {
  lang: Lang;
  brandName: string;
  activePage: ActiveWorld;
  homeUrl: string;
  altUrl?: string;
  altCode: string;
  themeLabels: Record<ThemeId, string>;
  themeAriaLabel: string;
  searchLabel: string;
  resumeSections?: { href: string; label: string }[];
  darkStage?: boolean;
}

/**
 * 顶部悬浮液态玻璃控制栏：
 * - 左侧品牌采用 tinted 液态玻璃（零滚动 dom-snapshot 开销，保留完整按压膨大与拖拽弹性）；
 * - 右侧搜索、语言与主题下拉合并进同一个 GlassButtonGroup，将固定顶栏的折射快照数从 3 路降为 1 路。
 */
export function SiteGlassHeader({
  lang,
  brandName,
  activePage,
  homeUrl,
  altUrl,
  altCode,
  themeLabels,
  themeAriaLabel,
  searchLabel,
  resumeSections,
  darkStage = false,
}: SiteGlassHeaderProps) {
  const [theme, setTheme] = useState<ThemeId>('clean');

  useEffect(() => {
    const sync = () => {
      const current = document.documentElement.dataset.theme as ThemeId | undefined;
      if (current && THEME_IDS.includes(current)) {
        setTheme(current);
        ensureFiraCode(current);
      }
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    return () => window.removeEventListener('resume-theme-change', sync);
  }, []);

  const handleThemeSelect = (value: string) => {
    if (!THEME_IDS.includes(value as ThemeId)) return;
    const next = value as ThemeId;
    applyTheme(next);
    setTheme(next);
    if (next === 'glass') {
      void probeHardwareWebGL2Async().then((hw) => {
        notify(
          hw
            ? lang === 'zh'
              ? `已切换至「${themeLabels[next]}」`
              : `Theme: ${themeLabels[next]}`
            : lang === 'zh'
              ? '当前设备未开启硬件加速，已自动启用轻量 CSS 液态玻璃确保流畅'
              : 'No hardware acceleration detected; enabled fast CSS Liquid Glass',
        );
      });
      return;
    }
    notify(lang === 'zh' ? `已切换至「${themeLabels[next]}」` : `Theme: ${themeLabels[next]}`);
  };

  return (
    <div
      data-glass-skip=""
      data-dark-stage={darkStage ? '' : undefined}
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-5 print:hidden ${darkStage ? 'dark' : ''}`}
    >
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        <div className="pointer-events-auto">
          <GlassButton
            asChild
            size="md"
            material="tinted"
            className="bg-slate-900 text-white"
          >
            <Link href={homeUrl} className="font-semibold tracking-tight">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white dark:text-bg">
                {brandName.slice(0, 1)}
              </span>
              <span>{brandName}</span>
            </Link>
          </GlassButton>
        </div>

        {activePage === 'resume' && resumeSections && resumeSections.length > 0 && (
          <div className="pointer-events-auto hidden lg:block">
            <GlassButtonGroup size="md" aria-label="Resume Sections">
              {resumeSections.map((sec) => (
                <GlassButtonGroupItem key={sec.href} asChild>
                  <a href={sec.href}>{sec.label}</a>
                </GlassButtonGroupItem>
              ))}
            </GlassButtonGroup>
          </div>
        )}

        <div className="pointer-events-auto">
          <GlassMenu>
            <GlassButtonGroup size="md" aria-label="Quick Actions">
              <GlassButtonGroupItem
                reveal={searchLabel}
                aria-label={searchLabel}
                onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
              >
                <SearchIcon />
              </GlassButtonGroupItem>
              {altUrl && (
                <>
                  <GlassButtonGroupSeparator />
                  <GlassButtonGroupItem asChild>
                    <Link href={altUrl} hrefLang={lang === 'zh' ? 'en' : 'zh-CN'} aria-label={altCode}>
                      <GlobeIcon />
                      <span className="text-xs font-semibold">{altCode}</span>
                    </Link>
                  </GlassButtonGroupItem>
                </>
              )}
              <GlassButtonGroupSeparator />
              <GlassMenuTrigger asChild>
                <GlassButtonGroupItem
                  aria-label={themeAriaLabel}
                  onPointerEnter={preloadLiquidGlassKit}
                  onFocus={preloadLiquidGlassKit}
                >
                  <PaletteIcon />
                  <span className="hidden text-xs font-medium sm:inline">{themeLabels[theme]}</span>
                </GlassButtonGroupItem>
              </GlassMenuTrigger>
            </GlassButtonGroup>
            <GlassMenuContent align="end">
              <GlassMenuGroup>
                <GlassMenuLabel>{themeAriaLabel}</GlassMenuLabel>
                <GlassMenuRadioGroup value={theme} onValueChange={handleThemeSelect}>
                  {MENU_THEME_ORDER.map((id) => {
                    const [bg, accent] = SWATCH[id];
                    return (
                      <GlassMenuRadioItem key={id} value={id}>
                        <span
                          aria-hidden="true"
                          className="relative inline-block h-4 w-4 shrink-0 rounded-full border border-black/15 dark:border-white/25 group-data-[glass-tone=dark]/glass:border-white/25"
                          style={{ backgroundColor: bg }}
                        >
                          <span
                            className="absolute right-0.5 bottom-0.5 h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                        </span>
                        <span>{themeLabels[id]}</span>
                      </GlassMenuRadioItem>
                    );
                  })}
                </GlassMenuRadioGroup>
              </GlassMenuGroup>
            </GlassMenuContent>
          </GlassMenu>
        </div>
      </header>
    </div>
  );
}
