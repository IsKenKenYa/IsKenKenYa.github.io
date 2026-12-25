import lucideData from '@iconify-json/lucide/icons.json';
import simpleIconsData from '@iconify-json/simple-icons/icons.json';

interface IconifySet {
  width?: number;
  height?: number;
  icons: Record<string, { body: string; width?: number; height?: number }>;
  aliases?: Record<string, { parent: string }>;
}

const SETS: Record<'lucide' | 'simple-icons', IconifySet> = {
  lucide: lucideData as unknown as IconifySet,
  'simple-icons': simpleIconsData as unknown as IconifySet,
};

export interface ResolvedSvgIcon {
  viewBox: string;
  body: string;
}

const cache = new Map<string, ResolvedSvgIcon | null>();

/**
 * 构建期直接从 @iconify-json 数据包解析单图标 SVG 路径，
 * 按页面内联渲染，彻底消除 90KB 全局 Iconify CSS mask 膨胀。
 */
export function resolveSvgIcon(spec: string): ResolvedSvgIcon | null {
  const hit = cache.get(spec);
  if (hit !== undefined) return hit;

  // 兼容旧类名格式 icon-[lucide--sparkles] 与简写 lucide:sparkles
  const bracket = /^icon-\[([a-z-]+)--([a-z0-9-]+)\]$/.exec(spec);
  const colon = /^([a-z-]+):([a-z0-9-]+)$/.exec(spec);
  const setName = (bracket?.[1] ?? colon?.[1]) as 'lucide' | 'simple-icons' | undefined;
  const rawName = bracket?.[2] ?? colon?.[2];
  if (!setName || !rawName || !(setName in SETS)) {
    cache.set(spec, null);
    return null;
  }

  const set = SETS[setName];
  const alias = set.aliases?.[rawName]?.parent;
  const entry = set.icons[rawName] ?? (alias ? set.icons[alias] : undefined);
  if (!entry) {
    cache.set(spec, null);
    return null;
  }

  const w = entry.width ?? set.width ?? 24;
  const h = entry.height ?? set.height ?? 24;
  const resolved: ResolvedSvgIcon = {
    viewBox: `0 0 ${w} ${h}`,
    body: entry.body,
  };
  cache.set(spec, resolved);
  return resolved;
}
