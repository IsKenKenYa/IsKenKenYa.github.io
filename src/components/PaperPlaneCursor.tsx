import { useEffect, useRef, useState } from 'react';
import { useRouter } from '../lib/router';

interface TrailDot {
  x: number;
  y: number;
  a: number;
}

/**
 * 超轻量按需唤醒纸飞机鼠标跟随层（client:idle）：
 * - 指针静止且尾迹淡出后自动停止 requestAnimationFrame，滚动页面时零后台帧占用；
 * - 标记 data-glass-skip，避免被液态玻璃 dom-snapshot 识别为全屏固定层而破坏滚动缓存；
 * - 仅在滚动接近页面底部传送门区域时才读取水晶球坐标，规避全页频繁 getBoundingClientRect。
 */
export default function PaperPlaneCursor({ playUrl }: { playUrl: string }) {
  const { navigate } = useRouter();
  const planeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const initial = !reduced && finePointer;
    setEnabled(initial);
    document.documentElement.dataset.paperPlane = initial ? 'on' : 'off';

    const onToggle = (e: Event) => {
      const next = Boolean((e as CustomEvent<boolean>).detail);
      setEnabled(next);
      document.documentElement.dataset.paperPlane = next ? 'on' : 'off';
    };
    window.addEventListener('paper-plane-toggle', onToggle);
    return () => window.removeEventListener('paper-plane-toggle', onToggle);
  }, []);

  useEffect(() => {
    if (!enabled) return;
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
    let lastPulling = false;
    let warped = false;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const isPointerInPortal = (clientX: number, clientY: number) => {
      const portalEl = document.getElementById('portal');
      if (!portalEl) return false;
      const r = portalEl.getBoundingClientRect();
      return (
        r.bottom > 0 &&
        r.top < window.innerHeight &&
        clientX >= r.left - 32 &&
        clientX <= r.right + 32 &&
        clientY >= r.top - 48 &&
        clientY <= r.bottom + 48
      );
    };

    const wake = () => {
      if (!rafId && document.visibilityState === 'visible') {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      // 仅当指针真正进入底部水晶球传送门区域内时才显示纸飞机，全站其余位置保持单一系统指针
      const wasActive = mouse.active;
      const activeHere = warped || isPointerInPortal(e.clientX, e.clientY);
      mouse.active = activeHere;
      if (!wasActive && activeHere) {
        pos.x = e.clientX;
        pos.y = e.clientY;
        pos.vx = 0;
        pos.vy = 0;
      }
      if (activeHere || trail.length > 0 || planeEl.style.opacity === '1') {
        wake();
      }
    };

    const tick = () => {
      rafId = 0;
      if (document.visibilityState !== 'visible') return;

      let targetX = mouse.x;
      let targetY = mouse.y;
      let inGravity = false;

      const nearPortal = warped || isPointerInPortal(mouse.x, mouse.y);
      if (!nearPortal) {
        mouse.active = false;
      }
      if (nearPortal) {
        const orbEl = document.getElementById('crystal-orb-portal');
        const orbRect = orbEl?.getBoundingClientRect();
        if (orbRect && orbRect.top < window.innerHeight && orbRect.bottom > 0) {
          const orbX = orbRect.left + orbRect.width / 2;
          const orbY = orbRect.top + orbRect.height / 2;
          const distOrb = Math.hypot(orbX - pos.x, orbY - pos.y);
          const distMouseOrb = Math.hypot(orbX - mouse.x, orbY - mouse.y);

          if (warped || distMouseOrb < 118) {
            inGravity = true;
            suckProgress = Math.min(1, suckProgress + 0.052);
            const swirlAngle = suckProgress * Math.PI * 3.6;
            const swirlRadius = (1 - suckProgress) * Math.min(distOrb, 108);
            targetX = orbX + Math.cos(swirlAngle) * swirlRadius;
            targetY = orbY + Math.sin(swirlAngle) * swirlRadius;
            pos.scale = Math.max(0.06, 1 - suckProgress * 0.94);
            if (suckProgress >= 0.94 && !warped) {
              warped = true;
              const handled = window.dispatchEvent(
                new CustomEvent('crystal-orb-warp', { cancelable: true, detail: playUrl }),
              );
              if (handled) {
                navigate(playUrl);
              }
            }
          } else {
            suckProgress = Math.max(0, suckProgress - 0.07);
            pos.scale += (1 - pos.scale) * 0.14;
          }
        } else {
          suckProgress = 0;
          pos.scale += (1 - pos.scale) * 0.14;
        }
      } else {
        suckProgress = 0;
        pos.scale += (1 - pos.scale) * 0.14;
      }

      if (inGravity !== lastPulling) {
        lastPulling = inGravity;
        window.dispatchEvent(new CustomEvent<boolean>('crystal-orb-pull', { detail: inGravity }));
      }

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
      planeEl.style.opacity = mouse.active || warped ? '1' : '0';

      if (mouse.active && speed > 0.95) {
        trail.push({ x: pos.x, y: pos.y, a: inGravity ? 0.78 : 0.45 });
        if (trail.length > 24) trail.shift();
      }

      if (trail.length > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].a -= 0.022;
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
        if (trail.length === 0) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      // 飞机离开传送门或停稳且尾迹完全消散后自动休眠，零空转 rAF
      const settled =
        !inGravity &&
        !warped &&
        (!mouse.active || (speed < 0.08 && Math.hypot(dx, dy) < 0.5 && Math.abs(1 - pos.scale) < 0.01)) &&
        trail.length === 0;
      if (!settled) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      if (planeEl.style.opacity === '1' || trail.length > 0) {
        wake();
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [enabled, navigate, playUrl]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={trailRef}
        aria-hidden="true"
        data-glass-skip=""
        className="pointer-events-none fixed inset-0 z-40 print:hidden"
      />
      <div
        ref={planeRef}
        aria-hidden="true"
        data-glass-skip=""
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
  );
}
