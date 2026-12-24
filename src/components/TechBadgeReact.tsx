import { resolveTechIcon } from '../data/techIcons';
import rawTechRegistry from '../data/tech-svg-icons.generated.json';
import type { SvgEntry } from './SvgIcon';

const TECH_REGISTRY = rawTechRegistry as Record<string, SvgEntry>;

export function TechBadgeReact({
  label,
  size = 'sm',
  subtle = false,
}: {
  label: string;
  size?: 'xs' | 'sm';
  subtle?: boolean;
}) {
  const meta = resolveTechIcon(label);
  const entry = meta ? TECH_REGISTRY[meta.icon] : undefined;
  const px = size === 'xs' ? 12 : 14;
  const isBasic = subtle || /（了解）|\(basics\)/i.test(label);

  return (
    <span
      className={`tech-badge inline-flex items-center gap-1.5 rounded-md transition ${
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${
        isBasic
          ? 'border border-dashed border-line bg-surface/50 text-muted'
          : 'border border-line/70 bg-surface text-fg/90'
      }`}
    >
      {meta && entry && (
        <svg
          aria-hidden="true"
          viewBox={entry.viewBox}
          width={px}
          height={px}
          style={{ color: meta.color }}
          className={`tech-badge-icon inline-block shrink-0 align-[-0.125em] ${
            size === 'xs' ? 'size-3' : 'size-3.5'
          } ${meta.lightOnDark ? 'tech-badge-invert' : ''}`}
          dangerouslySetInnerHTML={{ __html: entry.body }}
        />
      )}
      <span>{label}</span>
    </span>
  );
}
