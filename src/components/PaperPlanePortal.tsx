import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Lang } from '../i18n/ui';
import {
  GlassActionButton,
  GlassButton,
  GlassCard,
  GlassSlideToConfirm,
} from './liquid-glass';
import { Switch } from './liquid-glass/controls/Switch';
import { sweepFrom, sweepPage } from './liquid-glass/glass-sweep';

interface Props {
  lang: Lang;
  playUrl: string;
  tvUrl: string;
}

interface TrailDot {
  x: number;
  y: number;
  a: number;
}

const WARP_COLORS = ['#0b3fb8', '#0284c7', '#38bdf8', '#e0f2fe'];

/**
 * 纸飞机跟随鼠标 + 底部实时 WebGL2 液态玻璃水晶球传送门：
 * - 纸飞机按物理阻尼跟随指针滑行并绘制淡蓝尾迹，可通过真实液态玻璃 Switch 随时开关；
 * - 底部水晶球基于 bilalgursen/liquid-glass 的 live clear GlassCard，实时折射背后旋转星海与极光漩涡；
 * - 纸飞机滑近水晶球时触发引力螺旋吸入，并以 sweepPage 扭曲光波转场进入游戏世界；
 * - 同时提供真实 GlassSlideToConfirm 滑动传送条与 GlassActionButton 直达电视机世界。
 */
