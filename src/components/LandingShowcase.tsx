import { useState } from 'react';
import type { Lang } from '../i18n/ui';
import type { TrackId } from '../data/resume';
import PaperPlanePortal from './PaperPlanePortal';
import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassCard,
  GlassSurfaceProvider,
  GlassTabs,
  type GlassSurface,
} from './liquid-glass';
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from './liquid-glass/glass-accordion';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from './liquid-glass/glass-dialog';
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from './liquid-glass/glass-popover';
import { toast } from './liquid-glass/glass-toast';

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

export interface ShowcaseMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ShowcaseMilestone {
  id: string;
  date: string;
  title: string;
  desc: string;
}

interface Props {
  lang: Lang;
  name: string;
  role: string;
  openTo: string;
  intro: string;
  location: string;
  graduation: string;
  email: string;
  githubUrl: string;
  resumeUrl: string;
  playUrl: string;
  tvUrl: string;
  openResumeLabel: string;
  ctaTitle: string;
  ctaDesc: string;
  identityTags: string[];
  metrics: ShowcaseMetric[];
  works: ShowcaseWork[];
  archiveWorks: ShowcaseArchiveWork[];
  milestones: ShowcaseMilestone[];
}

const ICON_SVG = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function ResumeDocIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </svg>
  );
}

function GithubSvgIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function MailSvgIcon() {
  return (
    <svg {...ICON_SVG}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function QrSvgIcon() {
  return (
    <svg {...ICON_SVG}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM19 14h2v2M14 19h2v2M19 19h2v2" />
    </svg>
  );
}

function ArrowUpRightSvgIcon() {
  return (
    <svg {...ICON_SVG}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

/**
 * 首页全套 bilalgursen/liquid-glass 交互展示岛：
 * 统一受 GlassSurfaceProvider 调控材质（liquid / hybrid / frosted），
 * 在全屏必应每日壁纸与彩光背景之上呈现真实 WebGL2 光学折射。
 */
export default function LandingShowcase({
  lang,
  name,
  role,
  openTo,
  intro,
  location,
  graduation,
  email,
  githubUrl,
  resumeUrl,
  playUrl,
  tvUrl,
  openResumeLabel,
  ctaTitle,
  ctaDesc,
  identityTags,
  metrics,
  works,
  archiveWorks,
  milestones,
}: Props) {
  const [surface, setSurface] = useState<GlassSurface>('liquid');
  const [track, setTrack] = useState<'all' | TrackId>('all');

  const filteredWorks = track === 'all' ? works : works.filter((w) => w.tracks.includes(track));

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success(lang === 'zh' ? '邮箱已复制' : 'Email Copied', {
        description: email,
      });
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <GlassSurfaceProvider surface={surface}>
      {/* 第 1 屏：全屏壁纸上的液态玻璃首屏（身份 + 指标玻璃组件 + 实时光学材质切换） */}
      <section className="hero-surface relative flex min-h-dvh w-full items-center px-4 pt-24 pb-24 sm:px-6">
        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-7 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          {/* 左侧主玻璃介绍卡 */}
          <GlassCard
            surface={surface === 'liquid' ? 'frosted' : surface}
            tintAmount="default"
            className="relative rounded-[32px] p-6 sm:p-9"
          >
            <GlassBadge className="absolute -top-2.5 right-7 bg-sky-500 text-white">Live</GlassBadge>

            <div className="inline-flex items-center gap-2 rounded-full border border-current/15 bg-current/8 px-3.5 py-1 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>{openTo}</span>
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
              {lang === 'zh' ? `你好，我是${name}` : `Hi, I'm ${name}`}
            </h1>
            <p className="mt-3 text-lg font-semibold text-accent sm:text-xl">{role}</p>
            <p className="mt-4 max-w-xl text-sm leading-7 opacity-85 sm:text-base">{intro}</p>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium opacity-75 sm:text-sm">
              <li>{location}</li>
              <li>·</li>
              <li>{graduation}</li>
            </ul>

            {/* 统一 48px (size="lg") 液态玻璃主操作行 */}
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <GlassButton
                asChild
                size="lg"
                material="tinted"
                icon={<ResumeDocIcon />}
                iconPosition="start"
                className="bg-sky-600 text-white"
              >
                <a href={resumeUrl}>{lang === 'zh' ? '标准简历 / PDF' : 'Resume / PDF'}</a>
              </GlassButton>

              <GlassButton
                asChild
                size="lg"
                icon={<ArrowDownIcon />}
                iconPosition="end"
              >
                <a href="#works">{lang === 'zh' ? '看看作品' : 'Explore Works'}</a>
              </GlassButton>

              <GlassButtonGroup size="lg" aria-label={lang === 'zh' ? '快捷联系' : 'Quick Contact'}>
                <GlassButtonGroupItem asChild aria-label="GitHub">
                  <a href={githubUrl} target="_blank" rel="me noopener noreferrer">
                    <GithubSvgIcon />
                  </a>
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  reveal={lang === 'zh' ? '复制邮箱' : 'Copy Email'}
                  aria-label={email}
                  onClick={copyEmail}
                >
                  <MailSvgIcon />
                </GlassButtonGroupItem>
              </GlassButtonGroup>

              <GlassPopover from="bottom">
                <GlassPopoverTrigger aria-label={lang === 'zh' ? '扫码分享' : 'QR Codes'} className="w-12 !px-0">
                  <QrSvgIcon />
                </GlassPopoverTrigger>
                <GlassPopoverContent over="edge" side="top" className="w-72">
                  <GlassPopoverTitle>
                    {lang === 'zh' ? '微信 / 手机扫码直达' : 'Scan on Mobile'}
                  </GlassPopoverTitle>
                  <GlassPopoverDescription>
                    {lang === 'zh'
                      ? '导出 PDF 简历时也会自动在页眉附带二维码。'
                      : 'Exported PDF resumes automatically embed this QR code.'}
                  </GlassPopoverDescription>
                  <div className="my-3 grid grid-cols-2 gap-3">
                    <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 text-center text-slate-900">
                      <img src="/qr/site.svg" alt="Portfolio QR" width={104} height={104} className="size-24" />
                      <span className="mt-1.5 text-[11px] font-semibold">
                        {lang === 'zh' ? '个人主页' : 'Portfolio'}
                      </span>
                    </div>
                    <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 text-center text-slate-900">
                      <img src="/qr/resume.svg" alt="Resume QR" width={104} height={104} className="size-24" />
                      <span className="mt-1.5 text-[11px] font-semibold">
                        {lang === 'zh' ? '标准简历' : 'Resume'}
                      </span>
                    </div>
                  </div>
                  <GlassPopoverClose variant="solid" className="w-full">
                    {lang === 'zh' ? '关闭' : 'Done'}
                  </GlassPopoverClose>
                </GlassPopoverContent>
              </GlassPopover>
            </div>
          </GlassCard>

          {/* 右侧：Apple 桌面小组件式 GlassCard 矩阵 + 实时玻璃材质切换器 */}
          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-2 gap-3.5">
              {metrics.map((metric) => (
                <GlassCard
                  key={metric.label}
                  surface={surface === 'liquid' ? 'frosted' : surface}
                  className="rounded-[28px] p-5"
                >
                  <dt className="text-xs font-medium opacity-70">{metric.label}</dt>
                  <dd className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{metric.value}</dd>
                  <dd className="mt-1.5 text-[11px] leading-4 opacity-70">{metric.detail}</dd>
                </GlassCard>
              ))}
            </dl>

            {/* 实时体验 bilalgursen/liquid-glass 三种光学材质 */}
            <GlassCard surface="frosted" className="flex flex-col gap-3 rounded-[28px] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold">
                  {lang === 'zh' ? 'WebGL2 光学材质切换' : 'WebGL2 Glass Optics'}
                </p>
                <p className="text-[11px] opacity-70">
                  {lang === 'zh' ? '拖拽下方透镜对比真实折射' : 'Drag the lens to switch optics'}
                </p>
              </div>
              <GlassTabs
                aria-label={lang === 'zh' ? '玻璃光学材质' : 'Glass Surface Optics'}
                size="sm"
                value={surface}
                onValueChange={(v) => setSurface(v as GlassSurface)}
                options={[
                  { value: 'liquid', label: lang === 'zh' ? '清透' : 'Liquid' },
                  { value: 'hybrid', label: lang === 'zh' ? '混合' : 'Hybrid' },
                  { value: 'frosted', label: lang === 'zh' ? '磨砂' : 'Frosted' },
                ]}
              />
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 第 2 屏：代表作品画廊（GlassTabs 透镜筛选 + GlassCard 作品卡 + GlassDialog 更多实验作品） */}
      <section id="works" className="relative z-10 w-full px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                SELECTED WORKS
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                {lang === 'zh' ? '我的代表作品' : 'Featured Works'}
              </h2>
            </div>

            <GlassTabs
              aria-label={lang === 'zh' ? '按方向筛选作品' : 'Filter Works by Track'}
              size="md"
              value={track}
              onValueChange={(v) => setTrack(v as 'all' | TrackId)}
              options={[
                { value: 'all', label: lang === 'zh' ? '全部' : 'All' },
                { value: 'ai', label: 'AI Agent' },
                { value: 'fullstack', label: lang === 'zh' ? '全栈 Web' : 'Full-stack' },
                { value: 'native', label: lang === 'zh' ? '跨端原生' : 'Native' },
              ]}
            />
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWorks.map((project) => (
              <GlassCard
                key={project.slug}
                surface={surface === 'liquid' ? 'frosted' : surface}
                className="group flex flex-col overflow-hidden rounded-[28px]"
              >
                {/* 满铺品牌封面 */}
                <div
                  className="relative flex aspect-video items-center justify-center overflow-hidden"
                  style={{ background: project.coverGradient }}
                >
                  <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 p-3.5 shadow-lg transition-transform duration-300 group-hover:scale-105">
                    {project.logo ? (
                      <img
                        src={project.useDarkLogo && project.logoDark ? project.logoDark : project.logo}
                        alt=""
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-lg font-bold text-slate-900">{project.title.slice(0, 2)}</span>
                    )}
                  </div>
                  <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                    {project.coverTag}
                  </span>
                </div>

                {/* 作品信息与液态玻璃操作按钮 */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold tracking-tight">{project.title}</h3>
                      <span className="shrink-0 font-mono text-[10px] opacity-65">{project.status}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 opacity-80">{project.tagline}</p>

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

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <GlassButton asChild size="sm" icon={<ArrowUpRightSvgIcon />}>
                      <a href={project.href}>{lang === 'zh' ? '查看详情' : 'Case Study'}</a>
                    </GlassButton>
                    {project.liveUrl && (
                      <GlassButton asChild size="sm" material="tinted" className="bg-sky-600 text-white">
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                          {lang === 'zh' ? '在线体验' : 'Live'}
                        </a>
                      </GlassButton>
                    )}
                    {!project.liveUrl && project.repoUrl && (
                      <GlassButton asChild size="sm">
                        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                          GitHub
                        </a>
                      </GlassButton>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}

            {/* 更多实验与早期作品：真实 GlassDialog 弹窗 */}
            <GlassCard
              surface={surface === 'liquid' ? 'frosted' : surface}
              className="flex flex-col items-center justify-center rounded-[28px] p-7 text-center"
            >
              <p className="font-mono text-[11px] tracking-widest opacity-65 uppercase">ARCHIVE</p>
              <h3 className="mt-2 text-lg font-bold">
                {lang === 'zh' ? '其他与实验作品' : 'More & Experiments'}
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-5 opacity-75">
                {lang === 'zh'
                  ? `查看其余 ${archiveWorks.length} 个早期交付与开源探索项目`
                  : `Explore ${archiveWorks.length} archived & experimental projects`}
              </p>

              <div className="mt-6">
                <GlassDialog>
                  <GlassDialogTrigger size="md">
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
                        <a
                          key={work.slug}
                          href={work.href}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-current/12 bg-current/6 px-4 py-3 text-left transition hover:bg-current/12"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{work.title}</p>
                            <p className="mt-0.5 line-clamp-1 text-xs opacity-70">{work.tagline}</p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] opacity-65">{work.status}</span>
                        </a>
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

      {/* 第 3 屏：关于我与折腾足迹（GlassCard + 真实 GlassAccordion 分裂玻璃瓷砖） */}
      <section id="about" className="relative z-10 w-full px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <GlassCard
            surface={surface === 'liquid' ? 'frosted' : surface}
            className="rounded-[32px] p-6 sm:p-8"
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

            <div className="mt-6 border-t border-current/12 pt-5">
              <h3 className="text-base font-bold">{ctaTitle}</h3>
              <p className="mt-1 text-xs leading-5 opacity-75">{ctaDesc}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <GlassButton asChild size="md" material="tinted" className="bg-sky-600 text-white">
                  <a href={resumeUrl}>{openResumeLabel}</a>
                </GlassButton>
                <GlassButton size="md" onClick={copyEmail}>
                  {email}
                </GlassButton>
              </div>
            </div>
          </GlassCard>

          <div>
            <div className="mb-4 px-1">
              <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                MILESTONES
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                {lang === 'zh' ? '折腾足迹' : 'Milestones'}
              </h2>
            </div>

            <GlassAccordion variant="tiles" defaultValue={[milestones[0]?.id ?? 'm0']}>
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

      {/* 第 4 屏：纸飞机 + 底部真实液态玻璃水晶球传送门 */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
        <PaperPlanePortal lang={lang} playUrl={playUrl} tvUrl={tvUrl} />
      </div>
    </GlassSurfaceProvider>
  );
}
