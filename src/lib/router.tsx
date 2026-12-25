import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import type { Lang } from '../i18n/ui';

export type ActiveWorld = 'overview' | 'resume' | 'play' | 'tv' | 'project' | 'notFound';

export interface ParsedRoute {
  pathname: string;
  lang: Lang;
  world: ActiveWorld;
  slug?: string;
  altUrl: string;
  homeUrl: string;
  resumeUrl: string;
  playUrl: string;
  tvUrl: string;
  projectPrefix: string;
}

export function normalizePath(raw: string): string {
  const [pathOnly] = raw.split(/[?#]/);
  let p = pathOnly || '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (p !== '/' && !p.endsWith('/') && !p.includes('.')) p = `${p}/`;
  return p;
}

export function parseRoute(rawPath: string): ParsedRoute {
  const pathname = normalizePath(rawPath);
  const isEn = pathname === '/en/' || pathname.startsWith('/en/');
  const lang: Lang = isEn ? 'en' : 'zh';
  const stripped = isEn ? pathname.replace(/^\/en/, '') || '/' : pathname;

  const homeUrl = isEn ? '/en/' : '/';
  const resumeUrl = isEn ? '/en/resume/' : '/resume/';
  const playUrl = isEn ? '/en/play/' : '/play/';
  const tvUrl = isEn ? '/en/tv/' : '/tv/';
  const projectPrefix = isEn ? '/en/projects/' : '/projects/';
  const altPrefix = isEn ? '' : '/en';

  if (stripped === '/' || stripped === '/index.html') {
    return {
      pathname,
      lang,
      world: 'overview',
      altUrl: `${altPrefix}/`,
      homeUrl,
      resumeUrl,
      playUrl,
      tvUrl,
      projectPrefix,
    };
  }
  if (stripped === '/resume/') {
    return {
      pathname,
      lang,
      world: 'resume',
      altUrl: `${altPrefix}/resume/`,
      homeUrl,
      resumeUrl,
      playUrl,
      tvUrl,
      projectPrefix,
    };
  }
  if (stripped === '/play/') {
    return {
      pathname,
      lang,
      world: 'play',
      altUrl: `${altPrefix}/play/`,
      homeUrl,
      resumeUrl,
      playUrl,
      tvUrl,
      projectPrefix,
    };
  }
  if (stripped === '/tv/') {
    return {
      pathname,
      lang,
      world: 'tv',
      altUrl: `${altPrefix}/tv/`,
      homeUrl,
      resumeUrl,
      playUrl,
      tvUrl,
      projectPrefix,
    };
  }
  const proj = /^\/projects\/([^/]+)\/$/.exec(stripped);
  if (proj) {
    const slug = decodeURIComponent(proj[1]);
    return {
      pathname,
      lang,
      world: 'project',
      slug,
      altUrl: `${altPrefix}/projects/${slug}/`,
      homeUrl,
      resumeUrl,
      playUrl,
      tvUrl,
      projectPrefix,
    };
  }

  return {
    pathname,
    lang,
    world: 'notFound',
    altUrl: isEn ? '/' : '/en/',
    homeUrl,
    resumeUrl,
    playUrl,
    tvUrl,
    projectPrefix,
  };
}

interface RouterContextValue {
  route: ParsedRoute;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

interface LocationState {
  pathname: string;
  hash: string;
  navType: 'init' | 'push' | 'pop';
  seq: number;
}

export function RouterProvider({
  children,
  initialPath,
}: {
  children: ReactNode;
  initialPath?: string;
}) {
  const [loc, setLoc] = useState<LocationState>(() => ({
    pathname: normalizePath(
      initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    ),
    hash: '',
    navType: 'init',
    seq: 0,
  }));

  useEffect(() => {
    if (window.location.hash) {
      setLoc((prev) => ({
        ...prev,
        hash: window.location.hash,
      }));
    }
    const onPop = () =>
      setLoc((prev) => ({
        pathname: window.location.pathname,
        hash: window.location.hash,
        navType: 'pop',
        seq: prev.seq + 1,
      }));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    if (!to) return;
    if (/^(https?:|mailto:|tel:)/i.test(to) || to === '/llms.txt' || to === '/resume.json') {
      window.location.href = to;
      return;
    }

    const url = new URL(to, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    const hash = url.hash;
    const samePath = normalizePath(window.location.pathname) === nextPath;

    if (!samePath) {
      if (opts?.replace) window.history.replaceState(null, '', `${nextPath}${hash}`);
      else window.history.pushState(null, '', `${nextPath}${hash}`);
    } else if (hash !== window.location.hash) {
      window.history.replaceState(null, '', `${nextPath}${hash}`);
    }

    setLoc((prev) => ({
      pathname: nextPath,
      hash,
      navType: 'push',
      seq: prev.seq + 1,
    }));
  }, []);

  // 统一处理普通跳转置顶、历史后退保留滚动位置，以及跨懒加载路由与首屏带 #hash 锚点滚动
  useEffect(() => {
    const { hash, navType } = loc;
    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      const behavior: ScrollBehavior = navType === 'init' ? 'auto' : 'smooth';
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (!el) return false;
        el.scrollIntoView({ behavior });
        return true;
      };
      if (tryScroll()) return;
      const root = document.getElementById('root') ?? document.body;
      const mo = new MutationObserver(() => {
        if (tryScroll()) {
          mo.disconnect();
          window.clearTimeout(timer);
        }
      });
      mo.observe(root, { childList: true, subtree: true });
      const timer = window.setTimeout(() => mo.disconnect(), 2500);
      return () => {
        mo.disconnect();
        window.clearTimeout(timer);
      };
    }

    // 仅普通站内跳转回顶；浏览器前进/后退（popstate）保留历史滚动位置
    if (navType === 'push') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
    return undefined;
  }, [loc]);

  const route = useMemo(() => parseRoute(loc.pathname), [loc.pathname]);

  useEffect(() => {
    document.documentElement.lang = route.lang === 'zh' ? 'zh-CN' : 'en';
  }, [route.lang]);

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

export function Link({
  href,
  onClick,
  target,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRouter();
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      target === '_blank' ||
      !href
    ) {
      return;
    }
    if (/^(https?:|mailto:|tel:)/i.test(href) || href === '/llms.txt' || href === '/resume.json') {
      return;
    }
    e.preventDefault();
    navigate(href);
  };
  return <a href={href} target={target} onClick={handleClick} {...rest} />;
}
