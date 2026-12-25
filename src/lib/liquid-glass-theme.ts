import { startTransition, useEffect, useState } from 'react';

export type LiquidGlassKitModule = typeof import('../components/LiquidGlassKit');

export function isLiquidGlassTheme(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'glass';
}

let hardwareWebglChecked = false;
let hardwareWebglSupported = true;

/**
 * 检测浏览器是否具备硬件加速 WebGL2（排除 SwiftShader / Windows WARP / Microsoft Basic Render Driver 等纯 CPU 渲染器）：
 * 在无硬件 GPU 的 Windows 或受限移动端 WebView 中直接回退纯 CSS 毛玻璃，避免数十秒编译与回读卡顿。
 */
export function hasHardwareWebGL2(): boolean {
  if (typeof document === 'undefined') return false;
  if (hardwareWebglChecked) return hardwareWebglSupported;
  hardwareWebglChecked = true;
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
      hardwareWebglSupported = false;
      document.documentElement.dataset.webglHw = 'off';
      return false;
    }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (
        /swiftshader|llvmpipe|softpipe|software|basic render driver|warp|mesa offscreen|gdi generic/i.test(
          renderer,
        )
      ) {
        hardwareWebglSupported = false;
      }
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    hardwareWebglSupported = false;
  }
  document.documentElement.dataset.webglHw = hardwareWebglSupported ? 'on' : 'off';
  return hardwareWebglSupported;
}

export function isLiquidGlassRuntimeReady(): boolean {
  return isLiquidGlassTheme() && hasHardwareWebGL2();
}

let cachedKit: LiquidGlassKitModule | null = null;
let loadingKit: Promise<LiquidGlassKitModule> | null = null;

export function loadLiquidGlassKit(): Promise<LiquidGlassKitModule> {
  if (cachedKit) return Promise.resolve(cachedKit);
  if (!loadingKit) {
    loadingKit = import('../components/LiquidGlassKit').then((mod) => {
      cachedKit = mod;
      return mod;
    });
  }
  return loadingKit;
}

/** 鼠标悬停主题菜单或材质切换条时提前拉取组件脚本（零 WebGL 上下文初始化开销） */
export function preloadLiquidGlassKit(): void {
  if (cachedKit || loadingKit || typeof window === 'undefined') return;
  if (!hasHardwareWebGL2()) return;
  void loadLiquidGlassKit();
}

// 若用户保存的偏好就是液态玻璃主题且具备硬件 WebGL2，启动即并行预取原版组件块
if (typeof window !== 'undefined' && isLiquidGlassRuntimeReady()) {
  void loadLiquidGlassKit();
}

export function useIsLiquidGlassTheme(): boolean {
  const [active, setActive] = useState<boolean>(() => isLiquidGlassRuntimeReady());

  useEffect(() => {
    const sync = () => {
      const next = isLiquidGlassRuntimeReady();
      startTransition(() => setActive(next));
    };
    sync();
    window.addEventListener('resume-theme-change', sync);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      window.removeEventListener('resume-theme-change', sync);
      mo.disconnect();
    };
  }, []);

  return active;
}

/**
 * 仅在当前处于液态玻璃主题（data-theme="glass" 且具备硬件 WebGL2）时按需返回原版组件模块；
 * 默认纯净毛玻璃（clean）与其他 5 套平面主题返回 null，实现零 WebGL2 代码下载与零 GPU 初始化。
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

// 分帧升级队列：首次切入液态玻璃时每帧只挂载 1 张大尺寸 GlassCard，避免 Windows ANGLE/D3D11 单帧集中编译与回读卡顿
const cardRevealQueue: Array<() => void> = [];
let cardRevealRaf = 0;

function flushCardRevealQueue() {
  cardRevealRaf = 0;
  const next = cardRevealQueue.shift();
  if (next) next();
  if (cardRevealQueue.length > 0) {
    cardRevealRaf = requestAnimationFrame(flushCardRevealQueue);
  }
}

function enqueueCardReveal(fn: () => void): () => void {
  cardRevealQueue.push(fn);
  if (!cardRevealRaf) {
    // 延后一帧让顶栏/底栏/按钮与提示先完成绘制，再逐帧升级卡片
    cardRevealRaf = requestAnimationFrame(() => {
      if (cardRevealQueue.length === 0) {
        cardRevealRaf = 0;
        return;
      }
      cardRevealRaf = requestAnimationFrame(flushCardRevealQueue);
    });
  }
  return () => {
    const idx = cardRevealQueue.indexOf(fn);
    if (idx !== -1) cardRevealQueue.splice(idx, 1);
    if (cardRevealQueue.length === 0 && cardRevealRaf) {
      cancelAnimationFrame(cardRevealRaf);
      cardRevealRaf = 0;
    }
  };
}

/** 面向大面积 GlassCard 的分帧按需水合 Hook，单帧至多升级 1 张卡片，消除首次切入时的主线程长阻塞 */
export function useStaggeredGlassCardKit(): LiquidGlassKitModule | null {
  const kit = useLiquidGlassKit();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!kit) {
      setRevealed(false);
      return;
    }
    if (revealed) return;
    return enqueueCardReveal(() => {
      startTransition(() => setRevealed(true));
    });
  }, [kit, revealed]);

  return kit && revealed ? kit : null;
}
