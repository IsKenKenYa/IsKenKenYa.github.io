import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from 'react';
import { resume, type Project } from './data/resume';
import { langCode, type Lang } from './i18n/ui';
import { useTranslations } from './i18n/utils';
import { Link, RouterProvider, useRouter } from './lib/router';
import type { CommandItem } from './components/CommandPalette';
import { GlassButton } from './components/GlassUI';
import HudDecorationsReact from './components/HudDecorationsReact';
import LandingView from './components/LandingView';
import type { LandingWorksProps } from './components/LandingWorks';
import LazyGlassToaster from './components/LazyGlassToaster';
import ScrollEnhancements from './components/ScrollEnhancements';
import { SiteGlassHeader } from './components/SiteGlassChrome';
import SiteGlassDock from './components/SiteGlassDock';
import { SvgIcon } from './components/SvgIcon';
import { ensureFiraCode, THEME_IDS, type ThemeId } from './components/ThemeToggle';
import type { TvChannel } from './components/TvWorld';

const CommandPalette = lazy(() => import('./components/CommandPalette'));
const LazyResumeView = lazy(() => import('./components/ResumeView'));
const LazyProjectDetailView = lazy(() => import('./components/ProjectDetailView'));
const LazyResumeGameWorld = lazy(() => import('./components/ResumeGameWorld'));
const LazyTvWorld = lazy(() => import('./components/TvWorld'));

export interface PreloadedRouteComponents {
  LandingWorks?: ComponentType<LandingWorksProps>;
  ResumeView?: ComponentType<{ lang: Lang; projectPrefix: string }>;
  ProjectDetailView?: ComponentType<{ project: Project; lang: Lang; resumeUrl: string }>;
  ResumeGameWorld?: ComponentType<{ lang: Lang; homeUrl: string; resumeUrl: string; tvUrl: string }>;
  TvWorld?: ComponentType<{
    lang: Lang;
    channels: TvChannel[];
    homeUrl: string;
    playUrl: string;
    resumeUrl: string;
  }>;
}

const COPYRIGHT_YEAR = 2026;

const TV_ACCENTS: Record<string, string> = {
  woowuagent: '#f59e0b',
  visionflow: '#38bdf8',
  kenfutwork: '#60a5fa',
  '1panel-client': '#2dd4bf',
  kenfutremote: '#818cf8',
  '3d-storyboard': '#fb7185',
};

const THEME_KEY = {
  clean: 'clean',
  dark: 'dark',
  glass: 'glass',
  paper: 'paper',
  brutal: 'brutal',
  'code-light': 'codeLight',
  'code-dark': 'codeDark',
} as const satisfies Record<ThemeId, string>;

