import { TOAST_EVENT_NAME, type ToastPayload } from '../lib/notify';

export type ThemeId =
  | 'clean'
  | 'dark'
  | 'glass'
  | 'paper'
  | 'brutal'
  | 'code-light'
  | 'code-dark';

export type GlassSurfaceMode = 'liquid' | 'hybrid' | 'frosted';

const VALID_THEMES = new Set<ThemeId>([
  'clean',
  'dark',
  'glass',
  'paper',
  'brutal',
  'code-light',
  'code-dark',
]);

let firaLoaded = false;
let glassModulePromise: Promise<typeof import('../glass/liquid-engine')> | null = null;
let glassSupported = true;
let toastRegion: HTMLDivElement | null = null;

function isEn() {
  return document.documentElement.lang.toLowerCase().startsWith('en');
}

/** 轻量原生毛玻璃通知条（替代 40KB React Toast 与整页涟漪） */
export function showToast(title: string, description?: string) {
  if (!toastRegion) {
    toastRegion = document.createElement('div');
    toastRegion.setAttribute('aria-live', 'polite');
    toastRegion.setAttribute('data-glass-skip', '');
    toastRegion.className =
      'pointer-events-none fixed inset-x-0 top-16 z-50 flex flex-col items-center gap-2 px-4 print:hidden';
    document.body.appendChild(toastRegion);
  }
  const item = document.createElement('div');
  item.className =
    'site-toast pointer-events-auto flex max-w-sm flex-col rounded-2xl px-4 py-2.5 text-center shadow-lg transition-all duration-200';
  item.style.opacity = '0';
  item.style.transform = 'translateY(-8px) scale(0.96)';

  const heading = document.createElement('p');
  heading.className = 'text-xs font-semibold';
  heading.textContent = title;
  item.appendChild(heading);

  if (description) {
    const desc = document.createElement('p');
    desc.className = 'mt-0.5 text-[11px] opacity-75';
    desc.textContent = description;
    item.appendChild(desc);
  }

  toastRegion.appendChild(item);
  requestAnimationFrame(() => {
    item.style.opacity = '1';
    item.style.transform = 'translateY(0) scale(1)';
  });

  window.setTimeout(() => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(-6px) scale(0.96)';
    window.setTimeout(() => item.remove(), 220);
  }, 2400);
}

function ensureFiraCode(theme: ThemeId) {
  if (firaLoaded || (theme !== 'code-light' && theme !== 'code-dark')) return;
  firaLoaded = true;
  import('../styles/fira-code.css').catch(() => {});
}

async function syncLiquidGlassEngine(theme: ThemeId): Promise<boolean> {
  if (theme === 'glass') {
    if (!glassModulePromise) {
      glassModulePromise = import('../glass/liquid-engine');
    }
    const mod = await glassModulePromise;
    const ok = mod.activateLiquidGlass();
    glassSupported = ok;
    syncOpticsUi();
    return ok;
  }
  if (glassModulePromise) {
    const mod = await glassModulePromise;
    mod.deactivateLiquidGlass();
  }
  syncOpticsUi();
  return false;
}

function syncThemeUi(theme: ThemeId) {
  const activeBtn = document.querySelector<HTMLButtonElement>(`[data-theme-pick="${theme}"]`);
  const label = activeBtn?.dataset.themeLabel;
  const labelTarget = document.querySelector<HTMLElement>('[data-current-theme-label]');
  if (label && labelTarget) labelTarget.textContent = label;

  document.querySelectorAll<HTMLButtonElement>('[data-theme-pick]').forEach((btn) => {
    const active = btn.dataset.themePick === theme;
    btn.setAttribute('aria-checked', String(active));
    btn.dataset.active = active ? 'true' : 'false';
  });
}

const tabControllers: Array<() => void> = [];

function syncAllGlassTabs() {
  for (const fn of tabControllers) fn();
}

/**
 * 复刻 iOS 26 GlassTabBar / GlassTabs 弹簧滑动与手势拖拽放大镜透镜：
 * - 点击或横向拖拽时，液态玻璃透镜按阻尼弹簧滑移并随速度弹性形变；
 * - 底部 Dock 切换页面前展示约 190ms 滑移过渡动画。
 */
