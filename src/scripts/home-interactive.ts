interface TrailDot {
  x: number;
  y: number;
  a: number;
}

let initialized = false;

/**
 * 首页专属零框架互动层（仅在空闲时动态加载）：
 * 1) 水晶球漩涡画布 + 滑动确认进入游戏世界 + 一键进入电视墙 + 纸飞机开关；
 * 2) 按需唤醒的纸飞机鼠标跟随与靠近水晶球时的引力螺旋穿越。
 */
export function initHomeInteractive() {
  if (initialized) return;
  initialized = true;

  const portal = document.getElementById('portal');
  if (!portal) return;

  const playUrl = portal.dataset.playUrl || '/play/';
  const tvUrl = portal.dataset.tvUrl || '/tv/';
  const orbWrap = document.getElementById('crystal-orb-portal');
  const orbCard = portal.querySelector<HTMLElement>('[data-crystal-orb]');
  const orbAura = portal.querySelector<HTMLElement>('[data-orb-aura]');
  const orbTitle = portal.querySelector<HTMLElement>('[data-orb-title]');
  const warpOverlay = document.getElementById('portal-warp-overlay');
  const vortexCanvas = portal.querySelector<HTMLCanvasElement>('[data-vortex-canvas]');

  let warping = false;
  let pulling = false;

  const launchWorld = (url: string, originEl?: Element | null) => {
    if (warping) return;
    warping = true;
    if (warpOverlay) {
      const r = originEl?.getBoundingClientRect();
      const ox = r ? Math.round(r.left + r.width * 0.5) : Math.round(window.innerWidth * 0.5);
      const oy = r ? Math.round(r.top + r.height * 0.5) : Math.round(window.innerHeight * 0.5);
      warpOverlay.style.background =
        'radial-gradient(circle at center, #38bdf8 0%, #0284c7 22%, #082f49 54%, #040914 100%)';
      warpOverlay.style.clipPath = `circle(0px at ${ox}px ${oy}px)`;
      warpOverlay.style.transition =
        'clip-path 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
      warpOverlay.hidden = false;
      requestAnimationFrame(() => {
        warpOverlay.style.opacity = '1';
        warpOverlay.style.clipPath = `circle(150vmax at ${ox}px ${oy}px)`;
      });
    }
    window.setTimeout(() => {
      window.location.href = url;
    }, 520);
  };

  const setPulling = (next: boolean) => {
    if (pulling === next) return;
    pulling = next;
    orbAura?.classList.toggle('scale-125', next);
    orbCard?.classList.toggle('scale-110', next);
    if (orbTitle) {
      orbTitle.textContent = next
        ? (orbTitle.dataset.pullText ?? '')
        : (orbTitle.dataset.idleText ?? '');
    }
  };

  orbCard?.addEventListener('click', () => launchWorld(playUrl, orbCard));
  orbCard?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      launchWorld(playUrl, orbCard);
    }
  });

  // 1. 漩涡画布：离屏和主动滚动期间暂停重绘，零后台消耗
  if (vortexCanvas) {
    const ctx = vortexCanvas.getContext('2d');
    if (ctx) {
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
      let resumeTimer = 0;

      const drawVortex = (now: number) => {
        rafId = 0;
        if (visible && !reduced && now - lastScrollAt < 120) {
          if (!resumeTimer) {
            resumeTimer = window.setTimeout(() => {
              resumeTimer = 0;
              if (visible && !rafId) rafId = requestAnimationFrame(drawVortex);
            }, 130);
          }
          return;
        }
        const t = now * 0.001;
        const boost = pulling ? 3.2 : 1;
        const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, W * 0.56);
        bg.addColorStop(0, pulling ? '#0c4a6e' : '#082f49');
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
          const pullScale = pulling ? 0.82 : 1;
          ctx.fillStyle = s.hue;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(
            cx + Math.cos(a) * s.radius * 1.35 * pullScale,
            cy + Math.sin(a) * s.radius * 0.62 * pullScale,
            s.size,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1;
        for (let y = 28; y < H; y += 28) {
          ctx.beginPath();
          ctx.moveTo(0, y + Math.sin(t + y * 0.03) * 6);
          ctx.lineTo(W, y - Math.sin(t + y * 0.03) * 6);
          ctx.stroke();
        }

        if (!reduced && visible) rafId = requestAnimationFrame(drawVortex);
      };

      window.addEventListener(
        'scroll',
        () => {
          lastScrollAt = performance.now();
        },
        { passive: true },
      );

      new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(drawVortex);
          else if (!visible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { rootMargin: '120px' },
      ).observe(vortexCanvas);
      drawVortex(performance.now());
    }
  }

  // 2. 滑动确认条（支持拖拽与键盘触发）
  const track = portal.querySelector<HTMLElement>('[data-slide-track]');
  const thumb = portal.querySelector<HTMLElement>('[data-slide-thumb]');
  const fill = portal.querySelector<HTMLElement>('[data-slide-fill]');
  const slideLabel = portal.querySelector<HTMLElement>('[data-slide-label]');
  if (track && thumb && fill) {
    let dragging = false;
    let startX = 0;
    let maxTravel = 0;
    let currentX = 0;
    let confirmed = false;

    const setPos = (x: number, animate = false) => {
      currentX = Math.max(0, Math.min(maxTravel, x));
      const ratio = maxTravel > 0 ? currentX / maxTravel : 0;
      const trans = animate ? 'transform 260ms cubic-bezier(0.22,1,0.36,1)' : 'none';
      thumb.style.transition = trans;
      thumb.style.transform = `translate3d(${currentX}px, 0, 0)`;
      fill.style.transition = animate ? 'width 260ms cubic-bezier(0.22,1,0.36,1)' : 'none';
      fill.style.width = `${currentX + thumb.offsetWidth + 4}px`;
      if (slideLabel) slideLabel.style.opacity = String(Math.max(0.15, 1 - ratio * 1.15));
    };

    const confirmSlide = () => {
      if (confirmed) return;
      confirmed = true;
      maxTravel = Math.max(1, track.clientWidth - thumb.offsetWidth - 8);
      setPos(maxTravel, true);
      if (slideLabel) {
        slideLabel.textContent = slideLabel.dataset.successText ?? '';
        slideLabel.style.opacity = '1';
      }
      window.setTimeout(() => launchWorld(playUrl, track), 260);
    };

    thumb.addEventListener('pointerdown', (e) => {
      if (confirmed || e.button !== 0) return;
      dragging = true;
      maxTravel = Math.max(1, track.clientWidth - thumb.offsetWidth - 8);
      startX = e.clientX - currentX;
      thumb.setPointerCapture(e.pointerId);
    });
    thumb.addEventListener('pointermove', (e) => {
      if (!dragging || confirmed) return;
      setPos(e.clientX - startX, false);
    });
    const endDrag = () => {
      if (!dragging || confirmed) return;
      dragging = false;
      if (maxTravel > 0 && currentX / maxTravel >= 0.78) confirmSlide();
      else setPos(0, true);
    };
    thumb.addEventListener('pointerup', endDrag);
    thumb.addEventListener('pointercancel', endDrag);
    thumb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        confirmSlide();
      }
    });
  }

  // 3. 进入电视墙动作按钮（带调频反馈）
  const tvBtn = portal.querySelector<HTMLButtonElement>('[data-enter-tv]');
  tvBtn?.addEventListener('click', () => {
    const span = tvBtn.querySelector<HTMLElement>('[data-tv-label]');
    if (span && span.dataset.tuningText) span.textContent = span.dataset.tuningText;
    tvBtn.disabled = true;
    window.setTimeout(() => launchWorld(tvUrl, tvBtn), 240);
  });

  // 4. 纸飞机跟随光标与开关
  const planeToggle = portal.querySelector<HTMLInputElement>('[data-plane-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  let planeEnabled = !reducedMotion && finePointer;
  if (planeToggle) planeToggle.checked = planeEnabled;

  let trailCanvas: HTMLCanvasElement | null = null;
  let planeEl: HTMLDivElement | null = null;
  let stopPlane: (() => void) | null = null;

  const startPlane = () => {
    if (stopPlane || !planeEnabled) return;
    trailCanvas = document.createElement('canvas');
    trailCanvas.setAttribute('aria-hidden', 'true');
    trailCanvas.setAttribute('data-glass-skip', '');
    trailCanvas.className = 'pointer-events-none fixed inset-0 z-40 print:hidden';

    planeEl = document.createElement('div');
    planeEl.setAttribute('aria-hidden', 'true');
    planeEl.setAttribute('data-glass-skip', '');
    planeEl.className =
      'pointer-events-none fixed top-0 left-0 z-40 h-9 w-9 opacity-0 transition-opacity duration-300 print:hidden';
    planeEl.style.willChange = 'transform';
    planeEl.innerHTML =
      '<svg viewBox="0 0 36 36" class="h-9 w-9 drop-shadow-[0_6px_14px_rgba(56,189,248,0.45)]"><path d="M3 16.5 33 5.5 21 31 15.8 20.8 3 16.5Z" fill="#ffffff" stroke="#0284c7" stroke-width="1.6" stroke-linejoin="round"/><path d="M33 5.5 15.8 20.8 14.5 27.8 18.6 23.2" fill="rgba(56,189,248,0.34)" stroke="#0284c7" stroke-width="1.2" stroke-linejoin="round"/></svg>';

    document.body.append(trailCanvas, planeEl);
    const ctx = trailCanvas.getContext('2d');
    if (!ctx) return;

    const mouse = { x: window.innerWidth * 0.68, y: window.innerHeight * 0.32, active: false };
    const pos = { x: mouse.x, y: mouse.y, vx: 0, vy: 0, angle: -25, scale: 1 };
    const trail: TrailDot[] = [];
    let rafId = 0;
    let suck = 0;

    const resize = () => {
      if (!trailCanvas) return;
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    };
    resize();

    const wake = () => {
      if (!rafId && document.visibilityState === 'visible') {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      wake();
    };

    const tick = () => {
      rafId = 0;
      if (document.visibilityState !== 'visible' || !planeEl || !trailCanvas) return;

      let tx = mouse.x;
      let ty = mouse.y;
      let inGravity = false;
      const nearBottom =
        window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 920;

      if (nearBottom && orbWrap) {
        const r = orbWrap.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          const ox = r.left + r.width / 2;
          const oy = r.top + r.height / 2;
          const distOrb = Math.hypot(ox - pos.x, oy - pos.y);
          const distMouse = Math.hypot(ox - mouse.x, oy - mouse.y);
          if (warping || distMouse < 118) {
            inGravity = true;
            suck = Math.min(1, suck + 0.052);
            const swirlA = suck * Math.PI * 3.6;
            const swirlR = (1 - suck) * Math.min(distOrb, 108);
            tx = ox + Math.cos(swirlA) * swirlR;
            ty = oy + Math.sin(swirlA) * swirlR;
            pos.scale = Math.max(0.06, 1 - suck * 0.94);
            if (suck >= 0.94 && !warping) launchWorld(playUrl, orbWrap);
          } else {
            suck = Math.max(0, suck - 0.07);
            pos.scale += (1 - pos.scale) * 0.14;
          }
        } else {
          suck = 0;
          pos.scale += (1 - pos.scale) * 0.14;
        }
      } else {
        suck = 0;
        pos.scale += (1 - pos.scale) * 0.14;
      }

      setPulling(inGravity);
      const k = inGravity ? 0.26 : 0.11;
      const dx = tx - pos.x;
      const dy = ty - pos.y;
      pos.vx = pos.vx * 0.72 + dx * k;
      pos.vy = pos.vy * 0.72 + dy * k;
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
      planeEl.style.opacity = mouse.active || warping ? '1' : '0';

      if (mouse.active && speed > 0.95) {
        trail.push({ x: pos.x, y: pos.y, a: inGravity ? 0.78 : 0.45 });
        if (trail.length > 24) trail.shift();
      }
      if (trail.length > 0) {
        ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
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
      }

      const settled =
        !inGravity &&
        !warping &&
        speed < 0.08 &&
        Math.hypot(dx, dy) < 0.5 &&
        Math.abs(1 - pos.scale) < 0.01 &&
        trail.length === 0;
      if (!settled) rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (!mouse.active || rafId) return;
      if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 920) wake();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    stopPlane = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      trailCanvas?.remove();
      planeEl?.remove();
      trailCanvas = null;
      planeEl = null;
      stopPlane = null;
      setPulling(false);
    };
  };

  if (planeEnabled) startPlane();

  planeToggle?.addEventListener('change', () => {
    planeEnabled = planeToggle.checked;
    if (planeEnabled) startPlane();
    else stopPlane?.();
  });
}
