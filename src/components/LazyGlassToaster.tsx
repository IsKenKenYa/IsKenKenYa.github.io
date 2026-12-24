import { useEffect, useState, type ComponentType } from 'react';
import { TOAST_EVENT_NAME, type ToastPayload } from '../lib/notify';

type GlassToastModule = typeof import('./liquid-glass/glass-toast');

interface Props {
  title: string;
}

/**
 * 零首屏开销的液态玻璃通知宿主：
 * 页面首次加载时仅挂载此微小监听器，直到真正触发通知才动态拉取 glass-toast.tsx（约 80KB）。
 */
export default function LazyGlassToaster({ title }: Props) {
  const [ToasterComp, setToasterComp] = useState<ComponentType<{ side?: 'top' | 'bottom'; align?: 'start' | 'center' | 'end'; title?: string; gather?: boolean }> | null>(null);

  useEffect(() => {
    let modPromise: Promise<GlassToastModule> | null = null;
    let mounted = true;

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
      if (!modPromise) {
        modPromise = import('./liquid-glass/glass-toast').then((mod) => {
          if (mounted) {
            setToasterComp(() => mod.GlassToaster);
          }
          return mod;
        });
      }
      modPromise.then((mod) => {
        // 等 GlassToaster 完成挂载再派发第一条通知，确保队列立即可见
        requestAnimationFrame(() => dispatchToKit(mod, payload));
      });
    };

    window.addEventListener(TOAST_EVENT_NAME, onToast);
    return () => {
      mounted = false;
      window.removeEventListener(TOAST_EVENT_NAME, onToast);
    };
  }, []);

  if (!ToasterComp) return null;
  return <ToasterComp side="top" align="center" title={title} gather={false} />;
}
