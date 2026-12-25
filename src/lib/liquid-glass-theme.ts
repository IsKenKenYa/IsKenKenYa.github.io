import { startTransition, useEffect, useState } from 'react';

export type LiquidGlassKitModule = typeof import('../components/LiquidGlassKit');
export type LiquidGlassOverlayKitModule = typeof import('../components/LiquidGlassOverlayKit');
export type LiquidGlassControlsKitModule = typeof import('../components/LiquidGlassControlsKit');

const HW_CACHE_KEY = 'resume-webgl-hw-v1';
const CSS_BLUR_CACHE_KEY = 'resume-css-blur-v1';

// 若本会话已确认纯软件合成器难以承载大面积 CSS 高斯模糊，零开销直接同步到 DOM 属性
if (typeof window !== 'undefined') {
  try {
    if (sessionStorage.getItem(CSS_BLUR_CACHE_KEY) === 'off') {
      document.documentElement.dataset.cssBlur = 'off';
    }
  } catch {
    // 忽略 storage 不可用
  }
}

export function isLiquidGlassTheme(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'glass';
}

let hardwareWebglChecked = false;
let hardwareWebglSupported = false;
let pendingProbe: Promise<boolean> | null = null;

function readCachedHardwareFlag(): boolean | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = sessionStorage.getItem(HW_CACHE_KEY);
    if (cached === 'on') return true;
    if (cached === 'off') return false;
  } catch {
    // 隐私模式或禁用 storage 时忽略缓存
  }
  return null;
}

function commitHardwareFlag(supported: boolean): boolean {
  hardwareWebglChecked = true;
  hardwareWebglSupported = supported;
  const flag = supported ? 'on' : 'off';
  if (typeof document !== 'undefined' && document.documentElement.dataset.webglHw !== flag) {
    document.documentElement.dataset.webglHw = flag;
  }
  try {
    sessionStorage.setItem(HW_CACHE_KEY, flag);
  } catch {
    // 忽略存储不可用
  }
  return supported;
}

// 启动时若本会话已有探测结果，零开销直接同步到 DOM 属性，不创建任何 WebGL 上下文
const initialCachedHw = readCachedHardwareFlag();
if (initialCachedHw !== null) {
  commitHardwareFlag(initialCachedHw);
}

/**
 * 检测浏览器是否具备硬件加速 WebGL2（排除 SwiftShader / Windows WARP / Microsoft Basic Render Driver 等纯 CPU 渲染器）：
 * 结果写入 sessionStorage 与 data-webgl-hw，整个会话只探测一次。
 */
export function hasHardwareWebGL2(): boolean {
  if (typeof document === 'undefined') return false;
  if (hardwareWebglChecked) return hardwareWebglSupported;
  let supported = true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      supported = false;
    } else {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        if (
          /swiftshader|llvmpipe|softpipe|software|basic render driver|warp|mesa offscreen|gdi generic/i.test(
            renderer,
          )
        ) {
          supported = false;
        }
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    supported = false;
  }
  commitHardwareFlag(supported);
  window.dispatchEvent(new Event('resume-webgl-hw-change'));
  return supported;
}

/**
 * 非阻塞硬件探测：若尚未探测，先让当前点击帧完成关闭菜单与界面重绘，再于下一帧探测 WebGL2，
 * 避免无硬件加速环境冷启动软件 GPU 进程时阻塞点击反馈。
 */
export function probeHardwareWebGL2Async(): Promise<boolean> {
  if (hardwareWebglChecked) return Promise.resolve(hardwareWebglSupported);
  if (!pendingProbe) {
    pendingProbe = new Promise<boolean>((resolve) => {
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          const ok = hasHardwareWebGL2();
          pendingProbe = null;
          resolve(ok);
        }, 0);
      });
    });
  }
  return pendingProbe;
}

export function isLiquidGlassRuntimeReady(): boolean {
  if (!isLiquidGlassTheme()) return false;
  if (!hardwareWebglChecked) return false;
  return hardwareWebglSupported;
}

let cachedKit: LiquidGlassKitModule | null = null;
let loadingKit: Promise<LiquidGlassKitModule> | null = null;

export function loadLiquidGlassKit(): Promise<LiquidGlassKitModule> {
  if (cachedKit) return Promise.resolve(cachedKit);
  if (!loadingKit) {
    loadingKit = import('../components/LiquidGlassKit').then((mod) => {
      cachedKit = mod;
      // 有硬件加速时在后台线程提前触发 FACE 着色器链接（不阻塞主线程、不启动渲染循环）
      if (hardwareWebglSupported) {
        mod.getGlassEngine()?.prepare();
      }
      return mod;
    });
  }
  return loadingKit;
}

let cachedOverlayKit: LiquidGlassOverlayKitModule | null = null;
let loadingOverlayKit: Promise<LiquidGlassOverlayKitModule> | null = null;

export function loadLiquidGlassOverlayKit(): Promise<LiquidGlassOverlayKitModule> {
  if (cachedOverlayKit) return Promise.resolve(cachedOverlayKit);
  if (!loadingOverlayKit) {
    loadingOverlayKit = import('../components/LiquidGlassOverlayKit').then((mod) => {
      cachedOverlayKit = mod;
      return mod;
    });
  }
  return loadingOverlayKit;
}

