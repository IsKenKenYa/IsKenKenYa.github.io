'use client'

// GlassTabs — a segmented control whose selection slides as a liquid glass lens.
//
//   const [view, setView] = useState('week')
//   <GlassTabs
//     aria-label="Range"
//     value={view}
//     onValueChange={setView}
//     options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
//   />
//
// Behaviour comes from UI SDK's segmented control: a radiogroup with one tab stop, arrow
// keys that move the selection, and a hidden radio per option so `name` submits with a
// form. Needs @ui-sdk/core and @ui-sdk/react. Colours come from the classes below:
// change `highlightClassName` to recolour the lens. COPY VERBATIM. MIT.

import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import type { ReactNode } from 'react'

import { GlassLayer } from './glass-layer'
import { GlassLens } from './glass-lens'
import { DEFAULT_SURFACE, useGlassSurface, type GlassSurface } from './glass-surface'

export type GlassTabOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode; 'aria-label'?: string }

export type GlassTabsProps<T extends string> = {
  options: readonly GlassTabOption<T>[]
  value: T | null
  onValueChange: (value: T) => void
  'aria-label': string
  /** Side by side (default) or stacked. */
  orientation?: 'horizontal' | 'vertical'
  /** Submits the selected value under this name with the form around it. */
  name?: string
  /** Which glass: the kit's own `liquid`, the milky `frosted`, or `hybrid`, frosted with a brighter rim whose light follows the pointer (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid` (`liquid` where you tint or tune the glass yourself). */
  surface?: GlassSurface
  /** Optional clear glass tint (0–1) to render a translucent liquid glass track directly. */
  tint?: number
  /** Optional blur (px) when `tint` is set on the track. */
  blur?: number
  /** Optional backdrop scope (`"wallpaper"` samples the shared fixed GPU wallpaper texture). */
  backdrop?: string
  size?: 'sm' | 'md' | 'lg'
  /** Classes of the selected (resting) pill; its background colour is the lens colour. */
  highlightClassName?: string
  className?: string
}

/** The lens takes the light of a press, not the track under it. */
const TRACK = { pointerLight: false }

/** Over text the track covers what is behind it as GlassCard does, and the labels are a shade stronger. (Not a track in a colour of yours.) */
const COVERED = '[[data-glass-over-text]&]:bg-neutral-100/90 [[data-glass-over-text]&]:backdrop-blur-[3px] dark:[[data-glass-over-text]&]:bg-neutral-900/90'
const LABEL_OVER_TEXT = '[[data-glass-over-text]_&]:not-hover:text-neutral-600 dark:[[data-glass-over-text]_&]:not-hover:text-neutral-300'

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
}

// Outer corners concentric with the pill items (`item half-height + p-1`).
const stacked = {
  sm: 'rounded-[18px]',
  md: 'rounded-[20px]',
  lg: 'rounded-[24px]',
}

export function GlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  orientation = 'horizontal',
  name,
  size = 'md',
  surface,
  tint,
  blur,
  backdrop,
  highlightClassName,
  className = '',
  ...aria
}: GlassTabsProps<T>) {
  // Frosted or hybrid, the track is glass too, and the lens over it bends it.
  const glass = useGlassSurface(surface, highlightClassName || tint !== undefined || /(^|\s)!?bg-/.test(className) ? 'liquid' : DEFAULT_SURFACE) // (A track or a highlight in a colour of yours is that of `liquid`.)
  const glassTrack = glass !== 'liquid' || tint !== undefined
  const highlight =
    highlightClassName ??
    (glassTrack
      ? 'bg-black/[0.08] dark:bg-white/[0.16] group-data-[glass-tone=dark]/tabs:bg-white/[0.16] group-data-[glass-tone=light]/tabs:bg-black/[0.08]'
      : 'bg-white shadow-xs dark:bg-neutral-700 [[data-glass-tone=dark]_&]:bg-white/22 [[data-glass-tone=dark]_&]:shadow-none')
  const vertical = orientation === 'vertical'
  const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[size] : 'rounded-full'
  return (
    <SegmentedControl<T>
      aria-label={aria['aria-label']}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
      orientation={orientation}
      name={name}
      data-glass-host=""
      className={`group/tabs relative isolate inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} ${glassTrack ? 'bg-white/75 backdrop-blur-md dark:bg-neutral-900/75' : `bg-black/[0.08] dark:bg-black/[0.28] [[data-glass-tone=dark]_&]:bg-black/30 ${/(^|\s)!?bg-/.test(className) ? '' : COVERED}`} p-1 ${className}`}
    >
      {/* The glass layer must be the host's first child. */}
      {glassTrack && (
        <GlassLayer
          surface={tint !== undefined ? 'liquid' : glass}
          tint={tint}
          blur={tint !== undefined ? (blur ?? 2.5) : undefined}
          backdrop={backdrop}
          look={tint === undefined && glass !== 'liquid' ? { amount: 0.18 } : undefined}
          swell={false}
          optics={TRACK}
        />
      )}
      <GlassLens value={value} orientation={orientation} surface={glass} />
      {options.map((o) => {
        const selected = o.value === value
        return (
          <SegmentedControlItem
            key={o.value}
            value={o.value}
            aria-label={o['aria-label']}
            className={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${sizes[size]} ${
              glassTrack
                ? 'text-neutral-900 dark:text-white group-data-[glass-tone=dark]/tabs:text-white group-data-[glass-tone=light]/tabs:text-neutral-900'
                : selected
                ? 'text-neutral-900 dark:text-white [[data-glass-tone=dark]_&]:text-white [[data-glass-traveling]_&]:text-neutral-700 dark:[[data-glass-traveling]_&]:text-white/85'
                : `text-neutral-700 hover:text-neutral-950 dark:text-white/85 dark:hover:text-white [[data-glass-tone=dark]_&]:text-white/85 [[data-glass-tone=dark]_&]:hover:text-white ${LABEL_OVER_TEXT}`
            }`}
          >
            {selected && (
              <span
                aria-hidden
                data-glass-highlight=""
                className={`absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${highlight}`}
              />
            )}
            {o.icon && <span className="relative z-20 flex">{o.icon}</span>}
            {o.label !== undefined && o.label !== null && o.label !== '' && <span className="relative z-20">{o.label}</span>}
          </SegmentedControlItem>
        )
      })}
    </SegmentedControl>
  )
}

export default GlassTabs
