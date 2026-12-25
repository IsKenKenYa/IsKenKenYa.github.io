import { useEffect, useMemo, useRef } from 'react';
import type { CommandItem } from './CommandPalette';
import { GlassSearch, type GlassSearchLayer } from './liquid-glass/glass-search';

interface Props {
  items: CommandItem[];
  placeholder: string;
  emptyText: string;
  triggerLabel: string;
  onSelect: (item: CommandItem) => void;
  onClose: () => void;
}

const ICON = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function PagesIcon() {
  return (
    <svg {...ICON}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function WorksIcon() {
  return (
    <svg {...ICON}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

function ExpIcon() {
  return (
    <svg {...ICON}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function ActionIcon() {
  return (
    <svg {...ICON}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

/**
 * 官方 bilalgursen/liquid-glass GlassSearch 唤起层（按需懒加载）：
 * - 按页面 / 作品 / 经历 / 快捷操作四个层级组织，空框停顿后自动冒出液态水滴分组；
 * - 输入即刻合并水滴、自动补全并向下生长为液态玻璃结果列表，不自造过滤与防抖。
 */
export default function GlassSearchPalette({
  items,
  placeholder,
  emptyText,
  triggerLabel,
  onSelect,
  onClose,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const queryRef = useRef('');

  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  const layers: GlassSearchLayer[] = useMemo(() => {
    const isZh = /[\u4e00-\u9fff]/.test(triggerLabel);
    const toSearchItem = (item: CommandItem) => ({
      value: item.id,
      label: item.title,
      description: item.subtitle,
      keywords: item.keywords ? item.keywords.split(/\s+/).filter(Boolean) : undefined,
    });

    const pages = items.filter((i) => i.id.startsWith('page-')).map(toSearchItem);
    const projects = items.filter((i) => i.id.startsWith('proj-')).map(toSearchItem);
    const experience = items.filter((i) => i.id.startsWith('exp-')).map(toSearchItem);
    const actions = items
      .filter(
        (i) =>
          !i.id.startsWith('page-') &&
          !i.id.startsWith('proj-') &&
          !i.id.startsWith('exp-'),
      )
      .map(toSearchItem);

    return [
      { value: 'pages', label: isZh ? '页面' : 'Pages', icon: <PagesIcon />, items: pages },
      { value: 'projects', label: isZh ? '作品' : 'Works', icon: <WorksIcon />, items: projects },
      { value: 'experience', label: isZh ? '经历' : 'Career', icon: <ExpIcon />, items: experience },
      { value: 'actions', label: isZh ? '操作' : 'Actions', icon: <ActionIcon />, items: actions },
    ];
  }, [items, triggerLabel]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      wrapRef.current?.querySelector<HTMLInputElement>('input')?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !queryRef.current) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="presentation"
      data-glass-skip=""
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-[13vh] backdrop-blur-[2px] print:hidden"
    >
      <div ref={wrapRef} className="w-full max-w-xl">
        <GlassSearch
          arrive
          label={triggerLabel}
          placeholder={placeholder}
          empty={emptyText}
          layers={layers}
          layersAfter={900}
          limit={12}
          className="w-full"
          onQueryChange={(q) => {
            queryRef.current = q;
          }}
          onAction={(picked) => {
            const found = itemMap.get(picked.value);
            if (found) onSelect(found);
          }}
        />
      </div>
    </div>
  );
}
