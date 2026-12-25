import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/global.css';
import App, { type PreloadedRouteComponents } from './App';
import { parseRoute } from './lib/router';

async function loadInitialRouteComponent(): Promise<PreloadedRouteComponents> {
  const { world } = parseRoute(window.location.pathname);
  if (world === 'overview') {
    const mod = await import('./components/LandingWorks');
    return { LandingWorks: mod.default };
  }
  if (world === 'resume') {
    const mod = await import('./components/ResumeView');
    return { ResumeView: mod.default };
  }
  if (world === 'project') {
    const mod = await import('./components/ProjectDetailView');
    return { ProjectDetailView: mod.default };
  }
  if (world === 'play') {
    const mod = await import('./components/ResumeGameWorld');
    return { ResumeGameWorld: mod.default };
  }
  if (world === 'tv') {
    const mod = await import('./components/TvWorld');
    return { TvWorld: mod.default };
  }
  return {};
}

const rootEl = document.getElementById('root')!;

async function boot() {
  if (rootEl.firstElementChild) {
    // 生产预渲染页面：先并行等待当前路由的懒加载分块（已在 HTML <head> 中 modulepreload），
    // 再执行 hydrateRoot；若旧缓存页面遇到部署后分块拉取失败，仍回退挂载外层应用壳保证导航与主题交互可用。
    let preloaded: PreloadedRouteComponents | null = null;
    try {
      preloaded = await loadInitialRouteComponent();
    } catch {
      preloaded = null;
    }
    if (preloaded) {
      hydrateRoot(
        rootEl,
        <StrictMode>
          <App preloaded={preloaded} />
        </StrictMode>,
      );
      return;
    }
  }
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener(
    'load',
    () => {
      void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    },
    { once: true },
  );
}