let cachedControlsKit: LiquidGlassControlsKitModule | null = null;
let loadingControlsKit: Promise<LiquidGlassControlsKitModule> | null = null;

export function loadLiquidGlassControlsKit(): Promise<LiquidGlassControlsKitModule> {
  if (cachedControlsKit) return Promise.resolve(cachedControlsKit);
  if (!loadingControlsKit) {
    loadingControlsKit = import('../components/LiquidGlassControlsKit').then((mod) => {
      cachedControlsKit = mod;
      return mod;
    });
  }
  return loadingControlsKit;
}

/**
 * 鼠标悬停主题入口或材质切换条时提前拉取核心脚本并在硬件 GPU 上后台预编译着色器，
 * 令有 GPU / 硬件加速的用户点击即瞬时渲染，无硬件加速用户则零脚本下载。
 */
export function preloadLiquidGlassKit(): void {
  if (typeof window === 'undefined') return;
  void probeHardwareWebGL2Async().then((ok) => {
    if (!ok) return;
    void loadLiquidGlassKit();
  });
}

// 仅在已保存偏好就是液态玻璃主题时才启动预取或探测；
// 默认纯净主题与其他 5 套平面主题保持 0 个 WebGL 上下文，绝不提前拉起 GPU 进程。
if (typeof window !== 'undefined') {
  if (isLiquidGlassTheme()) {
    if (hardwareWebglChecked) {
      if (hardwareWebglSupported) void loadLiquidGlassKit();
    } else {
      void probeHardwareWebGL2Async().then((ok) => {
        if (ok && isLiquidGlassTheme()) void loadLiquidGlassKit();
      });
    }
  }

  // 默认纯净主题零 WebGL 滚屏护栏：测量滚动期间真实连续两帧动画回调耗时（t2 - t1，与滚轮触发间隔解耦），
  // 仅在连续 3 次测量单帧耗时均超过 85ms（纯软件合成器特征）时关闭大面积 CSS 高斯模糊。
  if (document.documentElement.dataset.cssBlur !== 'off') {
    let slowStreak = 0;
    let measuring = false;
    const onCleanScroll = () => {
      if (document.documentElement.dataset.theme !== 'clean') return;
      if (document.documentElement.dataset.cssBlur === 'off') {
        window.removeEventListener('scroll', onCleanScroll);
        return;
      }
      if (measuring) return;
      measuring = true;
      requestAnimationFrame((t1) => {
        requestAnimationFrame((t2) => {
          measuring = false;
          if (t2 - t1 > 85) {
            slowStreak += 1;
            if (slowStreak >= 3) {
              document.documentElement.dataset.cssBlur = 'off';
              try {
                sessionStorage.setItem(CSS_BLUR_CACHE_KEY, 'off');
              } catch {
                // 忽略 storage 不可用
              }
              window.removeEventListener('scroll', onCleanScroll);
            }
          } else {
            slowStreak = 0;
          }
        });
      });
    };
    window.addEventListener('scroll', onCleanScroll, { passive: true });
  }
}

export function useIsLiquidGlassTheme(): boolean {
  // 首次渲染固定返回 false 以与构建期预渲染 HTML 保持完全一致，随后在 effect 中同步浏览器主题与硬件状态
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => {
      if (isLiquidGlassTheme() && !hardwareWebglChecked) {
        void probeHardwareWebGL2Async();
      }
      const next = isLiquidGlassRuntimeReady();
      startTransition(() => setActive(next));
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    window.addEventListener('resume-webgl-hw-change', sync);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('resume-theme-change', sync);
      window.removeEventListener('resume-webgl-hw-change', sync);
      mo.disconnect();
    };
  }, []);

  return active;
}

/**
 * 仅在当前处于液态玻璃主题（data-theme="glass" 且具备硬件 WebGL2）时按需返回核心液态玻璃模块；
 * 默认纯净毛玻璃（clean）、无硬件加速回退与其他 5 套平面主题返回 null，实现零 WebGL2 代码下载与零 GPU 初始化。
 */
export function useLiquidGlassKit(): LiquidGlassKitModule | null {
  const active = useIsLiquidGlassTheme();
  const [kit, setKit] = useState<LiquidGlassKitModule | null>(() => (active ? cachedKit : null));

  useEffect(() => {
    if (!active) {
      setKit(null);
      return;
    }
    if (cachedKit) {
      startTransition(() => setKit(cachedKit));
      return;
    }
    let cancelled = false;
    void loadLiquidGlassKit().then((mod) => {
      if (!cancelled) startTransition(() => setKit(mod));
    });
    return () => {
      cancelled = true;
    };
  }, [active]);

  return active ? kit : null;
}

