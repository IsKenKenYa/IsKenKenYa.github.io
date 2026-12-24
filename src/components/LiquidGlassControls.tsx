import type { ReactNode } from 'react';
import { useState } from 'react';

interface GlassButtonProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  active?: boolean;
  tone?: 'default' | 'accent' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
  title?: string;
}

/**
 * 弹簧物理液态玻璃按钮：
 * 按压时产生弹性缩放与光泽位移，释放后以弹性贝塞尔曲线回弹。
 */
export function LiquidGlassButton({
  children,
  onClick,
  href,
  target,
  rel,
  active = false,
  tone = 'default',
  size = 'md',
  className = '',
  ariaLabel,
  title,
}: GlassButtonProps) {
  const [spot, setSpot] = useState({ x: 50, y: 50, inside: false });

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    setSpot({ x, y, inside: true });
  };

  const toneCls =
    tone === 'accent'
      ? 'bg-accent/85 text-white border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_24px_-8px_rgba(2,132,199,0.55)]'
      : tone === 'danger'
        ? 'bg-rose-500/80 text-white border-rose-200/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-8px_rgba(244,63,94,0.55)]'
        : active
          ? 'bg-white/90 text-slate-900 border-white shadow-[inset_0_1px_0_rgba(255,255,255,1),0_6px_18px_-6px_rgba(0,0,0,0.3)]'
          : 'bg-white/14 text-white border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_22px_-10px_rgba(0,0,0,0.45)]';

  const sizeCls = size === 'sm' ? 'px-3 py-1.5 text-xs rounded-xl' : 'px-4 py-2 text-sm rounded-2xl';
  const baseCls = `relative inline-flex select-none items-center justify-center gap-1.5 overflow-hidden border font-medium backdrop-blur-md transition-[transform,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.03] active:scale-[0.94] ${toneCls} ${sizeCls} ${className}`;

  const sheen = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      style={{
        opacity: spot.inside ? 1 : 0,
        background: `radial-gradient(circle 68px at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.34), transparent 72%)`,
      }}
    />
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        title={title}
        onPointerMove={onMove}
        onPointerLeave={() => setSpot((s) => ({ ...s, inside: false }))}
        className={baseCls}
      >
        {sheen}
        <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      onPointerMove={onMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, inside: false }))}
      className={baseCls}
    >
      {sheen}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
}

interface GlassSliderProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

/**
 * 液态玻璃折射滑块：带胶囊发光轨道与弹性玻璃推钮。
 */
export function LiquidGlassSlider({ label, value, min = 0, max = 100, onChange }: GlassSliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / Math.max(max - min, 1)) * 100));

  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-white/75">
        <span>{label}</span>
        <span className="font-mono text-white/95">{Math.round(value)}%</span>
      </div>
      <div className="relative flex h-6 items-center">
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400/90 to-teal-300/90"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-5 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60 bg-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_rgba(0,0,0,0.4)] backdrop-blur-md transition-[transform] duration-150"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </label>
  );
}