function AppShell({ preloaded }: { preloaded?: PreloadedRouteComponents }) {
  const { route } = useRouter();
  const { lang, world, slug, altUrl, homeUrl, resumeUrl, playUrl, tvUrl, projectPrefix } = route;
  const t = useTranslations(lang);
  const { profile, projects } = resume;
  const [paletteMounted, setPaletteMounted] = useState(false);

  // 按需挂载命令面板：首次按 ⌘K 或点搜索键才下载并打开，减少首屏执行开销
  useEffect(() => {
    if (paletteMounted) return;
    const wake = () => {
      setPaletteMounted(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        wake();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-palette', wake);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-command-palette', wake);
    };
  }, [paletteMounted]);

  const activeProject = useMemo(
    () => (world === 'project' && slug ? projects.find((p) => p.slug === slug) : undefined),
    [projects, slug, world],
  );

  // 初始化时若保存了终端主题，按需加载 Fira Code；平时保持 0 字节字体开销
  useEffect(() => {
    const initial = document.documentElement.dataset.theme as ThemeId | undefined;
    if (initial) ensureFiraCode(initial);
  }, []);

  // 路由跨越壁纸页 / 普通页 / 深色舞台时通知持久化顶栏与底栏立即重采样背景色调
  useEffect(() => {
    window.dispatchEvent(new Event('resume-theme-change'));
  }, [world]);

  // 随路由动态同步页面标题与摘要
  useEffect(() => {
    let nextTitle = t('site.title');
    let nextDesc = profile.intro[lang];
    if (world === 'resume') {
      nextTitle = t('site.resumeTitle');
    } else if (world === 'play') {
      nextTitle = `${t('nav.play')} · ${t('site.title')}`;
    } else if (world === 'tv') {
      nextTitle = `${t('nav.tv')} · ${t('site.title')}`;
    } else if (world === 'project' && activeProject) {
      nextTitle = `${activeProject.title[lang]} · ${t('site.title')}`;
      nextDesc = activeProject.description[lang];
    } else if (world === 'notFound' || (world === 'project' && !activeProject)) {
      nextTitle = `404 · ${t('notFound.title')}`;
    }
    document.title = nextTitle;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) metaDesc.content = nextDesc;
  }, [activeProject, lang, profile.intro, t, world]);

  const themeLabels = useMemo(
    () =>
      Object.fromEntries(
        THEME_IDS.map((id) => [id, t(`theme.${THEME_KEY[id]}`)]),
      ) as Record<ThemeId, string>,
    [t],
  );

  const themeHints = useMemo(
    () =>
      Object.fromEntries(
        THEME_IDS.map((id) => [id, t(`themeHint.${THEME_KEY[id]}`)]),
      ) as Record<ThemeId, string>,
    [t],
  );

  const resumeSections = useMemo(
    () =>
      world === 'resume'
        ? [
            { href: '#skills', label: t('nav.skills') },
            { href: '#experience', label: t('nav.experience') },
            { href: '#projects', label: t('nav.projects') },
            { href: '#education', label: t('nav.education') },
          ]
        : undefined,
    [t, world],
  );

  const commandItems: CommandItem[] = useMemo(() => {
    if (!paletteMounted) return [];
    return [
      {
        id: 'page-overview',
        group: 'Page',
        title: t('nav.overview'),
        subtitle:
          lang === 'zh'
            ? '液态玻璃个人主页、代表作与水晶球传送门'
            : 'Liquid Glass showcase, flagship works & crystal portal',
        keywords: 'home overview landing intro glass',
        href: homeUrl,
      },
      {
        id: 'page-resume',
        group: 'Page',
        title: t('nav.resume'),
        subtitle:
          lang === 'zh'
            ? '标准简历（支持 HR 视角、30 秒速览与打印 PDF）'
            : 'Structured resume with HR lens, 30s brief & PDF',
        keywords: 'resume cv pdf hr',
        href: resumeUrl,
      },
      {
        id: 'page-play',
        group: 'World',
        title: t('nav.play'),
        subtitle:
          lang === 'zh'
            ? '纸飞机跑酷 + 收集 + 大富翁随机事件'
            : 'Paper plane parkour + collectibles + Monopoly events',
        keywords: 'game play parkour monopoly paper plane',
        href: playUrl,
      },
      {
        id: 'page-tv',
        group: 'World',
        title: t('nav.tv'),
        subtitle:
          lang === 'zh'
            ? '满屏 CRT 电视墙房间 + 液态玻璃遥控器换台看作品'
            : 'CRT television wall room + liquid glass remote control',
        keywords: 'tv crt video remote showcase',
        href: tvUrl,
      },
      ...projects.map((p) => ({
        id: `proj-${p.slug}`,
        group: t('nav.projects'),
        title: p.title[lang],
        subtitle: p.tagline[lang],
        keywords: `${p.tech?.join(' ') ?? ''} ${p.tracks.join(' ')}`,
        href: `${projectPrefix}${p.slug}/`,
      })),
      ...resume.experience.map((job, idx) => ({
        id: `exp-${idx}`,
        group: t('nav.experience'),
        title: job.company[lang],
        subtitle: `${job.role?.[lang] ?? ''} · ${job.period[lang]}`,
        keywords: job.points[lang].join(' '),
        href: `${resumeUrl}#experience`,
      })),
      { id: 'lens-ai', group: t('lens.label'), title: `${t('lens.label')}：${t('lens.ai')}`, action: { type: 'lens', value: 'ai' } },
      { id: 'lens-fullstack', group: t('lens.label'), title: `${t('lens.label')}：${t('lens.fullstack')}`, action: { type: 'lens', value: 'fullstack' } },
      { id: 'lens-native', group: t('lens.label'), title: `${t('lens.label')}：${t('lens.native')}`, action: { type: 'lens', value: 'native' } },
      { id: 'lens-all', group: t('lens.label'), title: `${t('lens.label')}：${t('lens.all')}`, action: { type: 'lens', value: 'all' } },
      { id: 'density-brief', group: t('density.label'), title: t('density.brief'), action: { type: 'density', value: 'brief' } },
      { id: 'density-full', group: t('density.label'), title: t('density.full'), action: { type: 'density', value: 'full' } },
      ...THEME_IDS.map((id) => ({
        id: `theme-${id}`,
        group: t('theme.label'),
        title: `${t('theme.label')}：${themeLabels[id]}`,
        subtitle: themeHints[id],
        keywords: `theme ${id}`,
        action: { type: 'theme' as const, value: id },
      })),
      { id: 'action-print', group: 'PDF', title: t('action.print'), keywords: 'pdf print export', action: { type: 'print' } },
      { id: 'action-copy-email', group: 'Contact', title: `${t('action.copyEmail')} (${profile.contacts.email})`, keywords: 'email contact mail', action: { type: 'copy', value: profile.contacts.email } },
      { id: 'action-llms', group: 'AI / API', title: 'llms.txt (AI Agent Markdown Resume)', keywords: 'llms.txt ai markdown', href: '/llms.txt', external: true },
      { id: 'action-json', group: 'AI / API', title: 'resume.json (JSON Resume Schema)', keywords: 'json api ats', href: '/resume.json', external: true },
    ];
  }, [homeUrl, lang, paletteMounted, playUrl, profile.contacts.email, projectPrefix, projects, resumeUrl, t, themeHints, themeLabels, tvUrl]);

  const tvChannels: TvChannel[] = useMemo(() => {
    if (world !== 'tv') return [];
    const tvProjects: readonly Project[] = projects.filter((p) => p.showInResume !== false);
    return [
      ...tvProjects.map((p, i) => ({
        num: `CH-0${i + 1}`,
        slug: p.slug,
        title: p.title[lang].split(' — ')[0],
        tagline: p.tagline[lang],
        status: p.status?.[lang] ?? '',
        tech: p.tech ?? [],
        detailUrl: `${projectPrefix}${p.slug}/`,
        liveUrl: p.links?.live,
        repoUrl: p.links?.repo,
        videoUrl: p.media?.video,
        posterUrl: p.media?.poster,
        accent: TV_ACCENTS[p.slug] ?? '#38bdf8',
      })),
      {
        num: 'CH-00',
        slug: 'signal-test',
        title: lang === 'zh' ? '信号测试台' : 'Test Signal',
        tagline:
          lang === 'zh'
            ? 'SMPTE 彩条信号 · 可随时按遥控器数字键切换作品频道，或在 resume.ts 中为项目接入真实演示视频。'
            : 'SMPTE color bars · Use the remote to surf project channels or attach real demo videos in resume.ts.',
        status: 'STANDBY · 1080P60',
        tech: ['CRT', 'VHS', 'React 19'],
        detailUrl: resumeUrl,
        accent: '#4ade80',
      },
    ];
  }, [lang, projectPrefix, projects, resumeUrl, world]);

  const fullBleed = world === 'overview' || world === 'play' || world === 'tv';
  const isDarkStage = world === 'play' || world === 'tv';
  const altCode = lang === 'zh' ? langCode.en : langCode.zh;

  const ResumePageView = preloaded?.ResumeView ?? LazyResumeView;
  const ProjectPageView = preloaded?.ProjectDetailView ?? LazyProjectDetailView;
  const GameWorldView = preloaded?.ResumeGameWorld ?? LazyResumeGameWorld;
  const TvWorldView = preloaded?.TvWorld ?? LazyTvWorld;

  return (
    <div
      className={`flex min-h-dvh flex-col antialiased ${
        isDarkStage ? 'bg-[#04060b] text-white' : 'bg-bg text-fg'
      }`}
    >
      <a href="#main-content" data-glass-skip="" className="skip-link print:hidden">
        {lang === 'zh' ? '跳到正文' : 'Skip to content'}
      </a>

      <ScrollEnhancements backToTopLabel={lang === 'zh' ? '回到顶部' : 'Back to top'} />
      <HudDecorationsReact />

      {/* 持久化顶部真实 bilalgursen/liquid-glass 控制栏（跨路由零卸载） */}
      <SiteGlassHeader
        lang={lang}
        brandName={profile.name[lang]}
        activePage={world}
        homeUrl={homeUrl}
        altUrl={altUrl}
        altCode={altCode}
        themeLabels={themeLabels}
        themeAriaLabel={t('theme.label')}
        searchLabel={t('action.search')}
        resumeSections={resumeSections}
        darkStage={isDarkStage}
      />

      {/* 全局命令面板（首次触发 ⌘K / 搜索键才按需加载） */}
      {paletteMounted && (
        <Suspense fallback={null}>
          <CommandPalette
            hideTrigger={true}
            autoOpen={true}
            items={commandItems}
            placeholder={
              lang === 'zh'
                ? '搜索项目、技能（如 Rust / Flutter / MCP）、视角或主题…'
                : 'Search projects, skills (Rust / Flutter / MCP), lens or theme…'
            }
            emptyText={lang === 'zh' ? '未找到匹配项' : 'No matching results'}
            triggerLabel={t('action.search')}
          />
        </Suspense>
      )}

      <main
        id="main-content"
        className={`w-full flex-1 print:max-w-none print:py-0 ${
          fullBleed ? '' : 'mx-auto max-w-5xl px-4 pt-20 pb-10 sm:px-6 sm:pt-24 sm:pb-12'
        }`}
      >
        {world === 'overview' && (
          <LandingView
            lang={lang}
            resumeUrl={resumeUrl}
            playUrl={playUrl}
            tvUrl={tvUrl}
            projectPrefix={projectPrefix}
            preloadedWorks={preloaded?.LandingWorks}
          />
        )}

        {world === 'resume' &&
          (preloaded?.ResumeView ? (
            <ResumePageView lang={lang} projectPrefix={projectPrefix} />
          ) : (
            <Suspense fallback={<div className="min-h-[60vh]" />}>
              <ResumePageView lang={lang} projectPrefix={projectPrefix} />
            </Suspense>
          ))}

        {world === 'project' &&
          activeProject &&
          (preloaded?.ProjectDetailView ? (
            <ProjectPageView project={activeProject} lang={lang} resumeUrl={resumeUrl} />
          ) : (
            <Suspense fallback={<div className="min-h-[60vh]" />}>
              <ProjectPageView project={activeProject} lang={lang} resumeUrl={resumeUrl} />
            </Suspense>
          ))}

        {world === 'play' &&
          (preloaded?.ResumeGameWorld ? (
            <GameWorldView lang={lang} homeUrl={homeUrl} resumeUrl={resumeUrl} tvUrl={tvUrl} />
          ) : (
            <Suspense fallback={<div className="min-h-dvh bg-[#040814]" />}>
              <GameWorldView lang={lang} homeUrl={homeUrl} resumeUrl={resumeUrl} tvUrl={tvUrl} />
            </Suspense>
          ))}

        {world === 'tv' &&
          (preloaded?.TvWorld ? (
            <TvWorldView
              lang={lang}
              channels={tvChannels}
              homeUrl={homeUrl}
              playUrl={playUrl}
              resumeUrl={resumeUrl}
            />
          ) : (
            <Suspense fallback={<div className="min-h-dvh bg-[#04060b]" />}>
              <TvWorldView
                lang={lang}
                channels={tvChannels}
                homeUrl={homeUrl}
                playUrl={playUrl}
                resumeUrl={resumeUrl}
              />
            </Suspense>
          ))}

        {(world === 'notFound' || (world === 'project' && !activeProject)) && (
          <div className="mx-auto max-w-lg rounded-2xl border border-line bg-card p-8 text-center">
            <p className="font-mono text-xs text-muted">{route.pathname}</p>
            <p className="mt-3 text-4xl font-bold text-accent">404</p>
            <p className="mt-2 text-sm text-muted">页面不存在 · Page not found</p>
            <div className="no-print mt-6 flex justify-center">
              <GlassButton asChild size="md" material="tinted" className="bg-sky-600 text-white">
                <Link href={homeUrl}>{t('notFound.back')}</Link>
              </GlassButton>
            </div>
          </div>
        )}
      </main>

      {/* 持久化底部真实 bilalgursen/liquid-glass GlassTabBar（跨路由保持 WebGL2 透镜不卸载！） */}
      <SiteGlassDock
        lang={lang}
        activePage={world}
        homeUrl={homeUrl}
        resumeUrl={resumeUrl}
        playUrl={playUrl}
        tvUrl={tvUrl}
        labels={{
          overview: t('nav.overview'),
          resume: t('nav.resume'),
          play: t('nav.play'),
          tv: t('nav.tv'),
        }}
        darkStage={isDarkStage}
      />

      <LazyGlassToaster title={lang === 'zh' ? '提示' : 'Notifications'} />

      <footer
        className={`relative z-10 border-t border-line pt-6 pb-28 print:hidden ${
          isDarkStage ? 'border-white/10 bg-[#05070d] text-white/60' : 'bg-bg'
        }`}
      >
        <div
          className={`mx-auto flex max-w-5xl flex-col gap-2 px-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
            isDarkStage ? 'text-slate-300' : 'text-muted'
          }`}
        >
          <p>
            © {COPYRIGHT_YEAR} {profile.name[lang]} · React 19 + Liquid Glass
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/llms.txt" className="font-mono transition hover:text-accent">
              llms.txt
            </a>
            <a href="/resume.json" className="font-mono transition hover:text-accent">
              resume.json
            </a>
            <a
              href={profile.contacts.github}
              target="_blank"
              rel="me noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition hover:text-accent"
            >
              <SvgIcon name="github" size={14} />
              GitHub
            </a>
            <a
              href={`mailto:${profile.contacts.email}`}
              className="inline-flex items-center gap-1.5 transition hover:text-accent"
            >
              <SvgIcon name="mail" size={14} />
              {profile.contacts.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App({
  initialPath,
  preloaded,
}: {
  initialPath?: string;
  preloaded?: PreloadedRouteComponents;
} = {}) {
  return (
    <RouterProvider initialPath={initialPath}>
      <AppShell preloaded={preloaded} />
    </RouterProvider>
  );
}
