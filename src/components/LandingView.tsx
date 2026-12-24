import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { resume } from '../data/resume';
import wallpaperMeta from '../data/wallpaper.generated.json';
import type { Lang } from '../i18n/ui';
import { useTranslations } from '../i18n/utils';
import LandingHero from './LandingHero';
import type {
  ShowcaseArchiveWork,
  ShowcaseMilestone,
  ShowcaseWork,
} from './LandingWorks';

const LandingWorks = lazy(() => import('./LandingWorks'));
const PaperPlanePortal = lazy(() => import('./PaperPlanePortal'));
const PaperPlaneCursor = lazy(() => import('./PaperPlaneCursor'));

const MAIN_SLUGS = ['woowuagent', 'visionflow', 'kenfutremote', '1panel-client', 'kenfutwork'];

const COVER_META: Record<string, { gradient: string; useDarkLogo?: boolean; tag: string }> = {
  woowuagent: {
    gradient: 'radial-gradient(circle at 25% 20%, #fde68a 0%, #f59e0b 48%, #78350f 100%)',
    tag: 'AI Canvas · Agent',
  },
  visionflow: {
    gradient: 'radial-gradient(circle at 75% 20%, #38bdf8 0%, #1e3a8a 52%, #020617 100%)',
    useDarkLogo: true,
    tag: 'Multimodal SaaS',
  },
  kenfutremote: {
    gradient: 'radial-gradient(circle at 30% 25%, #60a5fa 0%, #3b82f6 42%, #1e1b4b 100%)',
    tag: '144FPS · QUIC',
  },
  '1panel-client': {
    gradient: 'radial-gradient(circle at 30% 20%, #5eead4 0%, #0284c7 55%, #0c4a6e 100%)',
    tag: '5 Platforms · 34 Modules',
  },
  kenfutwork: {
    gradient: 'radial-gradient(circle at 70% 25%, #93c5fd 0%, #2563eb 52%, #172554 100%)',
    tag: 'BYOK · Plugin Kernel',
  },
};

export interface LandingViewProps {
  lang: Lang;
  resumeUrl: string;
  playUrl: string;
  tvUrl: string;
  projectPrefix: string;
}

