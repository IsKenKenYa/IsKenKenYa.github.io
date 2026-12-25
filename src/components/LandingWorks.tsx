import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { TrackId } from '../data/resume';
import type { Lang } from '../i18n/ui';
import { notify } from '../lib/notify';
import { Link } from '../lib/router';
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from './GlassSecondaryUI';
import { GlassBadge, GlassButton, GlassCard, GlassTabs } from './GlassUI';
import type { LandingCardSurface } from './LandingHero';

const ScheduleInterviewDialog = lazy(() => import('./ScheduleInterviewDialog'));

export interface ShowcaseWork {
  slug: string;
  title: string;
  tagline: string;
  status: string;
  tracks: TrackId[];
  tech: string[];
  href: string;
  liveUrl?: string;
  repoUrl?: string;
  logo?: string;
  logoDark?: string;
  useDarkLogo?: boolean;
  coverGradient: string;
  coverTag: string;
}

export interface ShowcaseArchiveWork {
  slug: string;
  title: string;
  tagline: string;
  status: string;
  href: string;
}

export interface ShowcaseMilestone {
  id: string;
  date: string;
  title: string;
  desc: string;
}

interface Props {
  lang: Lang;
  email: string;
  resumeUrl: string;
  openResumeLabel: string;
  ctaTitle: string;
  ctaDesc: string;
  identityTags: string[];
  works: ShowcaseWork[];
  archiveWorks: ShowcaseArchiveWork[];
  milestones: ShowcaseMilestone[];
}

