import { useState } from 'react';
import type { Lang } from '../i18n/ui';
import { notify } from '../lib/notify';
import { Link } from '../lib/router';
import { applyTheme } from './ThemeToggle';
import { GlassButton } from './liquid-glass/glass-button';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from './liquid-glass/glass-button-group';
import { GlassCard, type GlassCardProps } from './liquid-glass/glass-card';
import { getGlassEngine } from './liquid-glass/engine';
import { useLiquidGlassEnabled } from './liquid-glass/glass-layer';
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from './liquid-glass/glass-popover';
import { GlassSurfaceProvider, type GlassSurface } from './liquid-glass/glass-surface';
import { GlassTabs } from './liquid-glass/glass-tabs';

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
  metrics: ShowcaseMetric[];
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

/**
 * 首页首屏独立水合岛（client:load）：
 * - 左侧主标题与操作按钮直接悬浮在满屏必应摄影壁纸之上（避免玻璃套玻璃），所有透明液态按钮真实弯曲壁纸画面；
 * - 右侧 4 张 Apple 桌面小组件风 GlassCard 与光学材质切换器与壁纸随屏同移，滚动期间零重拍满帧运行。
 */
const LIQUID_WALLPAPER_OPTICS: NonNullable<GlassCardProps['optics']> = {
  bendMode: 'bezel',
  refraction: 1.75,
  dispersion: 0.55,
  rimShine: 0.85,
  frostMix: 0.55,
  saturation: 1.45,
  light: 0.95,
  rim: 1.25,
  fresnel: 1.2,
  cursorLight: true,
  borderColor: '#ffffff',
  borderAlpha: 0.36,
  borderWidth: 1,
  dark: {
    tint: 0.24,
    tintColor: '#0a101d',
    borderColor: '#ffffff',
    borderAlpha: 0.34,
  },
};

/** 首页固定壁纸玻璃卡片的三档光学预设：清透（3D 棱面折射与色散）/ 混合（轻磨砂追踪高光）/ 磨砂（柔雾阅读） */
export function getWallpaperCardProps(
  surface: GlassSurface,
): Pick<GlassCardProps, 'surface' | 'tint' | 'blur' | 'tintAmount' | 'optics'> {
  if (surface === 'liquid') {
    return {
      surface: 'liquid',
      tint: 0.24,
      blur: 1.8,
      optics: LIQUID_WALLPAPER_OPTICS,
    };
  }
  if (surface === 'hybrid') {
    return {
      surface: 'hybrid',
      tintAmount: 0.14,
    };
  }
  return {
    surface: 'frosted',
    tintAmount: 0.4,
  };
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
  metrics,
}: Props) {
  const [surface, setSurface] = useState<GlassSurface>('liquid');
  const liquidActive = useLiquidGlassEnabled();
  const [webglReady, setWebglReady] = useState(true);
  const cardProps = getWallpaperCardProps(surface);

  const handleSurfaceChange = (next: string) => {
    const val = next as GlassSurface;
    setSurface(val);
    document.documentElement.dataset.glassSurface = val;
    window.dispatchEvent(new CustomEvent<GlassSurface>('glass-surface-change', { detail: val }));
    // 在默认纯净毛玻璃模式下点选任意光学档位时，自动按需开启 WebGL2 液态玻璃主题并核验引擎可用性
    if (document.documentElement.dataset.theme !== 'glass') {
      applyTheme('glass');
      const supported = Boolean(getGlassEngine());
      setWebglReady(supported);
      notify(
        supported
          ? lang === 'zh'
            ? '已开启 WebGL2 液态玻璃模式'
            : 'Enabled WebGL2 Liquid Glass'
          : lang === 'zh'
            ? '当前环境不支持 WebGL2，继续使用纯 CSS 毛玻璃'
            : 'WebGL2 unavailable, staying on CSS frosted glass',
      );
    } else {
      setWebglReady(Boolean(getGlassEngine()));
    }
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
    <GlassSurfaceProvider surface={surface}>
      <section className="hero-surface relative flex min-h-[calc(100dvh+16px)] w-full items-center px-4 pt-24 pb-24 sm:px-6">
        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.28fr_1fr] lg:items-center">
          {/* 左侧：直接悬浮于必应壁纸上的通透排版 + 真实折射玻璃按钮行（无玻璃套玻璃） */}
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

              <GlassButton asChild size="lg" surface="liquid" tint={0.28} backdrop="wallpaper" icon={<ArrowDownIcon />} iconPosition="end">
                <a href="#works">{lang === 'zh' ? '看看作品' : 'Explore Works'}</a>
              </GlassButton>

              <GlassButtonGroup size="lg" surface="liquid" tint={0.28} backdrop="wallpaper" aria-label={lang === 'zh' ? '快捷联系' : 'Quick Contact'}>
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

          {/* 右侧：Apple 桌面小组件式 GlassCard 矩阵 + 实时光学材质切换 */}
          <div className="relative flex flex-col gap-4">
            <dl className="relative grid grid-cols-2 gap-3.5">
              {metrics.map((metric, i) => (
                <GlassCard
                  key={metric.label}
                  backdrop="wallpaper"
                  adaptive={false}
                  {...cardProps}
                  className="relative rounded-[28px] p-5"
                >
                  {i === 0 && (
                    <span className="absolute -top-2.5 right-4 rounded-full bg-sky-500 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white shadow-sm">
                      2026
                    </span>
                  )}
                  <dt className="text-xs font-medium opacity-85">{metric.label}</dt>
                  <dd className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{metric.value}</dd>
                  <dd className="mt-1.5 text-[11px] leading-4 opacity-85">{metric.detail}</dd>
                </GlassCard>
              ))}
            </dl>

            <GlassCard
              backdrop="wallpaper"
              adaptive={false}
              {...cardProps}
              className="flex flex-col gap-3 rounded-[28px] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold">
                  {lang === 'zh' ? 'WebGL2 液态玻璃光学切换' : 'WebGL2 Liquid Glass Optics'}
                </p>
                <p className="text-[11px] opacity-85">
                  {liquidActive && webglReady
                    ? lang === 'zh'
                      ? '固定壁纸实时折射已开启 · 切换材质对比'
                      : 'Live fixed-wallpaper refraction active'
                    : lang === 'zh'
                      ? '当前纯净毛玻璃 · 点击任意材质按需启用 WebGL2 折射'
                      : 'Pure frosted CSS now · click any mode to enable WebGL2'}
                </p>
              </div>
              <GlassTabs
                aria-label={lang === 'zh' ? '玻璃光学材质' : 'Glass Surface Optics'}
                size="sm"
                value={liquidActive && webglReady ? surface : null}
                onValueChange={handleSurfaceChange}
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
    </GlassSurfaceProvider>
  );
}
