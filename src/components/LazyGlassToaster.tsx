import { useEffect, useState, type ComponentType } from 'react';
import { isLiquidGlassRuntimeReady, useIsLiquidGlassTheme } from '../lib/liquid-glass-theme';
import { TOAST_EVENT_NAME, type ToastPayload } from '../lib/notify';

type GlassToastModule = typeof import('./liquid-glass/glass-toast');

interface Props {
  title: string;
}

interface PlainToastItem extends ToastPayload {
  id: number;
}

/**
 * 零首屏开销的通知宿主：
 * - 非液态玻璃主题下使用纯 CSS 轻量通知，完全不拉取或启动 WebGL2；
 * - 液态玻璃主题下首次触发通知时按需加载原版 bilalgursen/liquid-glass GlassToaster。
 */
export default function LazyGlassToaster({ title }: Props) {
  const isGlass = useIsLiquidGlassTheme();
  const [ToasterComp, setToasterComp] = useState<ComponentType<{
    side?: 'top' | 'bottom';
    align?: 'start' | 'center' | 'end';
    title?: string;
    gather?: boolean;
  }> | null>(null);
  const [plainToasts, setPlainToasts] = useState<PlainToastItem[]>([]);

  useEffect(() => {
    let modPromise: Promise<GlassToastModule> | null = null;
    let mounted = true;
    let seq = 1;

    const dispatchToKit = (mod: GlassToastModule, payload: ToastPayload) => {
      const opts = payload.description ? { description: payload.description } : undefined;
      if (payload.kind === 'success') mod.toast.success(payload.title, opts);
      else if (payload.kind === 'info') mod.toast.info(payload.title, opts);
      else if (payload.kind === 'warning') mod.toast.warning(payload.title, opts);
      else if (payload.kind === 'error') mod.toast.error(payload.title, opts);
      else mod.toast(payload.title, opts);
    };

    const onToast = (event: Event) => {
      const payload = (event as CustomEvent<ToastPayload>).detail;
      if (!payload) return;
      if (!isLiquidGlassRuntimeReady()) {
        const id = seq++;
        setPlainToasts((prev) => [...prev.slice(-2), { ...payload, id }]);
        window.setTimeout(() => {
          if (mounted) {
            setPlainToasts((prev) => prev.filter((t) => t.id !== id));
          }
        }, 2800);
        return;
      }
      if (!modPromise) {
        modPromise = import('./liquid-glass/glass-toast').then((mod) => {
          if (mounted) {
            setToasterComp(() => mod.GlassToaster);
          }
          return mod;
        });
      }
      modPromise.then((mod) => {
        requestAnimationFrame(() => dispatchToKit(mod, payload));
      });
    };

    window.addEventListener(TOAST_EVENT_NAME, onToast);
    return () => {
      mounted = false;
      window.removeEventListener(TOAST_EVENT_NAME, onToast);
    };
  }, []);

  if (isGlass) {
    if (!ToasterComp) return null;
    return <ToasterComp side="top" align="center" title={title} gather={false} />;
  }

  if (plainToasts.length === 0) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      data-glass-skip=""
      className="pointer-events-none fixed inset-x-0 top-16 z-50 flex flex-col items-center gap-2 px-4 print:hidden"
    >
      {plainToasts.map((item) => (
        <div
          key={item.id}
          className="plain-glass-popup pointer-events-auto max-w-sm rounded-full px-4 py-2 text-center text-xs font-semibold shadow-lg"
        >
          <span>{item.title}</span>
          {item.description && <span className="ml-2 font-normal opacity-75">{item.description}</span>}
        </div>
      ))}
    </div>
  );
}
