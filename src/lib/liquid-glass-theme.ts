import { useEffect, useState } from 'react';

export type LiquidGlassKitModule = typeof import('../components/LiquidGlassKit');

export function isLiquidGlassTheme(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'glass';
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

// 若用户保存的偏好就是液态玻璃主题，启动即并行预取原版组件块，减少首次切换等待
if (typeof window !== 'undefined' && isLiquidGlassTheme()) {
  void loadLiquidGlassKit();
}

export function useIsLiquidGlassTheme(): boolean {
  const [active, setActive] = useState<boolean>(() => isLiquidGlassTheme());

  useEffect(() => {
    const sync = () => setActive(isLiquidGlassTheme());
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