const TAB_ICON = {
  'data-glass-skip': '',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function ArrowUpRightSvgIcon() {
  return (
    <svg {...TAB_ICON}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function AllTrackIcon() {
  return (
    <svg {...TAB_ICON}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function SparkTrackIcon() {
  return (
    <svg {...TAB_ICON}>
      <path d="M12 3 14.4 9.6 21 12 14.4 14.4 12 21 9.6 14.4 3 12 9.6 9.6 12 3Z" />
    </svg>
  );
}

function WebTrackIcon() {
  return (
    <svg {...TAB_ICON}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z" />
    </svg>
  );
}

function NativeTrackIcon() {
  return (
    <svg {...TAB_ICON}>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  );
}

/**
 * 首页第 2、3 屏（代表作品 + 关于我与折腾足迹）按需可见水合岛（client:visible）：
 * 滚近再拉取 GlassAccordion / GlassDialog 等代码并初始化下方 WebGL2 玻璃卡，避免首屏同时初始化 30+ 折射宿主的卡顿。
 */
export default function LandingWorks({
  lang,
  email,
  resumeUrl,
  openResumeLabel,
  ctaTitle,
  ctaDesc,
  identityTags,
  works,
  archiveWorks,
  milestones,
}: Props) {
  const [cardSurface, setCardSurface] = useState<LandingCardSurface>('frosted');
  const [track, setTrack] = useState<'all' | TrackId>('all');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [openMilestones, setOpenMilestones] = useState<string[]>(() =>
    milestones[0]?.id ? [milestones[0].id] : [],
  );
  const aboutAnchorRef = useRef<HTMLDivElement>(null);
  const [aboutReady, setAboutReady] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#about' || window.location.hash === '#portal';
  });

  useEffect(() => {
    if (aboutReady || !aboutAnchorRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setAboutReady(true);
          io.disconnect();
        }
      },
      { rootMargin: '40px 0px' },
    );
    io.observe(aboutAnchorRef.current);
    return () => io.disconnect();
  }, [aboutReady]);

  useEffect(() => {
    const initial = document.documentElement.dataset.glassSurface as LandingCardSurface | undefined;
    if (initial === 'frosted' || initial === 'clear' || initial === 'hybrid') {
      setCardSurface(initial);
    }
    const onSurface = (e: Event) => {
      const next = (e as CustomEvent<LandingCardSurface>).detail;
      if (next === 'frosted' || next === 'clear' || next === 'hybrid') setCardSurface(next);
    };
    window.addEventListener('glass-surface-change', onSurface);
    return () => window.removeEventListener('glass-surface-change', onSurface);
  }, []);

  const filteredWorks = track === 'all' ? works : works.filter((w) => w.tracks.includes(track));

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      notify.success(lang === 'zh' ? '邮箱已复制' : 'Email Copied', {
        description: email,
      });
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <>
      {/* 第 2 屏：代表作品画廊（外层容器持久持有 #works 锚点，Suspense 加载期间不断链） */}
      <section className="relative z-10 w-full px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div>
              <p className="landing-section-eyebrow font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                SELECTED WORKS
              </p>
              <h2 className="landing-section-heading mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                {lang === 'zh' ? '我的代表作品' : 'Featured Works'}
              </h2>
            </div>

            <GlassTabs
              aria-label={lang === 'zh' ? '按方向筛选作品' : 'Filter Works by Track'}
              size="lg"
              value={track}
              onValueChange={(v) => setTrack(v as 'all' | TrackId)}
              options={[
                { value: 'all', label: lang === 'zh' ? '全部' : 'All', icon: <AllTrackIcon /> },
                { value: 'ai', label: 'AI Agent', icon: <SparkTrackIcon /> },
                { value: 'fullstack', label: lang === 'zh' ? '全栈 Web' : 'Full-stack', icon: <WebTrackIcon /> },
                { value: 'native', label: lang === 'zh' ? '跨端原生' : 'Native', icon: <NativeTrackIcon /> },
              ]}
            />
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWorks.map((project, idx) => (
              <div key={project.slug} className="relative flex">
                {idx === 0 && (
                  <GlassBadge className="absolute -top-2.5 right-3 z-20 bg-sky-500 text-white">
                    2026
                  </GlassBadge>
                )}
                <GlassCard
                  surface={cardSurface}
                  adaptive={false}
                  className="group flex w-full flex-col overflow-hidden"
                >
                <div
                  className="relative flex aspect-video items-center justify-center overflow-hidden"
                  style={{ background: project.coverGradient }}
                >
                  <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 p-3.5 shadow-lg transition-transform duration-300 group-hover:scale-105">
                    {project.logo ? (
                      <img
                        src={project.useDarkLogo && project.logoDark ? project.logoDark : project.logo}
                        alt=""
                        width={52}
                        height={52}
                        className="h-full w-full object-contain"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="text-lg font-bold text-slate-900">{project.title.slice(0, 2)}</span>
                    )}
                  </div>
                  <span className="absolute top-3 left-3 rounded-full bg-black/68 px-2.5 py-0.5 text-[10px] font-medium text-white">
                    {project.coverTag}
                  </span>
                </div>

                <div
                  className={`flex flex-1 flex-col justify-between p-5 ${
                    cardSurface === 'clear'
                      ? 'text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]'
                      : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold tracking-tight">{project.title}</h3>
                      <span className="shrink-0 font-mono text-[10px] opacity-80">{project.status}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 opacity-85">{project.tagline}</p>

                    <ul className="mt-3.5 flex flex-wrap gap-1.5">
                      {project.tech.slice(0, 4).map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-current/15 bg-current/8 px-2.5 py-0.5 font-mono text-[10px] font-medium"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 [text-shadow:none]">
                    <GlassButton
                      asChild
                      size="sm"
                      material="tinted"
                      icon={<ArrowUpRightSvgIcon />}
                      className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    >
                      <Link href={project.href}>
                        {lang === 'zh' ? '查看详情' : 'Case Study'}
                      </Link>
                    </GlassButton>
                    {project.liveUrl && (
                      <GlassButton
                        asChild
                        size="sm"
                        material="tinted"
                        className="bg-sky-600 text-white"
                      >
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                          {lang === 'zh' ? '在线体验' : 'Live'}
                        </a>
                      </GlassButton>
                    )}
                    {!project.liveUrl && project.repoUrl && (
                      <GlassButton
                        asChild
                        size="sm"
                        material="tinted"
                        className="bg-slate-800 text-white dark:bg-slate-700"
                      >
                        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                          GitHub
                        </a>
                      </GlassButton>
                    )}
                  </div>
                </div>
              </GlassCard>
              </div>
            ))}

            <GlassCard
              surface={cardSurface}
              adaptive={false}
              className="flex flex-col items-center justify-center p-7 text-center"
            >
              <div
                className={`flex flex-col items-center ${
                  cardSurface === 'clear'
                    ? 'text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]'
                    : ''
                }`}
              >
                <p className="font-mono text-[11px] tracking-widest opacity-80 uppercase">ARCHIVE</p>
                <h3 className="mt-2 text-lg font-bold">
                  {lang === 'zh' ? '其他与实验作品' : 'More & Experiments'}
                </h3>
                <p className="mt-1.5 max-w-xs text-xs leading-5 opacity-85">
                  {lang === 'zh'
                    ? `查看其余 ${archiveWorks.length} 个早期交付与开源探索项目`
                    : `Explore ${archiveWorks.length} archived & experimental projects`}
                </p>
              </div>

              <div className="mt-6 [text-shadow:none]">
                <GlassDialog>
                  <GlassDialogTrigger
                    size="md"
                    material="tinted"
                    className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  >
                    {lang === 'zh' ? '展开项目档案' : 'Open Archive'}
                  </GlassDialogTrigger>
                  <GlassDialogContent className="w-[min(34rem,calc(100vw-2rem))]">
                    <GlassDialogTitle>
                      {lang === 'zh' ? '其他与实验作品' : 'More & Experimental Works'}
                    </GlassDialogTitle>
                    <GlassDialogDescription>
                      {lang === 'zh'
                        ? '早期交付、发行版维护与个人探索项目合集。'
                        : 'Early deliveries, maintained distributions and technical explorations.'}
                    </GlassDialogDescription>
                    <div className="mt-2 grid max-h-[48vh] min-h-0 gap-2.5 overflow-y-auto pr-1">
                      {archiveWorks.map((work) => (
                        <Link
                          key={work.slug}
                          href={work.href}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-current/12 bg-current/6 px-4 py-3 text-left transition hover:bg-current/12"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{work.title}</p>
                            <p className="mt-0.5 line-clamp-1 text-xs opacity-80">{work.tagline}</p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] opacity-75">{work.status}</span>
                        </Link>
                      ))}
                    </div>
                    <GlassDialogFooter>
                      <GlassDialogClose variant="solid">
                        {lang === 'zh' ? '关闭' : 'Close'}
                      </GlassDialogClose>
                    </GlassDialogFooter>
                  </GlassDialogContent>
                </GlassDialog>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 第 3 屏：关于我与折腾足迹（继续滚近再挂载，外层容器持久持有 #about 锚点） */}
      <div ref={aboutAnchorRef} id="about" className="relative z-10 min-h-[520px] w-full">
      {aboutReady && (
      <section className="relative z-10 w-full px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <GlassCard
            surface={cardSurface}
            adaptive={false}
            className="rounded-[32px] p-6 sm:p-8"
          >
            <div
              className={
                cardSurface === 'clear'
                  ? 'text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]'
                  : ''
              }
            >
              <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                ABOUT ME
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                {lang === 'zh' ? '关于我与工程习惯' : 'About & Craft'}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {identityTags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-current/15 bg-current/8 px-3 py-1 text-xs font-medium"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
              <div className="mt-5 space-y-3 text-sm leading-7 opacity-85">
                {lang === 'zh' ? (
                  <>
                    <p>我是啃啃，常驻福州的全栈与 AI 应用开发者。</p>
                    <p>
                      白天的重心在商业级 AI 创作平台的架构演进，业余喜欢做跨平台运维客户端和纯原生远控串流工具——比起概念堆砌，更在意模块边界清晰、首帧瞬时响应与真正顺手的体验。
                    </p>
                  </>
                ) : (
                  <>
                    <p>I’m Ken, a full-stack and AI application developer based in Fuzhou, China.</p>
                    <p>
                      By day I architect commercial AI creative platforms; on the side I build cross-platform ops tools and pure-native GPU streaming software focused on crisp boundaries and zero-lag responsiveness.
                    </p>
                  </>
                )}
              </div>

              <div className="mt-6 border-t border-current/15 pt-5">
                <h3 className="text-base font-bold">{ctaTitle}</h3>
                <p className="mt-1 text-xs leading-5 opacity-85">{ctaDesc}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5 [text-shadow:none]">
                  <GlassButton
                    asChild
                    size="md"
                    material="tinted"
                    className="bg-sky-600 text-white"
                  >
                    <Link href={resumeUrl}>{openResumeLabel}</Link>
                  </GlassButton>
                  <GlassButton
                    size="md"
                    material="tinted"
                    className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    onClick={copyEmail}
                  >
                    {email}
                  </GlassButton>
                  <GlassButton size="md" onClick={() => setScheduleOpen(true)}>
                    {lang === 'zh' ? '预约沟通' : 'Schedule Chat'}
                  </GlassButton>
                </div>
              </div>
            </div>
          </GlassCard>

          <div>
            <div className="mb-4 px-1">
              <p className="landing-section-eyebrow font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                MILESTONES
              </p>
              <h2 className="landing-section-heading mt-1 text-2xl font-bold tracking-tight">
                {lang === 'zh' ? '折腾足迹' : 'Milestones'}
              </h2>
            </div>

            <GlassAccordion
              variant="tiles"
              value={openMilestones}
              onValueChange={setOpenMilestones}
            >
              {milestones.map((item) => (
                <GlassAccordionItem key={item.id} value={item.id}>
                  <GlassAccordionTrigger>
                    <span className="flex items-center gap-3 text-left">
                      <span className="font-mono text-xs font-semibold text-accent">{item.date}</span>
                      <span>{item.title}</span>
                    </span>
                  </GlassAccordionTrigger>
                  <GlassAccordionContent>{item.desc}</GlassAccordionContent>
                </GlassAccordionItem>
              ))}
            </GlassAccordion>
          </div>
        </div>
      </section>
      )}
      </div>

      {scheduleOpen && (
        <Suspense fallback={null}>
          <ScheduleInterviewDialog
            lang={lang}
            email={email}
            open={scheduleOpen}
            onOpenChange={setScheduleOpen}
          />
        </Suspense>
      )}
    </>
  );
}
