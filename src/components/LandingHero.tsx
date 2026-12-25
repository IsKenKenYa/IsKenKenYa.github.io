import { useEffect, useState } from 'react';
import type { Lang } from '../i18n/ui';
import {
  isLiquidGlassTheme,
  loadLiquidGlassKit,
  preloadLiquidGlassKit,
  probeHardwareWebGL2Async,
  useIsLiquidGlassTheme,
} from '../lib/liquid-glass-theme';
import { notify } from '../lib/notify';
import { Link } from '../lib/router';
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassCard,
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
  GlassTabs,
} from './GlassUI';
import { applyTheme } from './ThemeToggle';

export type LandingCardSurface = 'frosted' | 'clear' | 'hybrid';

export interface ShowcaseMetric {
  value: string;
  label: string;
  detail: string;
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
  onExploreWorks?: () => void;
  metrics: ShowcaseMetric[];
}

const ICON_SVG = {
  'data-glass-skip': '',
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
    <svg data-glass-skip="" viewBox="0 0 24 24" fill="currentColor">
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

export default function LandingHero({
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
  onExploreWorks,
  metrics,
}: Props) {
  const [cardSurface, setCardSurface] = useState<LandingCardSurface>('frosted');
  const liquidActive = useIsLiquidGlassTheme();
  const [glassSelected, setGlassSelected] = useState<boolean>(() => isLiquidGlassTheme());
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const sync = () => setGlassSelected(isLiquidGlassTheme());
    sync();
    window.addEventListener('resume-theme-change', sync);
    return () => window.removeEventListener('resume-theme-change', sync);
  }, []);

  const handleSurfaceChange = (next: string) => {
    const val = next as LandingCardSurface;
    setCardSurface(val);
    document.documentElement.dataset.glassSurface = val;
    window.dispatchEvent(
      new CustomEvent<LandingCardSurface>('glass-surface-change', { detail: val }),
    );
    const alreadyGlass = document.documentElement.dataset.theme === 'glass';
    if (!alreadyGlass) {
      applyTheme('glass');
      setGlassSelected(true);
    }
    // 异步探测硬件 WebGL2：先完成本帧点击反馈与 CSS 材质切换，再按硬件能力无缝升级 WebGL2 实时折射
    void probeHardwareWebGL2Async().then((hw) => {
      if (!hw) {
        setWebglReady(false);
        if (!alreadyGlass) {
          notify(
            lang === 'zh'
              ? '已启用轻量 CSS 液态玻璃（支持磨砂 / 清透 / 混合切换，无硬件加速也能流畅浏览）'
              : 'Enabled fast CSS Liquid Glass (supports frosted / clear / hybrid without GPU acceleration)',
          );
        }
        return;
      }
      void loadLiquidGlassKit().then((kit) => {
        const supported = Boolean(kit.getGlassEngine());
        setWebglReady(supported);
        if (!alreadyGlass) {
          notify(
            supported
              ? lang === 'zh'
                ? '已开启硬件加速 WebGL2 液态玻璃'
                : 'Enabled Hardware WebGL2 Liquid Glass'
              : lang === 'zh'
                ? '已启用轻量 CSS 液态玻璃'
                : 'Enabled Fast CSS Liquid Glass',
          );
        }
      });
    });
  };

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
    <section className="hero-surface relative flex min-h-[calc(100dvh+16px)] w-full items-center px-4 pt-24 pb-24 sm:px-6">
      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.28fr_1fr] lg:items-center">
        {/* 左侧：直接悬浮于必应壁纸上的排版 + 官方原版液态玻璃操作按钮 */}
        <div className="hero-copy">
          <div className="hero-status-pill inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span>{openTo}</span>
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
            {lang === 'zh' ? `你好，我是${name}` : `Hi, I'm ${name}`}
          </h1>
          <p className="hero-accent mt-3 text-lg font-semibold sm:text-xl">{role}</p>
          <p className="mt-4 max-w-xl text-sm leading-7 opacity-90 sm:text-base">{intro}</p>

          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium opacity-80 sm:text-sm">
            <li>{location}</li>
            <li>·</li>
            <li>{graduation}</li>
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              icon={<ResumeDocIcon />}
              iconPosition="start"
              className="bg-sky-600 text-white"
            >
              <Link href={resumeUrl}>
                {lang === 'zh' ? '标准简历 / PDF' : 'Resume / PDF'}
              </Link>
            </GlassButton>

            <GlassButton asChild size="lg" icon={<ArrowDownIcon />} iconPosition="end">
              <a href="#works" onClick={onExploreWorks}>
                {lang === 'zh' ? '看看作品' : 'Explore Works'}
              </a>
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
              <GlassPopoverTrigger
                aria-label={lang === 'zh' ? '扫码分享' : 'QR Codes'}
                className="w-12 !px-0"
              >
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
                    <img src="/qr/site.svg" alt="Portfolio QR" width={104} height={104} loading="lazy" className="size-24" />
                    <span className="mt-1.5 text-[11px] font-semibold">
                      {lang === 'zh' ? '个人主页' : 'Portfolio'}
                    </span>
                  </div>
                  <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 text-center text-slate-900">
                    <img src="/qr/resume.svg" alt="Resume QR" width={104} height={104} loading="lazy" className="size-24" />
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
        </div>

        {/* 右侧：原版 GlassCard 小组件矩阵与材质切换 */}
        <div className="relative flex flex-col gap-4">
          <dl className="relative grid grid-cols-2 gap-3.5">
            {metrics.map((metric, i) => (
              <GlassCard
                key={metric.label}
                surface={cardSurface}
                adaptive={false}
                className="relative p-5"
              >
                {i === 0 && (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-sky-500 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white shadow-sm">
                    2026
                  </span>
                )}
                <div
                  className={
                    cardSurface === 'clear'
                      ? 'text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.52)]'
                      : ''
                  }
                >
                  <dt className="text-xs font-medium opacity-85">{metric.label}</dt>
                  <dd className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{metric.value}</dd>
                  <dd className="mt-1.5 text-[11px] leading-4 opacity-85">{metric.detail}</dd>
                </div>
              </GlassCard>
            ))}
          </dl>

          <GlassCard
            surface={cardSurface}
            adaptive={false}
            onPointerEnter={preloadLiquidGlassKit}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div
              className={`min-w-0 ${
                cardSurface === 'clear'
                  ? 'text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]'
                  : ''
              }`}
            >
              <p className="text-xs font-semibold">
                {lang === 'zh' ? '液态玻璃卡片材质' : 'Liquid Glass Card Surface'}
              </p>
              <p className="text-[11px] opacity-85">
                {liquidActive && webglReady
                  ? lang === 'zh'
                    ? '固定壁纸实时折射已开启 · 切换官方卡片材质'
                    : 'Live fixed-wallpaper refraction active'
                  : glassSelected
                    ? lang === 'zh'
                      ? '轻量 CSS 液态玻璃已开启（无硬件加速）· 可切换磨砂 / 清透 / 混合'
                      : 'Fast CSS Liquid Glass active · frosted / clear / hybrid'
                    : lang === 'zh'
                      ? '当前纯净毛玻璃 · 点选任意材质启用液态玻璃'
                      : 'Pure frosted CSS now · click any mode to enable Liquid Glass'}
              </p>
            </div>
            <GlassTabs
              aria-label={lang === 'zh' ? '玻璃卡片材质' : 'Glass Card Surface'}
              size="sm"
              value={glassSelected ? cardSurface : null}
              onValueChange={handleSurfaceChange}
              options={[
                { value: 'frosted', label: lang === 'zh' ? '磨砂' : 'Frosted' },
                { value: 'clear', label: lang === 'zh' ? '清透' : 'Clear' },
                { value: 'hybrid', label: lang === 'zh' ? '混合' : 'Hybrid' },
              ]}
            />
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