/** 仅在液态玻璃模式下实际渲染弹窗或手风琴时再拉取次级模块，削减首屏切换 ~85 KB 下载量 */
export function useLiquidGlassOverlayKit(): LiquidGlassOverlayKitModule | null {
  const active = useIsLiquidGlassTheme();
  const [kit, setKit] = useState<LiquidGlassOverlayKitModule | null>(() =>
    active ? cachedOverlayKit : null,
  );

  useEffect(() => {
    if (!active) {
      setKit(null);
      return;
    }
    if (cachedOverlayKit) {
      startTransition(() => setKit(cachedOverlayKit));
      return;
    }
    let cancelled = false;
    void loadLiquidGlassOverlayKit().then((mod) => {
      if (!cancelled) startTransition(() => setKit(mod));
    });
    return () => {
      cancelled = true;
    };
  }, [active]);

  return active ? kit : null;
}

/** 仅在液态玻璃模式下实际渲染 Switch / Checkbox / RangeSlider 时再加载 Three.js 控件包 */
export function useLiquidGlassControlsKit(): LiquidGlassControlsKitModule | null {
  const active = useIsLiquidGlassTheme();
  const [kit, setKit] = useState<LiquidGlassControlsKitModule | null>(() =>
    active ? cachedControlsKit : null,
  );

  useEffect(() => {
    if (!active) {
      setKit(null);
      return;
    }
    if (cachedControlsKit) {
      startTransition(() => setKit(cachedControlsKit));
      return;
    }
    let cancelled = false;
    void loadLiquidGlassControlsKit().then((mod) => {
      if (!cancelled) startTransition(() => setKit(mod));
    });
    return () => {
      cancelled = true;
    };
  }, [active]);

  return active ? kit : null;
}

// 滚动活跃检测 + 分帧升级队列：
// 1. 首次切入液态玻璃时每帧至多挂载 1 张 GlassCard，避免 Windows ANGLE/D3D11 单帧集中编译与回读卡顿；
// 2. 滚动经过下方新模块时暂缓新 WebGL2 宿主的创建，待滚屏停稳（120ms）后逐帧平滑升级，消除滚屏掉帧毛刺。
const cardRevealQueue: Array<() => void> = [];
const controlRevealQueue: Array<() => void> = [];
let revealRaf = 0;
let scrollSettleTimer = 0;
let scrollingNow = false;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'scroll',
    () => {
      scrollingNow = true;
      if (scrollSettleTimer) window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(() => {
        scrollSettleTimer = 0;
        scrollingNow = false;
        scheduleRevealFlush();
      }, 120);
    },
    { passive: true },
  );
}

function flushRevealQueues() {
  revealRaf = 0;
  if (scrollingNow) return;
  // 每帧升级至多 2 个小型控件或 1 张大面积卡片，保持单帧主线程耗时平稳
  if (controlRevealQueue.length > 0) {
    for (let i = 0; i < 2 && controlRevealQueue.length > 0; i++) {
      controlRevealQueue.shift()?.();
    }
  } else {
    cardRevealQueue.shift()?.();
  }
  if (controlRevealQueue.length > 0 || cardRevealQueue.length > 0) {
    revealRaf = requestAnimationFrame(flushRevealQueues);
  }
}

function scheduleRevealFlush() {
  if (scrollingNow || revealRaf) return;
  if (controlRevealQueue.length === 0 && cardRevealQueue.length === 0) return;
  revealRaf = requestAnimationFrame(flushRevealQueues);
}

function enqueueReveal(queue: Array<() => void>, fn: () => void, delayFrame = false): () => void {
  queue.push(fn);
  if (!scrollingNow && !revealRaf) {
    if (delayFrame) {
      revealRaf = requestAnimationFrame(() => {
        revealRaf = 0;
        scheduleRevealFlush();
      });
    } else {
      scheduleRevealFlush();
    }
  }
  return () => {
    const idx = queue.indexOf(fn);
    if (idx !== -1) queue.splice(idx, 1);
    if (cardRevealQueue.length === 0 && controlRevealQueue.length === 0 && revealRaf) {
      cancelAnimationFrame(revealRaf);
      revealRaf = 0;
    }
  };
}

/** 面向大面积 GlassCard 的滚动感知分帧水合 Hook：单帧至多升级 1 张卡片，滚屏期间零新建宿主 */
export function useStaggeredGlassCardKit(): LiquidGlassKitModule | null {
  const kit = useLiquidGlassKit();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!kit) {
      setRevealed(false);
      return;
    }
    if (revealed) return;
    return enqueueReveal(
      cardRevealQueue,
      () => {
        startTransition(() => setRevealed(true));
      },
      true,
    );
  }, [kit, revealed]);

  return kit && revealed ? kit : null;
}

/** 面向独立按钮与分段控件的滚动感知 Hook：静止态即时挂载，滚屏中挂载的新实例延至停稳后平滑升级 */
export function useScrollSafeGlassKit(): LiquidGlassKitModule | null {
  const kit = useLiquidGlassKit();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!kit) {
      setRevealed(false);
      return;
    }
    if (revealed) return;
    if (!scrollingNow) {
      startTransition(() => setRevealed(true));
      return;
    }
    return enqueueReveal(controlRevealQueue, () => {
      startTransition(() => setRevealed(true));
    });
  }, [kit, revealed]);

  return kit && revealed ? kit : null;
}