export default function LandingView({
  lang,
  resumeUrl,
  playUrl,
  tvUrl,
  projectPrefix,
}: LandingViewProps) {
  const t = useTranslations(lang);
  const { profile, projects } = resume;
  const [deferredReady, setDeferredReady] = useState(false);

  // 首屏先渲染 Hero，空闲后再挂载底部传送门与纸飞机（首屏省去 104KB 非首屏块下载）
  useEffect(() => {
    let cancelled = false;
    const enable = () => {
      if (!cancelled) setDeferredReady(true);
    };
    const id =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(enable, { timeout: 900 })
        : window.setTimeout(enable, 450);
    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === 'function' && typeof id === 'number') {
        window.cancelIdleCallback(id);
      } else {
        window.clearTimeout(id);
      }
    };
  }, []);

  // 进入或回到首页时通知 bilalgursen/liquid-glass 引擎立刻同步固定壁纸 GPU 纹理
  useEffect(() => {
    const sync = () => window.dispatchEvent(new Event('glass-wallpaper-ready'));
    sync();
    const id = window.setTimeout(sync, 120);
    return () => {
      window.clearTimeout(id);
      window.dispatchEvent(new Event('glass-wallpaper-ready'));
    };
  }, []);

  const identityTags = useMemo(
    () =>
      lang === 'zh'
        ? ['全栈 / AI 工程师', '开源作者', 'Flutter 多端', 'Rust 原生探索', '福建 · 福州']
        : ['Full-stack & AI', 'Open-source Author', 'Flutter Multi-platform', 'Rust Native', 'Fuzhou, China'],
    [lang],
  );

  const works: ShowcaseWork[] = useMemo(
    () =>
      MAIN_SLUGS.map((slug) => projects.find((p) => p.slug === slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((project) => {
          const meta = COVER_META[project.slug];
          return {
            slug: project.slug,
            title: project.title[lang].split(' — ')[0],
            tagline: project.tagline[lang],
            status: project.status?.[lang] ?? '',
            tracks: project.tracks,
            tech: project.tech ?? [],
            href: `${projectPrefix}${project.slug}/`,
            liveUrl: project.links?.live,
            repoUrl: project.links?.repo,
            logo: project.logo,
            logoDark: project.logoDark,
            useDarkLogo: meta?.useDarkLogo,
            coverGradient: meta?.gradient ?? 'linear-gradient(135deg, #0284c7, #0f172a)',
            coverTag: meta?.tag ?? 'Project',
          };
        }),
    [lang, projectPrefix, projects],
  );

  const archiveWorks: ShowcaseArchiveWork[] = useMemo(
    () =>
      projects
        .filter((p) => !MAIN_SLUGS.includes(p.slug))
        .map((p) => ({
          slug: p.slug,
          title: p.title[lang].split(' — ')[0],
          tagline: p.tagline[lang],
          status: p.status?.[lang] ?? '',
          href: `${projectPrefix}${p.slug}/`,
        })),
    [lang, projectPrefix, projects],
  );

  const milestones: ShowcaseMilestone[] = useMemo(
    () =>
      lang === 'zh'
        ? [
            { id: 'm1', date: '2026.12', title: '开源纯原生远控 KenFutRemote', desc: 'Rust 共享核心 + SwiftUI / WinUI 3 GPU 零拷贝管线，单端口 QUIC + E2EE 串流，探索 144FPS+ 原生远控体验。' },
            { id: 'm2', date: '2026.09', title: 'WoowuAgent 正式商用上线', desc: '主导挖物旗下 AI 创意工作台半年 7 期公开更新，建设 Web/API/Worker/Admin/Desktop/CLI 多应用 Monorepo 与 1,100+ 自动化测试文件。' },
            { id: 'm3', date: '2026.04', title: 'VisionFlow 商业上线', desc: '从 0 到 1 参与跨境电商多模态 AIGC 平台上线，构建异步优先队列、预授权计费模型与多供应商熔断路由。' },
            { id: 'm4', date: '2025.12', title: '开源 KenPanel 五端客户端', desc: '启动 1Panel 第三方开源客户端，按单向依赖划分 34 个业务模块、覆盖 425+ 端点并支持公网 IP 自动脱敏日志。' },
            { id: 'm5', date: '2025.07', title: '首次移动双端完整交付', desc: '接手 Meiiwo 轻社交 App，完成 uniapp 到 Flutter 的架构迁移并完成双端验收交付。' },
          ]
        : [
            { id: 'm1', date: '2026.12', title: 'Open-sourced KenFutRemote', desc: 'Building a pure-native GPU zero-copy remote streaming platform in Rust, SwiftUI & WinUI 3 over single-port QUIC.' },
            { id: 'm2', date: '2026.09', title: 'WoowuAgent Commercial Launch', desc: 'Led 7 public release cycles across Web/API/Worker/Admin/Desktop/CLI with 1,100+ automated test files.' },
            { id: 'm3', date: '2026.04', title: 'VisionFlow Production Launch', desc: 'Shipped a multi-brand e-commerce AIGC SaaS with async priority queues, pre-auth billing and circuit-breaker routing.' },
            { id: 'm4', date: '2025.12', title: 'Open-sourced KenPanel', desc: 'Launched a 5-platform 1Panel ops client structured into 34 single-direction modules and 425+ endpoints.' },
            { id: 'm5', date: '2025.07', title: 'First End-to-End Mobile Ship', desc: 'Migrated Meiiwo from uniapp to Flutter across Android & iOS and completed handover.' },
          ],
    [lang],
  );

  return (
    <>
      {/* 同源构建期必应每日壁纸（z-[1] 位于 z-[2] 的 bilalgursen/liquid-glass 直出壁纸画布之下，0 第三方跳转延迟） */}
      <div
        aria-hidden="true"
        data-glass-skip=""
        className="hero-wallpaper pointer-events-none fixed inset-0 z-[1] overflow-hidden print:hidden"
        style={{
          backgroundColor: '#0f172a',
          backgroundImage: `url("${wallpaperMeta.lqip}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <picture>
          <source
            type="image/avif"
            srcSet="/wallpaper/today-1280.avif 1280w, /wallpaper/today-1920.avif 1920w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/wallpaper/today-1280.webp 1280w, /wallpaper/today-1920.webp 1920w"
            sizes="100vw"
          />
          <img
            data-bing-wallpaper=""
            src="/wallpaper/today-1280.webp"
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            onLoad={() => window.dispatchEvent(new Event('glass-wallpaper-ready'))}
            className="h-full w-full object-cover"
          />
        </picture>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,10,18,0.44) 0%, rgba(10,15,26,0.30) 50%, rgba(6,10,18,0.56) 100%)',
          }}
        />
      </div>

      {/* 第 1、2、3 屏内容层：位于 WebGL2 壁纸玻璃画布（z-[2]）之上平滑滚动 */}
      <div className="landing-over-wallpaper relative z-10 overflow-x-clip">
        <LandingHero
          lang={lang}
          name={profile.name[lang]}
          role={profile.role[lang]}
          openTo={profile.openTo[lang]}
          intro={profile.intro[lang]}
          location={profile.location[lang]}
          graduation={profile.graduation[lang]}
          email={profile.contacts.email}
          githubUrl={profile.contacts.github}
          resumeUrl={resumeUrl}
          metrics={profile.metrics.map((m) => ({
            value: m.value[lang],
            label: m.label[lang],
            detail: m.detail[lang],
          }))}
        />

        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <LandingWorks
            lang={lang}
            email={profile.contacts.email}
            resumeUrl={resumeUrl}
            openResumeLabel={t('landing.openResume')}
            ctaTitle={t('landing.ctaTitle')}
            ctaDesc={t('landing.ctaDesc')}
            identityTags={identityTags}
            works={works}
            archiveWorks={archiveWorks}
            milestones={milestones}
          />
        </Suspense>
      </div>

      {/* 第 4 屏：空闲挂载真实 bilalgursen/liquid-glass 水晶球传送门与纸飞机跟随层 */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
        {deferredReady ? (
          <Suspense fallback={<div className="h-[460px]" />}>
            <PaperPlanePortal lang={lang} playUrl={playUrl} tvUrl={tvUrl} />
          </Suspense>
        ) : (
          <div id="portal" className="h-[460px]" />
        )}
      </div>

      {deferredReady && (
        <Suspense fallback={null}>
          <PaperPlaneCursor playUrl={playUrl} />
        </Suspense>
      )}
    </>
  );
}