function initGlassTabs() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-glass-tabs]').forEach((track) => {
    const lens = track.querySelector<HTMLElement>('[data-glass-lens]');
    const items = [...track.querySelectorAll<HTMLElement>('[data-tab-item]')];
    if (!lens || items.length === 0) return;

    const isDock = track.dataset.glassTabs === 'dock';
    let curX = 0;
    let curW = 0;
    let vx = 0;
    let vw = 0;
    let targetX = 0;
    let targetW = 0;
    let hasActive = false;
    let initialized = false;
    let dragging = false;
    let dragMoved = false;
    let startClientX = 0;
    let startOffsetX = 0;
    let dragX = 0;
    let rafId = 0;
    let lastTs = 0;

    const measureItem = (el: HTMLElement) => ({
      x: el.offsetLeft,
      w: el.offsetWidth,
    });

    const getActiveItem = () => items.find((el) => el.dataset.active === 'true') ?? null;

    const applyLens = (x: number, w: number, stretch = 0) => {
      const sx = 1 + Math.min(0.12, Math.abs(stretch) * 0.00018);
      const sy = 1 - Math.min(0.06, Math.abs(stretch) * 0.00009);
      const lift = dragging ? 1.08 : 1;
      lens.style.opacity = hasActive || dragging ? '1' : '0';
      lens.style.width = `${Math.max(24, w)}px`;
      lens.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${(sx * lift).toFixed(4)}, ${(sy * lift).toFixed(4)})`;
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTs ? Math.min((now - lastTs) / 1000, 1 / 30) : 1 / 60;
      lastTs = now;

      if (dragging) {
        applyLens(dragX, curW, vx);
        return;
      }

      if (reducedMotion || !initialized) {
        curX = targetX;
        curW = targetW;
        vx = 0;
        vw = 0;
        initialized = true;
        applyLens(curX, curW, 0);
        return;
      }

      const omega = 24;
      const zeta = 0.76;
      const step = (x: number, v: number, t: number): [number, number] => {
        const f = 1 + 2 * dt * zeta * omega;
        const oo = omega * omega;
        const hoo = dt * oo;
        const hhoo = dt * hoo;
        const det = 1 / (f + hhoo);
        return [(f * x + dt * v + hhoo * t) * det, (v + hoo * (t - x)) * det];
      };

      [curX, vx] = step(curX, vx, targetX);
      [curW, vw] = step(curW, vw, targetW);
      applyLens(curX, curW, vx);

      const done =
        Math.abs(targetX - curX) < 0.25 &&
        Math.abs(targetW - curW) < 0.25 &&
        Math.abs(vx) < 2 &&
        Math.abs(vw) < 2;
      if (!done) {
        rafId = requestAnimationFrame(tick);
      } else {
        curX = targetX;
        curW = targetW;
        vx = 0;
        vw = 0;
        lastTs = 0;
        applyLens(curX, curW, 0);
      }
    };

    const syncTarget = (instant = false) => {
      const active = getActiveItem();
      hasActive = Boolean(active);
      if (!active) {
        lens.style.opacity = '0';
        return;
      }
      const m = measureItem(active);
      targetX = m.x;
      targetW = m.w;
      if (instant || !initialized) {
        curX = targetX;
        curW = targetW;
        initialized = true;
        applyLens(curX, curW, 0);
        return;
      }
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const pickAtClientX = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      const rel = clientX - rect.left;
      let best = items[0];
      let bestDist = Infinity;
      for (const el of items) {
        const cx = el.offsetLeft + el.offsetWidth * 0.5;
        const d = Math.abs(cx - rel);
        if (d < bestDist) {
          bestDist = d;
          best = el;
        }
      }
      return best;
    };

    const triggerItem = (el: HTMLElement) => {
      if (isDock) {
        const href = el.getAttribute('href');
        const alreadyCurrent = el.getAttribute('aria-current') === 'page';
        items.forEach((it) => {
          it.dataset.active = it === el ? 'true' : 'false';
        });
        syncTarget(false);
        if (href && !alreadyCurrent) {
          window.setTimeout(() => {
            window.location.href = href;
          }, reducedMotion ? 0 : 190);
        }
        return;
      }
      el.click();
    };

    // 底部 Dock 点击时也播放液态透镜滑移后再跳转
    if (isDock) {
      items.forEach((el) => {
        el.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (dragMoved) {
            e.preventDefault();
            return;
          }
          const href = el.getAttribute('href');
          if (!href || el.getAttribute('aria-current') === 'page') return;
          e.preventDefault();
          triggerItem(el);
        });
      });
    }

    // 指针按住横向拖拽透镜滑移选台/切换
    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const active = getActiveItem() ?? pickAtClientX(e.clientX);
      const m = measureItem(active);
      if (!initialized) {
        curX = m.x;
        curW = m.w;
        initialized = true;
      }
      dragging = true;
      dragMoved = false;
      startClientX = e.clientX;
      startOffsetX = curX;
      dragX = curX;
      track.setPointerCapture(e.pointerId);
    });

    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startClientX;
      if (!dragMoved && Math.abs(dx) > 5) {
        dragMoved = true;
        lens.dataset.dragging = 'true';
        hasActive = true;
      }
      if (!dragMoved) return;
      const minX = items[0].offsetLeft;
      const last = items[items.length - 1];
      const maxX = last.offsetLeft + last.offsetWidth - curW;
      const nextX = Math.max(minX, Math.min(maxX, startOffsetX + dx));
      vx = (nextX - dragX) * 45;
      dragX = nextX;
      const hovered = pickAtClientX(e.clientX);
      curW += (hovered.offsetWidth - curW) * 0.25;
      applyLens(dragX, curW, vx);
    });

    const endDrag = (e: PointerEvent) => {
      if (!dragging) return;
      const wasDrag = dragMoved;
      dragging = false;
      delete lens.dataset.dragging;
      if (wasDrag) {
        curX = dragX;
        const target = pickAtClientX(e.clientX);
        triggerItem(target);
        window.setTimeout(() => {
          dragMoved = false;
        }, 40);
      } else {
        syncTarget(false);
      }
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);

    const resync = () => syncTarget(false);
    tabControllers.push(resync);
    window.addEventListener('resize', () => syncTarget(true), { passive: true });
    requestAnimationFrame(() => syncTarget(true));
  });
}

function syncOpticsUi() {
  const theme = (document.documentElement.dataset.theme as ThemeId) || 'clean';
  const isGlass = theme === 'glass' && glassSupported;
  const surface = (document.documentElement.dataset.glassSurface as GlassSurfaceMode) || 'liquid';

  document.querySelectorAll<HTMLButtonElement>('[data-glass-optics]').forEach((btn) => {
    const selected = isGlass && btn.dataset.glassOptics === surface;
    btn.setAttribute('aria-checked', String(selected));
    btn.dataset.active = selected ? 'true' : 'false';
  });

  const hint = document.querySelector<HTMLElement>('[data-glass-optics-hint]');
  if (hint) {
    hint.textContent = isGlass
      ? (hint.dataset.activeText ?? '')
      : (hint.dataset.cleanText ?? '');
  }
  syncAllGlassTabs();
}

export function applySiteTheme(theme: ThemeId, announce = false) {
  if (!VALID_THEMES.has(theme)) return;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || theme === 'code-dark' || (theme === 'glass' && prefersDark);
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', isDark);
  try {
    localStorage.setItem('resume-theme', theme);
  } catch {}
  ensureFiraCode(theme);
  syncThemeUi(theme);
  window.dispatchEvent(new Event('resume-theme-change'));
  void syncLiquidGlassEngine(theme).then((ok) => {
    if (!announce) return;
    if (theme === 'glass' && !ok) {
      showToast(
        isEn()
          ? 'WebGL2 unavailable, staying on CSS frosted glass'
          : '当前环境不支持 WebGL2，继续使用纯 CSS 毛玻璃',
      );
      return;
    }
    const btn = document.querySelector<HTMLButtonElement>(`[data-theme-pick="${theme}"]`);
    const label = btn?.dataset.themeLabel ?? theme;
    showToast(isEn() ? `Theme: ${label}` : `已切换至「${label}」`);
  });
}

function syncResumeControls() {
  const lens = document.documentElement.dataset.lens || 'all';
  const density = document.documentElement.dataset.density || 'full';
  document.querySelectorAll<HTMLButtonElement>('[data-resume-lens]').forEach((btn) => {
    const active = btn.dataset.resumeLens === lens;
    btn.setAttribute('aria-checked', String(active));
    btn.dataset.active = active ? 'true' : 'false';
  });
  document.querySelectorAll<HTMLButtonElement>('[data-resume-density]').forEach((btn) => {
    const active = btn.dataset.resumeDensity === density;
    btn.setAttribute('aria-checked', String(active));
    btn.dataset.active = active ? 'true' : 'false';
  });
  syncAllGlassTabs();
}

function syncWorkFilter(track: string) {
  document.querySelectorAll<HTMLButtonElement>('[data-work-track]').forEach((btn) => {
    const active = btn.dataset.workTrack === track;
    btn.setAttribute('aria-checked', String(active));
    btn.dataset.active = active ? 'true' : 'false';
  });
  document.querySelectorAll<HTMLElement>('[data-work-card]').forEach((card) => {
    const tracks = (card.dataset.workTracks || '').split(' ');
    const show = track === 'all' || tracks.includes(track);
    card.hidden = !show;
  });
  syncAllGlassTabs();
  window.dispatchEvent(new Event('glass-layout-change'));
}

function openPalette() {
  void import('./command-palette-lazy').then((m) => m.toggleCommandPalette());
}

function initLightbox() {
  const dlg = document.getElementById('media-lightbox') as HTMLDialogElement | null;
  if (!dlg) return;
  const img = dlg.querySelector<HTMLImageElement>('[data-lightbox-img]');
  const triggers = [...document.querySelectorAll<HTMLButtonElement>('[data-media-lightbox]')];
  if (!img || triggers.length === 0) return;

  let current = 0;
  const show = (idx: number) => {
    current = (idx + triggers.length) % triggers.length;
    const btn = triggers[current];
    img.src = btn.dataset.src || '';
    img.alt = btn.dataset.alt || '';
  };

  triggers.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      show(idx);
      dlg.showModal();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (!dlg.open) return;
    if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'ArrowLeft') show(current - 1);
  });
}

function initSiteRuntime() {
  const initialTheme = (document.documentElement.dataset.theme as ThemeId) || 'clean';
  ensureFiraCode(initialTheme);
  syncThemeUi(initialTheme);
  initGlassTabs();
  syncOpticsUi();
  syncResumeControls();
  initLightbox();

  if (initialTheme === 'glass') {
    void syncLiquidGlassEngine('glass');
  }

  // 系统浅/深色切换时自动同步液态玻璃色调
  window.addEventListener('resume-theme-change', () => {
    const theme = (document.documentElement.dataset.theme as ThemeId) || 'clean';
    ensureFiraCode(theme);
    syncThemeUi(theme);
    syncOpticsUi();
  });

  window.addEventListener('resume-view-change', syncResumeControls);

  window.addEventListener(TOAST_EVENT_NAME, (e) => {
    const payload = (e as CustomEvent<ToastPayload>).detail;
    if (payload?.title) showToast(payload.title, payload.description);
  });

  // ⌘K / Ctrl+K 全局命令面板按需加载
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPalette();
    }
  });
  window.addEventListener('open-command-palette', openPalette);

  // 统一事件委托处理所有轻量按钮与原生弹窗
  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const searchBtn = target.closest<HTMLElement>('[data-open-search]');
    if (searchBtn) {
      openPalette();
      return;
    }

    const themeBtn = target.closest<HTMLButtonElement>('[data-theme-pick]');
    if (themeBtn?.dataset.themePick) {
      const pop = themeBtn.closest<HTMLElement>('[popover]');
      if (pop && 'hidePopover' in pop) pop.hidePopover();
      applySiteTheme(themeBtn.dataset.themePick as ThemeId, true);
      return;
    }

    const opticsBtn = target.closest<HTMLButtonElement>('[data-glass-optics]');
    if (opticsBtn?.dataset.glassOptics) {
      const next = opticsBtn.dataset.glassOptics as GlassSurfaceMode;
      document.documentElement.dataset.glassSurface = next;
      window.dispatchEvent(new CustomEvent<GlassSurfaceMode>('glass-surface-change', { detail: next }));
      if (document.documentElement.dataset.theme !== 'glass') {
        applySiteTheme('glass', false);
        void syncLiquidGlassEngine('glass').then((ok) => {
          showToast(
            ok
              ? isEn()
                ? 'Enabled WebGL2 Liquid Glass'
                : '已开启 WebGL2 液态玻璃模式'
              : isEn()
                ? 'WebGL2 unavailable, staying on CSS frosted glass'
                : '当前环境不支持 WebGL2，继续使用纯 CSS 毛玻璃',
          );
        });
      } else {
        syncOpticsUi();
      }
      return;
    }

    const trackBtn = target.closest<HTMLButtonElement>('[data-work-track]');
    if (trackBtn?.dataset.workTrack) {
      syncWorkFilter(trackBtn.dataset.workTrack);
      return;
    }

    const lensBtn = target.closest<HTMLButtonElement>('[data-resume-lens]');
    if (lensBtn?.dataset.resumeLens) {
      document.documentElement.dataset.lens = lensBtn.dataset.resumeLens;
      window.dispatchEvent(new Event('resume-view-change'));
      return;
    }

    const densityBtn = target.closest<HTMLButtonElement>('[data-resume-density]');
    if (densityBtn?.dataset.resumeDensity) {
      document.documentElement.dataset.density = densityBtn.dataset.resumeDensity;
      window.dispatchEvent(new Event('resume-view-change'));
      return;
    }

    const printBtn = target.closest<HTMLElement>('[data-print-resume]');
    if (printBtn) {
      window.print();
      return;
    }

    const copyBtn = target.closest<HTMLElement>('[data-copy-email]');
    if (copyBtn) {
      const email = copyBtn.dataset.copyEmail || '';
      if (!email) return;
      navigator.clipboard
        ?.writeText(email)
        .then(() => {
          showToast(isEn() ? 'Email Copied' : '邮箱已复制', email);
          const lbl = copyBtn.querySelector<HTMLElement>('[data-copy-label]');
          if (lbl && copyBtn.dataset.copiedText) {
            const orig = lbl.textContent;
            lbl.textContent = copyBtn.dataset.copiedText;
            window.setTimeout(() => {
              lbl.textContent = orig;
            }, 1600);
          }
        })
        .catch(() => {
          window.location.href = `mailto:${email}`;
        });
      return;
    }

    const openDlgBtn = target.closest<HTMLElement>('[data-open-dialog]');
    if (openDlgBtn?.dataset.openDialog) {
      const dlg = document.getElementById(openDlgBtn.dataset.openDialog) as HTMLDialogElement | null;
      dlg?.showModal();
      return;
    }

    const closeDlgBtn = target.closest<HTMLElement>('[data-close-dialog]');
    if (closeDlgBtn) {
      closeDlgBtn.closest('dialog')?.close();
      return;
    }

    const closePopBtn = target.closest<HTMLElement>('[data-close-popover]');
    if (closePopBtn) {
      const pop = closePopBtn.closest<HTMLElement>('[popover]');
      if (pop && 'hidePopover' in pop) pop.hidePopover();
      return;
    }

    const topBtn = target.closest<HTMLElement>('[data-back-to-top]');
    if (topBtn) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Safari 不支持 closedby="any" 时的原生 <dialog> 遮罩点击关闭兜底
    if (target instanceof HTMLDialogElement && !('closedBy' in HTMLDialogElement.prototype)) {
      const r = target.getBoundingClientRect();
      if (
        e.clientY < r.top ||
        e.clientY > r.bottom ||
        e.clientX < r.left ||
        e.clientX > r.right
      ) {
        target.close();
      }
    }
  });

  // 零滚动监听器：用顶部 420px 哨兵的 IntersectionObserver 控制回到顶部按钮显隐
  const backToTop = document.querySelector<HTMLElement>('[data-back-to-top-wrap]');
  const sentinel = document.querySelector<HTMLElement>('[data-top-sentinel]');
  if (backToTop && sentinel) {
    new IntersectionObserver(([entry]) => {
      backToTop.dataset.visible = entry.isIntersecting ? 'false' : 'true';
    }).observe(sentinel);
  }

  // 原生 popover 打开前自动相对触发按钮定位并防溢出（兼容全浏览器）
  document.querySelectorAll<HTMLElement>('[popover][data-popover-align]').forEach((pop) => {
    pop.addEventListener('beforetoggle', (e) => {
      if ((e as ToggleEvent).newState !== 'open') return;
      const trigger = document.querySelector<HTMLElement>(`[popovertarget="${pop.id}"]`);
      if (!trigger) return;
      const r = trigger.getBoundingClientRect();
      const align = pop.dataset.popoverAlign;
      if (align === 'end') {
        pop.style.top = `${Math.round(r.bottom + 8)}px`;
        pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
        pop.style.left = 'auto';
      } else {
        const w = Math.min(288, window.innerWidth - 24);
        const left = Math.max(12, Math.min(window.innerWidth - w - 12, Math.round(r.left)));
        const preferTop = r.top > 310;
        pop.style.left = `${left}px`;
        pop.style.right = 'auto';
        if (preferTop) {
          pop.style.top = 'auto';
          pop.style.bottom = `${Math.max(12, Math.round(window.innerHeight - r.top + 10))}px`;
        } else {
          pop.style.bottom = 'auto';
          pop.style.top = `${Math.round(r.bottom + 10)}px`;
        }
      }
    });
  });

  // 原生 <details> 展开/折叠时通知 WebGL2 引擎同步下方卡片位置
  document.addEventListener(
    'toggle',
    (e) => {
      if (e.target instanceof HTMLDetailsElement) {
        window.dispatchEvent(new Event('glass-layout-change'));
      }
    },
    true,
  );

  // 仅首页按空闲懒加载纸飞机与水晶球传送门交互模块
  const portal = document.getElementById('portal');
  if (portal) {
    const loadHomeInteractive = () => {
      void import('./home-interactive').then((m) => m.initHomeInteractive());
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(loadHomeInteractive, { timeout: 1200 });
    } else {
      globalThis.setTimeout(loadHomeInteractive, 300);
    }
  }
}

initSiteRuntime();