export default function PaperPlanePortal({ lang, playUrl, tvUrl }: Props) {
  const orbRef = useRef<HTMLDivElement>(null);
  const vortexCanvasRef = useRef<HTMLCanvasElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  const [planeEnabled, setPlaneEnabled] = useState(false);
  const [orbPulling, setOrbPulling] = useState(false);
  const [warping, setWarping] = useState(false);

  const enteringRef = useRef(false);
  const pullingRef = useRef(false);

  const launchToWorld = (targetUrl: string, originEl?: Element | null) => {
    if (enteringRef.current) return;
    enteringRef.current = true;

    const showWarp = () => {
      flushSync(() => setWarping(true));
    };

    const played = originEl
      ? sweepPage({
          ...sweepFrom(originEl),
          from: 'center',
          colors: WARP_COLORS,
          work: Promise.resolve(),
          change: showWarp,
        })
      : false;

    if (!played) {
      setWarping(true);
    }

    window.setTimeout(() => {
      window.location.href = targetUrl;
    }, played ? 920 : 540);
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!reduced && finePointer) {
      setPlaneEnabled(true);
    }
  }, []);

  // 水晶球背后动态漩涡与星海画布：仅在传送门进入视口时逐帧绘制，避免在首屏浏览时占用帧预算
  useEffect(() => {
    const canvas = vortexCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 960;
    const H = 420;
    const cx = W / 2;
    const cy = H / 2;
    const stars = Array.from({ length: 72 }, (_, i) => ({
      angle: (i * 2.39996) % (Math.PI * 2),
      radius: 36 + ((i * 37) % 360),
      speed: 0.25 + (i % 5) * 0.14,
      size: 1.4 + (i % 3) * 0.9,
      hue: i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#2dd4bf' : '#f59e0b',
    }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let visible = false;

    const renderVortex = (now: number) => {
      rafId = 0;
      const t = now * 0.001;
      const boost = pullingRef.current ? 3.2 : 1;

      const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, W * 0.56);
      bg.addColorStop(0, pullingRef.current ? '#0c4a6e' : '#082f49');
      bg.addColorStop(0.45, '#0b162a');
      bg.addColorStop(1, '#04070f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 多层彩色光线环带，让水晶球边缘折射出强烈色带与扭曲
      for (let ring = 0; ring < 5; ring++) {
        const baseR = 54 + ring * 46;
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
        ctx.lineWidth = ring === 1 ? 4 : 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 1.42, baseR * 0.72, 0, 0, Math.PI * 1.65);
        ctx.stroke();
        ctx.restore();
      }

      // 绕球心公转的星光粒子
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

      // 彩色光线横穿中心背后，提供鲜明棱镜折射参照线
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      for (let y = 36; y < H; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y + Math.sin(t + y * 0.02) * 8);
        ctx.lineTo(W, y - Math.sin(t + y * 0.02) * 8);
        ctx.stroke();
      }

      if (!reduced && visible) {
        rafId = requestAnimationFrame(renderVortex);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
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
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // 纸飞机物理尾随 + 引力螺旋吸入
  useEffect(() => {
    if (!planeEnabled) return;
    const planeEl = planeRef.current;
    const canvas = trailRef.current;
    if (!planeEl || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mouse = { x: window.innerWidth * 0.68, y: window.innerHeight * 0.32, active: false };
    const pos = { x: mouse.x, y: mouse.y, vx: 0, vy: 0, angle: -25, scale: 1 };
    const trail: TrailDot[] = [];
    let rafId = 0;
    let suckProgress = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const tick = () => {
      if (document.visibilityState === 'visible') {
        const orbEl = orbRef.current;
        const orbRect = orbEl?.getBoundingClientRect();
        let targetX = mouse.x;
        let targetY = mouse.y;
        let inGravity = false;

        if (orbRect && orbRect.top < window.innerHeight && orbRect.bottom > 0) {
          const orbX = orbRect.left + orbRect.width / 2;
          const orbY = orbRect.top + orbRect.height / 2;
          const distOrb = Math.hypot(orbX - pos.x, orbY - pos.y);
          const distMouseOrb = Math.hypot(orbX - mouse.x, orbY - mouse.y);

          if (enteringRef.current || distMouseOrb < 118) {
            inGravity = true;
            suckProgress = Math.min(1, suckProgress + 0.052);
            const swirlAngle = suckProgress * Math.PI * 3.6;
            const swirlRadius = (1 - suckProgress) * Math.min(distOrb, 108);
            targetX = orbX + Math.cos(swirlAngle) * swirlRadius;
            targetY = orbY + Math.sin(swirlAngle) * swirlRadius;
            pos.scale = Math.max(0.06, 1 - suckProgress * 0.94);
            if (suckProgress >= 0.94 && !enteringRef.current) {
              launchToWorld(playUrl, orbEl);
            }
          } else {
            suckProgress = Math.max(0, suckProgress - 0.07);
            pos.scale += (1 - pos.scale) * 0.14;
          }
        } else {
          suckProgress = 0;
          pos.scale += (1 - pos.scale) * 0.14;
        }

        pullingRef.current = inGravity;
        setOrbPulling((prev) => (prev === inGravity ? prev : inGravity));

        const stiffness = inGravity ? 0.26 : 0.11;
        const dx = targetX - pos.x;
        const dy = targetY - pos.y;
        pos.vx = pos.vx * 0.72 + dx * stiffness;
        pos.vy = pos.vy * 0.72 + dy * stiffness;
        pos.x += pos.vx;
        pos.y += pos.vy;

        const speed = Math.hypot(pos.vx, pos.vy);
        if (speed > 0.35) {
          const desired = (Math.atan2(pos.vy, pos.vx) * 180) / Math.PI;
          let diff = desired - pos.angle;
          while (diff > 180) diff -= 360;
          while (diff < -180) diff += 360;
          pos.angle += diff * 0.22;
        }

        planeEl.style.transform = `translate3d(${pos.x - 18}px, ${pos.y - 18}px, 0) rotate(${pos.angle}deg) scale(${pos.scale})`;
        planeEl.style.opacity = mouse.active || enteringRef.current ? '1' : '0';

        if (mouse.active && speed > 0.85) {
          trail.push({ x: pos.x, y: pos.y, a: inGravity ? 0.78 : 0.45 });
          if (trail.length > 30) trail.shift();
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].a -= 0.018;
          if (trail[i].a <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(trail[i].x, trail[i].y, inGravity ? 2.6 : 1.9, 0, Math.PI * 2);
          ctx.fillStyle = inGravity
            ? `rgba(56, 189, 248, ${trail[i].a})`
            : `rgba(14, 165, 233, ${trail[i].a})`;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [planeEnabled, playUrl]);

  return (
    <>
      {planeEnabled && (
        <>
          <canvas
            ref={trailRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 print:hidden"
          />
          <div
            ref={planeRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-40 h-9 w-9 opacity-0 transition-opacity duration-300 print:hidden"
            style={{ willChange: 'transform' }}
          >
            <svg
              viewBox="0 0 36 36"
              className="h-9 w-9 drop-shadow-[0_6px_14px_rgba(56,189,248,0.45)]"
            >
              <path
                d="M3 16.5 33 5.5 21 31 15.8 20.8 3 16.5Z"
                fill="#ffffff"
                stroke="#0284c7"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M33 5.5 15.8 20.8 14.5 27.8 18.6 23.2"
                fill="rgba(56,189,248,0.34)"
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}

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

      {/* 底部沉浸式水晶球传送门舞台（显式挂载 dark 类，确保浅色系统下轨道文字与玻璃对比度清晰） */}
      <section
        id="portal"
        className="dark relative overflow-hidden rounded-[36px] border border-white/15 bg-[#04070f] px-5 py-14 text-center text-white shadow-2xl sm:px-10 sm:py-16 print:hidden"
      >
        <canvas
          ref={vortexCanvasRef}
          width={960}
          height={420}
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

          {/* 真实 WebGL2 clear live GlassCard 球体水晶球 */}
          <div ref={orbRef} className="relative mt-9 flex items-center justify-center">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute h-56 w-56 rounded-full blur-3xl transition-all duration-500 ${
                orbPulling ? 'scale-125 bg-sky-400/55' : 'scale-100 bg-sky-500/25'
              }`}
            />
            <GlassCard
              live
              surface="clear"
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
              className={`group relative flex size-44 cursor-pointer flex-col items-center justify-center rounded-full text-center transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95 sm:size-52 ${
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

          {/* 真实 GlassSlideToConfirm 滑动确认条 + GlassActionButton 直达电视世界 */}
          <div className="mt-9 flex w-full max-w-md flex-col items-center gap-4">
            <GlassSlideToConfirm
              size="lg"
              shimmer={false}
              fillClassName="bg-sky-500 text-white"
              pendingLabel={lang === 'zh' ? '正在启动时空跃迁' : 'Launching Warp'}
              successLabel={lang === 'zh' ? '已进入游戏世界' : 'Entering World'}
              onConfirm={() =>
                new Promise<void>((resolve) => {
                  resolve();
                  window.setTimeout(() => {
                    window.location.href = playUrl;
                  }, 460);
                })
              }
            >
              {lang === 'zh' ? '向右滑动 · 启动游戏世界' : 'Slide to Enter Play World'}
            </GlassSlideToConfirm>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              <GlassActionButton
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
                        window.location.href = tvUrl;
                      }, 360);
                    }, 280);
                  })
                }
              >
                {lang === 'zh' ? '进入满屏电视机世界' : 'Enter CRT TV World'}
              </GlassActionButton>

              <GlassButton asChild size="lg" surface="liquid">
                <a href={playUrl}>{lang === 'zh' ? '直接起飞跑酷' : 'Launch Parkour'}</a>
              </GlassButton>
            </div>
          </div>

          {/* 纸飞机开关：真实液态玻璃 Switch */}
          <div className="mt-7 flex items-center justify-center rounded-full border border-white/15 bg-black/35 px-4 py-2 backdrop-blur-md">
            <Switch
              theme="dark"
              size="sm"
              color="#38bdf8"
              checked={planeEnabled}
              onChange={setPlaneEnabled}
              label={lang === 'zh' ? '纸飞机跟随鼠标' : 'Paper Plane Cursor'}
            />
          </div>
        </div>
      </section>
    </>
  );
}
