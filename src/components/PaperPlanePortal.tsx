import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../i18n/ui';
import { LiquidGlassButton } from './LiquidGlassControls';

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

/**
 * 纸飞机跟随鼠标 + 底部液态玻璃水晶球传送门：
 * - 纸飞机以平滑物理阻尼尾随鼠标并指向飞行方向，附柔和虚线轨迹；
 * - 接近页面底部水晶球（或直接点击水晶球）时触发引力螺旋吸入动画，穿越进入游戏世界；
 * - 自动尊重 prefers-reduced-motion 与触摸屏，并提供一键关闭纸飞机的开关。
 */
export default function PaperPlanePortal({ lang, playUrl, tvUrl }: Props) {
  const orbRef = useRef<HTMLButtonElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  const [planeEnabled, setPlaneEnabled] = useState(false);
  const [orbPulling, setOrbPulling] = useState(false);
  const [entering, setEntering] = useState(false);

  const enteringRef = useRef(false);

  const triggerPortal = (targetUrl: string) => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    setEntering(true);
    window.setTimeout(() => {
      window.location.href = targetUrl;
    }, 680);
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!reduced && finePointer) {
      setPlaneEnabled(true);
    }
  }, []);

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
        const orbRect = orbRef.current?.getBoundingClientRect();
        let targetX = mouse.x;
        let targetY = mouse.y;
        let inGravity = false;

        if (orbRect && orbRect.top < window.innerHeight && orbRect.bottom > 0) {
          const orbX = orbRect.left + orbRect.width / 2;
          const orbY = orbRect.top + orbRect.height / 2;
          const dxOrb = orbX - pos.x;
          const dyOrb = orbY - pos.y;
          const distOrb = Math.hypot(dxOrb, dyOrb);
          const distMouseOrb = Math.hypot(orbX - mouse.x, orbY - mouse.y);

          if (enteringRef.current || distMouseOrb < 92) {
            inGravity = true;
            // 螺旋引力轨：绕水晶球中心急速收拢并吸入
            suckProgress = Math.min(1, suckProgress + 0.055);
            const swirlAngle = suckProgress * Math.PI * 3.2;
            const swirlRadius = (1 - suckProgress) * Math.min(distOrb, 84);
            targetX = orbX + Math.cos(swirlAngle) * swirlRadius;
            targetY = orbY + Math.sin(swirlAngle) * swirlRadius;
            pos.scale = Math.max(0.08, 1 - suckProgress * 0.92);
            if (suckProgress >= 0.92 && !enteringRef.current) {
              triggerPortal(playUrl);
            }
          } else {
            suckProgress = Math.max(0, suckProgress - 0.08);
            pos.scale += (1 - pos.scale) * 0.14;
          }
        } else {
          suckProgress = 0;
          pos.scale += (1 - pos.scale) * 0.14;
        }

        setOrbPulling((prev) => (prev === inGravity ? prev : inGravity));

        const stiffness = inGravity ? 0.24 : 0.11;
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

        planeEl.style.transform = `translate3d(${pos.x - 16}px, ${pos.y - 16}px, 0) rotate(${pos.angle}deg) scale(${pos.scale})`;
        planeEl.style.opacity = mouse.active || enteringRef.current ? '1' : '0';

        // 绘制细腻纸飞机飞行虚线尾迹
        if (mouse.active && speed > 0.9) {
          trail.push({ x: pos.x, y: pos.y, a: inGravity ? 0.65 : 0.38 });
          if (trail.length > 26) trail.shift();
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].a -= 0.018;
          if (trail[i].a <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(trail[i].x, trail[i].y, inGravity ? 2.4 : 1.8, 0, Math.PI * 2);
          ctx.fillStyle = inGravity
            ? `rgba(56, 189, 248, ${trail[i].a})`
            : `rgba(15, 118, 110, ${trail[i].a})`;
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
      {/* 纸飞机飞行尾迹画布与跟随纸飞机 */}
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
            className="pointer-events-none fixed top-0 left-0 z-40 h-8 w-8 opacity-0 transition-opacity duration-300 print:hidden"
            style={{ willChange: 'transform' }}
          >
            <svg
              viewBox="0 0 32 32"
              className="h-8 w-8 drop-shadow-[0_4px_10px_rgba(2,132,199,0.35)]"
            >
              <path
                d="M3 14.5 29 5 18.5 27.5 14 18.5 3 14.5Z"
                fill="#ffffff"
                stroke="#0284c7"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M29 5 14 18.5 13 24.5 16.5 20.5"
                fill="rgba(56,189,248,0.28)"
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}

      {/* 穿越吸入全屏光晕转场 */}
      {entering && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/90 backdrop-blur-xl transition-opacity duration-500 print:hidden"
        >
          <div className="flex flex-col items-center gap-3 text-center text-white">
            <div className="h-20 w-20 animate-ping rounded-full bg-sky-400/50" />
            <p className="font-mono text-sm tracking-widest text-sky-200">
              {lang === 'zh' ? '正在穿越进入游戏世界…' : 'WARPING INTO PLAY WORLD…'}
            </p>
          </div>
        </div>
      )}

      {/* 底部液态玻璃水晶球传送门区块 */}
      <div className="mt-14 flex flex-col items-center border-t border-line pt-12 text-center print:hidden">
        <p className="font-mono text-[11px] tracking-widest text-accent uppercase">
          {lang === 'zh' ? 'INTERACTIVE PORTAL' : 'INTERACTIVE PORTAL'}
        </p>
        <h3 className="mt-2 text-lg font-bold tracking-tight text-fg sm:text-xl">
          {lang === 'zh' ? '把纸飞机滑进水晶球，穿越进游戏世界' : 'Guide the paper plane into the crystal orb'}
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-6 text-muted">
          {lang === 'zh'
            ? '滑近水晶球自动吸入开启收集跑酷与大富翁事件，也可直接点击水晶球或直达复古电视墙展厅。'
            : 'Glide into the orb to enter the parkour & Monopoly-event adventure, or jump straight to the CRT TV gallery.'}
        </p>

        {/* 水晶球主体 */}
        <div className="relative mt-7 flex items-center justify-center">
          <div
            aria-hidden="true"
            className={`absolute h-44 w-44 rounded-full blur-2xl transition-all duration-500 ${
              orbPulling
                ? 'scale-125 bg-gradient-to-tr from-sky-400/55 via-teal-300/45 to-cyan-300/55'
                : 'scale-100 bg-gradient-to-tr from-sky-400/30 via-teal-300/20 to-cyan-300/30'
            }`}
          />
          <button
            ref={orbRef}
            type="button"
            onClick={() => triggerPortal(playUrl)}
            aria-label={lang === 'zh' ? '进入游戏世界' : 'Enter Play World'}
            className={`group relative flex h-32 w-32 flex-col items-center justify-center rounded-full border border-white/60 text-slate-900 shadow-[inset_0_4px_14px_rgba(255,255,255,0.95),inset_0_-12px_24px_rgba(2,132,199,0.28),0_18px_45px_-12px_rgba(2,132,199,0.45)] backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95 dark:text-white ${
              orbPulling ? 'scale-110 ring-4 ring-sky-400/45' : ''
            }`}
            style={{
              background:
                'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.92) 0%, rgba(186,230,253,0.52) 38%, rgba(45,212,191,0.38) 72%, rgba(2,132,199,0.55) 100%)',
            }}
          >
            {/* 球面顶部镜面高光弧 */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 left-5 h-7 w-14 -rotate-12 rounded-full bg-white/75 blur-[2px]"
            />
            <span className="relative z-10 text-xl" aria-hidden="true">
              ✈
            </span>
            <span className="relative z-10 mt-1 text-xs font-bold tracking-wide">
              {orbPulling
                ? lang === 'zh'
                  ? '引力吸入中…'
                  : 'Warping…'
                : lang === 'zh'
                  ? '穿越游戏世界'
                  : 'Enter World'}
            </span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <LiquidGlassButton href={tvUrl} tone="accent" size="sm">
            <span>📺</span>
            <span>{lang === 'zh' ? '直达电视机世界' : 'Open CRT TV World'}</span>
          </LiquidGlassButton>
          <button
            type="button"
            onClick={() => setPlaneEnabled((v) => !v)}
            className="rounded-xl border border-line bg-surface px-3 py-1.5 text-xs text-muted transition hover:border-accent hover:text-fg"
          >
            {planeEnabled
              ? lang === 'zh'
                ? '暂停纸飞机跟随'
                : 'Pause Paper Plane'
              : lang === 'zh'
                ? '开启纸飞机跟随'
                : 'Enable Paper Plane'}
          </button>
        </div>
      </div>
    </>
  );
}
