import { useEffect, useState } from 'react';
import { GlassCard } from './liquid-glass/glass-card';
import { GlassTabs } from './liquid-glass/glass-tabs';

export type LensId = 'all' | 'ai' | 'fullstack' | 'native';
export type DensityId = 'full' | 'brief';

interface Props {
  labels: {
    lensLabel: string;
    all: string;
    ai: string;
    fullstack: string;
    native: string;
    densityLabel: string;
    full: string;
    brief: string;
  };
}

export default function ViewControls({ labels }: Props) {
  const [lens, setLens] = useState<LensId>('all');
  const [density, setDensity] = useState<DensityId>('full');

  useEffect(() => {
    const syncFromDom = () => {
      const nextLens = (document.documentElement.dataset.lens as LensId) || 'all';
      const nextDensity = (document.documentElement.dataset.density as DensityId) || 'full';
      setLens(nextLens);
      setDensity(nextDensity);
    };

    syncFromDom();
    window.addEventListener('resume-view-change', syncFromDom);
    return () => window.removeEventListener('resume-view-change', syncFromDom);
  }, []);

  const updateLens = (next: string) => {
    const id = next as LensId;
    document.documentElement.dataset.lens = id;
    setLens(id);
    window.dispatchEvent(new Event('resume-view-change'));
  };

  const updateDensity = (next: string) => {
    const id = next as DensityId;
    document.documentElement.dataset.density = id;
    setDensity(id);
    window.dispatchEvent(new Event('resume-view-change'));
  };

  return (
    <div data-glass-skip="" className="z-10 mb-8 sm:sticky sm:top-[4.75rem] print:hidden">
      <GlassCard
        adaptive={false}
        surface="frosted"
        className="flex flex-col gap-3 rounded-3xl p-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="pl-1 text-xs font-medium opacity-70">{labels.lensLabel}</span>
          <GlassTabs
            aria-label={labels.lensLabel}
            size="sm"
            value={lens}
            onValueChange={updateLens}
            options={[
              { value: 'all', label: labels.all },
              { value: 'ai', label: labels.ai },
              { value: 'fullstack', label: labels.fullstack },
              { value: 'native', label: labels.native },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="pl-1 text-xs font-medium opacity-70">{labels.densityLabel}</span>
          <GlassTabs
            aria-label={labels.densityLabel}
            size="sm"
            value={density}
            onValueChange={updateDensity}
            options={[
              { value: 'full', label: labels.full },
              { value: 'brief', label: labels.brief },
            ]}
          />
        </div>
      </GlassCard>
    </div>
  );
}
