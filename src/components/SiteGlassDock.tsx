import { type ReactNode } from 'react';
import type { Lang } from '../i18n/ui';
import { useRouter, type ActiveWorld } from '../lib/router';
import { GlassTabBar } from './liquid-glass/glass-tab-bar';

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
  darkStage?: boolean;
}

/**
 * 底部独立悬浮液态玻璃主导航（GlassTabBar）：
 * 独立拆分为 client:idle 岛屿且关闭 60Hz live 全页重绘，零首屏阻塞并保持完整透镜与弹性拉拽体验。
 */
export default function SiteGlassDock({
  lang,
  activePage,
  homeUrl,
  resumeUrl,
  playUrl,
  tvUrl,
  labels,
  darkStage = false,
}: SiteGlassDockProps) {
  const { navigate } = useRouter();
  const currentTab = activePage === 'project' || activePage === 'notFound' ? 'overview' : activePage;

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
    const target = routeMap[next];
    if (target && next !== currentTab) {
      // SPA 单帧切换：不刷新页面、不重启 WebGL2 上下文，GlassTabBar 放大镜透镜丝滑连续滑移
      navigate(target);
    }
  };

  return (
    <div
      data-glass-skip=""
      data-dark-stage={darkStage ? '' : undefined}
      className={`pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 print:hidden ${darkStage ? 'dark' : ''}`}
    >
      <div className="pointer-events-auto">
        <GlassTabBar
          aria-label={lang === 'zh' ? '主导航' : 'Primary Navigation'}
          value={currentTab}
          onValueChange={handleTabChange}
          surface="liquid"
          lens="liquid"
          tint={0.28}
          blur={3}
          items={items}
        />
      </div>
    </div>
  );
}
