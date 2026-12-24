import { useEffect, useState, type ReactNode } from 'react';
import type { Lang } from '../i18n/ui';
import { applyTheme, THEME_IDS, type ThemeId } from './ThemeToggle';
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from './liquid-glass';
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from './liquid-glass/glass-menu';
import { GlassTabBar } from './liquid-glass/glass-tab-bar';
import { GlassToaster, toast } from './liquid-glass/glass-toast';

export type ActiveWorld = 'overview' | 'resume' | 'play' | 'tv' | 'project';

const ICON_SVG = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function HomeIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6.5h5V21" />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

function GameIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M3 12 21 4l-7.5 17-2.8-6.2L3 12Z" />
      <path d="M21 4 10.7 14.8" />
    </svg>
  );
}

function TvIcon() {
  return (
    <svg {...ICON_SVG}>
      <rect x="3" y="7" width="18" height="13" rx="3" />
      <path d="m9 3 3 4 3-4" />
      <path d="M17 11h.01" />
      <path d="M17 15h.01" />
    </svg>
  );
}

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
  'code-light': ['#f2f2f2', '#00aa2c'],
  'code-dark': ['#0a0a0a', '#00ff41'],
};

const MENU_THEME_ORDER: ThemeId[] = [
  'glass',
  'clean',
  'dark',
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
}

/**
 * 顶部悬浮液态玻璃控制栏：全部采用 bilalgursen/liquid-glass 的 GlassButton、GlassButtonGroup 与 GlassMenu。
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
}: SiteGlassHeaderProps) {
  const [theme, setTheme] = useState<ThemeId>('glass');

  useEffect(() => {
    const sync = () => {
      const current = document.documentElement.dataset.theme as ThemeId | undefined;
      if (current && THEME_IDS.includes(current)) setTheme(current);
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
    toast(lang === 'zh' ? `已切换至「${themeLabels[next]}」` : `Theme: ${themeLabels[next]}`);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-5 print:hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        {/* 品牌主页玻璃胶囊 */}
        <div className="pointer-events-auto">
          <GlassButton asChild size="md" surface="liquid">
            <a href={homeUrl} className="font-semibold tracking-tight">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white dark:text-bg">
                {brandName.slice(0, 1)}
              </span>
              <span>{brandName}</span>
            </a>
          </GlassButton>
        </div>

        {/* 简历页段落快捷锚点玻璃组 */}
        {activePage === 'resume' && resumeSections && resumeSections.length > 0 && (
          <div className="pointer-events-auto hidden lg:block">
            <GlassButtonGroup size="md" surface="liquid" aria-label="Resume Sections">
              {resumeSections.map((sec) => (
                <GlassButtonGroupItem key={sec.href} asChild>
                  <a href={sec.href}>{sec.label}</a>
                </GlassButtonGroupItem>
              ))}
            </GlassButtonGroup>
          </div>
        )}

        {/* 右侧命令面板 + 主题菜单 + 语言切换 */}
        <div className="pointer-events-auto flex items-center gap-2">
          <GlassButtonGroup size="md" surface="liquid" aria-label="Quick Actions">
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
                  <a href={altUrl} hrefLang={lang === 'zh' ? 'en' : 'zh-CN'} aria-label={altCode}>
                    <GlobeIcon />
                    <span className="text-xs font-semibold">{altCode}</span>
                  </a>
                </GlassButtonGroupItem>
              </>
            )}
          </GlassButtonGroup>

          <GlassMenu surface="liquid">
            <GlassButtonGroup size="md" surface="liquid" aria-label={themeAriaLabel}>
              <GlassMenuTrigger asChild>
                <GlassButtonGroupItem aria-label={themeAriaLabel}>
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
                          className="relative inline-block h-4 w-4 shrink-0 rounded-full border border-black/15"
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

export interface SiteGlassDockProps {
  lang: Lang;
  activePage: ActiveWorld;
  homeUrl: string;
  resumeUrl: string;
  playUrl: string;
  tvUrl: string;
  labels: {
    overview: string;
    resume: string;
    play: string;
    tv: string;
  };
  live?: boolean;
}

/**
 * 底部全局悬浮液态玻璃导航栏（GlassTabBar）+ 全局玻璃通知栈（GlassToaster）：
 * 按压或拖拽可抬起真实放大透镜，拖过两端产生果冻拉伸弹性回弹。
 */
export function SiteGlassDock({
  lang,
  activePage,
  homeUrl,
  resumeUrl,
  playUrl,
  tvUrl,
  labels,
  live = false,
}: SiteGlassDockProps) {
  const currentTab = activePage === 'project' ? 'overview' : activePage;
  const [tab, setTab] = useState<string>(currentTab);

  const items: { value: string; label: string; icon: ReactNode }[] = [
    { value: 'overview', label: labels.overview, icon: <HomeIcon /> },
    { value: 'resume', label: labels.resume, icon: <ResumeIcon /> },
    { value: 'play', label: labels.play, icon: <GameIcon /> },
    { value: 'tv', label: labels.tv, icon: <TvIcon /> },
  ];

  const routeMap: Record<string, string> = {
    overview: homeUrl,
    resume: resumeUrl,
    play: playUrl,
    tv: tvUrl,
  };

  const handleTabChange = (next: string) => {
    setTab(next);
    const target = routeMap[next];
    if (target && next !== activePage) {
      window.setTimeout(() => {
        window.location.href = target;
      }, 220);
    }
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 print:hidden">
        <div className="pointer-events-auto">
          <GlassTabBar
            aria-label={lang === 'zh' ? '主导航' : 'Primary Navigation'}
            value={tab}
            onValueChange={handleTabChange}
            surface="liquid"
            lens="liquid"
            live={live}
            items={items}
          />
        </div>
      </div>

      <GlassToaster
        side="top"
        align="center"
        title={lang === 'zh' ? '提示' : 'Notifications'}
      />
    </>
  );
}
