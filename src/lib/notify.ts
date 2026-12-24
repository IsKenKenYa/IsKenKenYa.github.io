export interface ToastPayload {
  kind?: 'default' | 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

const EVENT_NAME = 'site-glass-toast';

/**
 * 轻量全局通知派发器：不直接静态引入 80KB 的 glass-toast，
 * 仅在首次真正触发提示时由 LazyGlassToaster 按需动态加载并展示。
 */
export function notify(title: string, options?: { description?: string }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastPayload>(EVENT_NAME, {
      detail: { kind: 'default', title, description: options?.description },
    }),
  );
}

notify.success = (title: string, options?: { description?: string }) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastPayload>(EVENT_NAME, {
      detail: { kind: 'success', title, description: options?.description },
    }),
  );
};

notify.info = (title: string, options?: { description?: string }) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastPayload>(EVENT_NAME, {
      detail: { kind: 'info', title, description: options?.description },
    }),
  );
};

export const TOAST_EVENT_NAME = EVENT_NAME;
