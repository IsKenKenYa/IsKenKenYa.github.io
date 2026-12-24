import type { CSSProperties } from 'react';
import { ICON, type IconName } from '../data/icons';
import rawRegistry from '../data/ui-svg-icons.generated.json';

export interface SvgEntry {
  viewBox: string;
  body: string;
}

const REGISTRY = rawRegistry as Record<string, SvgEntry>;

export function SvgIcon({
  name,
  size = 16,
  className = '',
  style,
}: {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const entry = REGISTRY[ICON[name]];
  if (!entry) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox={entry.viewBox}
      width={size}
      height={size}
      style={style}
      className={`inline-block shrink-0 align-[-0.125em] ${className}`}
      dangerouslySetInnerHTML={{ __html: entry.body }}
    />
  );
}
