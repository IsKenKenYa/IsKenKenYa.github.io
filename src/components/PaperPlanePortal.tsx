import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Lang } from '../i18n/ui';
import { useIsLiquidGlassTheme } from '../lib/liquid-glass-theme';
import { Link, useRouter } from '../lib/router';
import { GlassButton, GlassCard } from './GlassUI';

type PortalExtrasModule = typeof import('./PortalLiquidExtras');

interface Props {
  lang: Lang;
  playUrl: string;
  tvUrl: string;
}

const WARP_COLORS = ['#0b3fb8', '#0284c7', '#38bdf8', '#e0f2fe'];

/**
 * 底部液态玻璃水晶球传送门（client:visible 按需加载）：
 * 仅在滚近传送门时加载 GlassSlideToConfirm、GlassActionButton、sweepPage 与 Switch，
 * 水晶球离屏时同步暂停 live 采样与漩涡画布重绘，保障首屏零额外负载。
 */
export default function PaperPlanePortal({ lang, playUrl, tvUrl }: Props) {
  const { navigate } = useRouter();
  const isGlass = useIsLiquidGlassTheme();
  const [extras, setExtras] = useState<PortalExtrasModule | null>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const vortexCanvasRef = useRef<HTMLCanvasElement>(null);

  const [planeEnabled, setPlaneEnabled] = useState(true);
  const [orbPulling, setOrbPulling] = useState(false);
  const [portalVisible, setPortalVisible] = useState(false);
  const [warping, setWarping] = useState(false);

  const enteringRef = useRef(false);
  const pullingRef = useRef(false);

  useEffect(() => {
    if (!isGlass) {
      setExtras(null);
      return;
    }
    let cancelled = false;
    void import('./PortalLiquidExtras').then((mod) => {
      if (!cancelled) setExtras(mod);
    });
    return () => {
      cancelled = true;
    };
  }, [isGlass]);

  const launchToWorld = useCallback(
    (targetUrl: string, originEl?: Element | null) => {
      if (enteringRef.current) return;
      enteringRef.current = true;

      const played =
        originEl && extras
          ? extras.sweepPage({
              ...extras.sweepFrom(originEl),
              from: 'center',
              colors: WARP_COLORS,
              work: Promise.resolve(),
              change: () => {
                flushSync(() => navigate(targetUrl));
              },
            })
          : false;

      if (!played) {
        setWarping(true);
        window.setTimeout(() => navigate(targetUrl), 320);
      }
    },
    [extras, navigate],
  );

  useEffect(() => {
    const initial = document.documentElement.dataset.paperPlane;
    if (initial === 'off') setPlaneEnabled(false);

    const onPull = (e: Event) => {
      const next = Boolean((e as CustomEvent<boolean>).detail);
      pullingRef.current = next;
      setOrbPulling(next);
    };
    const onWarp = (e: Event) => {
      e.preventDefault();
      launchToWorld(playUrl, orbRef.current);
    };

    window.addEventListener('crystal-orb-pull', onPull);
    window.addEventListener('crystal-orb-warp', onWarp);
    return () => {
      window.removeEventListener('crystal-orb-pull', onPull);
      window.removeEventListener('crystal-orb-warp', onWarp);
    };
  }, [launchToWorld, playUrl]);

  // 水晶球背后漩涡画布：仅在传送门进入视口时运行动画并开启球体 live 实时折射
  useEffect(() => {
    const canvas = vortexCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 280;
    const cx = W / 2;
    const cy = H / 2;
    const stars = Array.from({ length: 64 }, (_, i) => ({
      angle: (i * 2.39996) % (Math.PI * 2),
      radius: 24 + ((i * 29) % 240),
      speed: 0.25 + (i % 5) * 0.14,
      size: 1.2 + (i % 3) * 0.75,
      hue: i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#2dd4bf' : '#f59e0b',
    }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let visible = false;
    let lastScrollAt = -Infinity;
    let lastDrawAt = -Infinity;
    let scrollResumeTimer = 0;

    const renderVortex = (now: number) => {
      rafId = 0;
      if (document.visibilityState !== 'visible') return;
      if (visible && !reduced && now - lastScrollAt < 120) {
        if (!scrollResumeTimer) {
          scrollResumeTimer = window.setTimeout(() => {
            scrollResumeTimer = 0;
            if (visible && !rafId) rafId = requestAnimationFrame(renderVortex);
          }, 125);
        }
        return;
      }
      // 静止待机时降频至 ~20 FPS，仅在纸飞机被吸入期间满帧运行，避免持续占用桌面/移动 CPU
      const minInterval = pullingRef.current ? 16 : 50;
      if (now - lastDrawAt < minInterval) {
        if (!reduced && visible) rafId = requestAnimationFrame(renderVortex);
        return;
      }
      lastDrawAt = now;
      const t = now * 0.001;
      const boost = pullingRef.current ? 3.2 : 1;

      const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, W * 0.56);
      bg.addColorStop(0, pullingRef.current ? '#0c4a6e' : '#082f49');
      bg.addColorStop(0.45, '#0b162a');
      bg.addColorStop(1, '#04070f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      for (let ring = 0; ring < 5; ring++) {
        const baseR = 36 + ring * 31;
        const rot = t * (0.45 + ring * 0.12) * boost * (ring % 2 === 0 ? 1 : -1);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.strokeStyle =
          ring % 3 === 0
            ? 'rgba(56, 189, 248, 0.52)'
            : ring % 3 === 1
              ? 'rgba(45, 212, 191, 0.45)'
              : 'rgba(251, 191, 36, 0.36)';
        ctx.lineWidth = ring === 1 ? 3 : 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 1.42, baseR * 0.72, 0, 0, Math.PI * 1.65);
        ctx.stroke();
        ctx.restore();
      }

      for (const s of stars) {
        const a = s.angle + t * s.speed * boost;
        const pullScale = pullingRef.current ? 0.82 : 1;
        const x = cx + Math.cos(a) * s.radius * 1.35 * pullScale;
        const y = cy + Math.sin(a) * s.radius * 0.62 * pullScale;
        ctx.fillStyle = s.hue;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      for (let y = 28; y < H; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y + Math.sin(t + y * 0.03) * 6);
        ctx.lineTo(W, y - Math.sin(t + y * 0.03) * 6);
        ctx.stroke();
      }

      if (!reduced && visible) {
        rafId = requestAnimationFrame(renderVortex);
      }
    };

    const onScroll = () => {
      lastScrollAt = performance.now();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && visible && !reduced && !rafId) {
        rafId = requestAnimationFrame(renderVortex);
      } else if (document.visibilityState !== 'visible' && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        setPortalVisible(visible);
        if (visible && !rafId) {
          rafId = requestAnimationFrame(renderVortex);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '120px' },
    );
    observer.observe(canvas);
    renderVortex(performance.now());

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const togglePlane = (next: boolean) => {
    setPlaneEnabled(next);
    window.dispatchEvent(new CustomEvent<boolean>('paper-plane-toggle', { detail: next }));
  };

  return (
    <>
      {warping && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040914] text-white print:hidden"
        >
          <div className="h-24 w-24 animate-ping rounded-full bg-sky-400/50" />
          <p className="mt-4 font-mono text-sm tracking-[0.2em] text-sky-200 uppercase">
            {lang === 'zh' ? '正在穿越水晶球传送门…' : 'WARPING THROUGH CRYSTAL ORB…'}
          </p>
        </div>
      )}

      <section
        id="portal"
        data-dark-stage=""
        className="dark relative overflow-hidden rounded-[36px] border border-white/15 bg-[#04070f] px-5 py-14 text-center text-white shadow-2xl sm:px-10 sm:py-16 print:hidden"
      >
        <canvas
          ref={vortexCanvasRef}
          data-glass-clean=""
          width={640}
          height={280}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
        />

        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-sky-300 uppercase">
            LIQUID GLASS CRYSTAL PORTAL
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {lang === 'zh' ? '将纸飞机滑入水晶球，穿越进互动世界' : 'Glide the Paper Plane into the Crystal Orb'}
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-white/75">
            {lang === 'zh'
              ? '鼠标带着纸飞机滑到水晶球附近会自动产生引力螺旋吸入，也可直接点击水晶球、拖动下方液态玻璃滑条或一键直达电视机世界。'
              : 'Bring the paper plane near the refracting orb for gravitational spiral warp, click the orb, drag the slide-to-confirm track, or jump straight into the CRT TV world.'}
          </p>

          <div id="crystal-orb-portal" ref={orbRef} className="relative mt-9 flex items-center justify-center">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute h-72 w-72 rounded-full transition-transform duration-500 ${
                orbPulling ? 'scale-125' : 'scale-100'
              }`}
              style={{
                background: orbPulling
                  ? 'radial-gradient(circle, rgba(56,189,248,0.52) 0%, rgba(56,189,248,0.18) 42%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(14,165,233,0.34) 0%, rgba(14,165,233,0.12) 45%, transparent 72%)',
              }}
            />
            <GlassCard
              live={portalVisible && orbPulling}
              surface="clear"
              adaptive={false}
              tintColor={orbPulling ? '#38bdf855' : '#bae6fd26'}
              role="button"
              tabIndex={0}
              aria-label={lang === 'zh' ? '点击水晶球穿越游戏世界' : 'Enter Play World via Crystal Orb'}
              onClick={() => launchToWorld(playUrl, orbRef.current)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  launchToWorld(playUrl, orbRef.current);
                }
              }}
              className={`group relative flex size-44 cursor-pointer flex-col items-center justify-center rounded-full border border-white/25 bg-white/10 text-center text-white backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95 sm:size-52 ${
                orbPulling ? 'scale-110' : ''
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-8 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <path d="M3 12 21 4l-7.5 17-2.8-6.2L3 12Z" />
                <path d="M21 4 10.7 14.8" />
              </svg>
              <span className="mt-2.5 text-sm font-bold tracking-wide">
                {orbPulling
                  ? lang === 'zh'
                    ? '引力吸入中…'
                    : 'Warping In…'
                  : lang === 'zh'
                    ? '穿越游戏世界'
                    : 'Enter Play World'}
              </span>
              <span className="mt-1 font-mono text-[10px] tracking-widest opacity-75 uppercase">
                {lang === 'zh' ? '跑酷 · 大富翁' : 'PARKOUR · MONOPOLY'}
              </span>
            </GlassCard>
          </div>

          <div className="mt-9 flex w-full max-w-md flex-col items-center gap-4">
            {extras ? (
              <extras.GlassSlideToConfirm
                size="lg"
                shimmer={false}
                hint={false}
                fillClassName="bg-sky-500 text-white"
                pendingLabel={lang === 'zh' ? '正在启动时空跃迁' : 'Launching Warp'}
                successLabel={lang === 'zh' ? '已进入游戏世界' : 'Entering World'}
                onConfirm={() =>
                  new Promise<void>((resolve) => {
                    resolve();
                    window.setTimeout(() => {
                      navigate(playUrl);
                    }, 320);
                  })
                }
              >
                {lang === 'zh' ? '向右滑动 · 启动游戏世界' : 'Slide to Enter Play World'}
              </extras.GlassSlideToConfirm>
            ) : (
              <button
                type="button"
                onClick={() => launchToWorld(playUrl, orbRef.current)}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-sky-500 px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-sky-400"
              >
                {lang === 'zh' ? '启动游戏世界 · 跑酷大富翁' : 'Enter Play World'}
              </button>
            )}

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              {extras ? (
                <extras.GlassActionButton
                  size="lg"
                  material="tinted"
                  className="bg-emerald-600 text-white"
                  pendingLabel={lang === 'zh' ? '正在调频' : 'Tuning'}
                  successLabel={lang === 'zh' ? '已切台' : 'Tuned'}
                  onAction={() =>
                    new Promise<void>((resolve) => {
                      window.setTimeout(() => {
                        resolve();
                        window.setTimeout(() => {
                          navigate(tvUrl);
                        }, 280);
                      }, 220);
                    })
                  }
                >
                  {lang === 'zh' ? '进入满屏电视机世界' : 'Enter CRT TV World'}
                </extras.GlassActionButton>
              ) : (
                <GlassButton
                  asChild
                  size="lg"
                  material="tinted"
                  className="bg-emerald-600 text-white"
                >
                  <Link href={tvUrl}>
                    {lang === 'zh' ? '进入满屏电视机世界' : 'Enter CRT TV World'}
                  </Link>
                </GlassButton>
              )}

              <GlassButton asChild size="lg">
                <Link href={playUrl}>
                  {lang === 'zh' ? '直接起飞跑酷' : 'Launch Parkour'}
                </Link>
              </GlassButton>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center rounded-full border border-white/15 bg-black/65 px-4 py-2">
            {extras ? (
              <extras.Switch
                theme="dark"
                size="sm"
                color="#38bdf8"
                checked={planeEnabled}
                onChange={togglePlane}
                label={lang === 'zh' ? '纸飞机跟随鼠标' : 'Paper Plane Cursor'}
              />
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-white/90">
                <input
                  type="checkbox"
                  checked={planeEnabled}
                  onChange={(e) => togglePlane(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
                <span>{lang === 'zh' ? '纸飞机跟随鼠标' : 'Paper Plane Cursor'}</span>
              </label>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
