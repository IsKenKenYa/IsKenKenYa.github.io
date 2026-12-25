import { useEffect, useState } from 'react';

export type LiquidGlassKitModule = typeof import('../components/LiquidGlassKit');

export function isLiquidGlassTheme(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'glass';
}

let hardwareWebglChecked = false;
let hardwareWebglSupported = true;

/**
 * 检测浏览器是否具备硬件加速 WebGL2（排除 SwiftShader / Microsoft Basic Render Driver 等 CPU 软渲染）：
 * 在无硬件 GPU 的 Windows 或受限移动端 WebView 中直接回退纯 CSS 毛玻璃，避免数十秒编译与回读卡死。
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
      if (/swiftshader|llvmpipe|softpipe|software|basic render driver/i.test(renderer)) {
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

// 若用户保存的偏好就是液态玻璃主题且具备硬件 WebGL2，启动即并行预取原版组件块
if (typeof window !== 'undefined' && isLiquidGlassRuntimeReady()) {
  void loadLiquidGlassKit();
}

export function useIsLiquidGlassTheme(): boolean {
  const [active, setActive] = useState<boolean>(() => isLiquidGlassRuntimeReady());

  useEffect(() => {
    const sync = () => setActive(isLiquidGlassRuntimeReady());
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
 * 仅在当前处于液态玻璃主题（data-theme="glass"）时按需返回原版 bilalgursen/liquid-glass 模块；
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
      setKit(cachedKit);
      return;
    }
    let cancelled = false;
    void loadLiquidGlassKit().then((mod) => {
      if (!cancelled) setKit(mod);
    });
    return () => {
      cancelled = true;
    };
  }, [active]);

  return active ? kit : null;
}
