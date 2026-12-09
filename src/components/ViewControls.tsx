import { useEffect, useState } from 'react';
import { ICON } from '../data/icons';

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

const LENS_OPTIONS: LensId[] = ['all', 'ai', 'fullstack', 'native'];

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

  const updateLens = (next: LensId) => {
    document.documentElement.dataset.lens = next;
    setLens(next);
    window.dispatchEvent(new Event('resume-view-change'));
  };

  const updateDensity = (next: DensityId) => {
    document.documentElement.dataset.density = next;
    setDensity(next);
    window.dispatchEvent(new Event('resume-view-change'));
  };

  return (
    <div className="z-10 mb-8 sm:sticky sm:top-[4.5rem] flex flex-col gap-3 rounded-xl border border-line bg-card/90 p-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <span aria-hidden="true" className={`${ICON.filter} size-3.5`} />
          {labels.lensLabel}
        </span>
        <div role="group" aria-label={labels.lensLabel} className="flex flex-wrap gap-1">
          {LENS_OPTIONS.map((id) => {
            const active = lens === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => updateLens(id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-accent text-white dark:text-bg'
                    : 'bg-surface text-muted hover:text-fg'
                }`}
              >
                {labels[id]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <span aria-hidden="true" className={`${ICON.zap} size-3.5`} />
          {labels.densityLabel}
        </span>
        <div
          role="group"
          aria-label={labels.densityLabel}
          className="flex items-center rounded-lg border border-line bg-surface p-0.5 text-xs"
        >
          <button
            type="button"
            aria-pressed={density === 'full'}
            onClick={() => updateDensity('full')}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              density === 'full' ? 'bg-card text-fg shadow-xs' : 'text-muted hover:text-fg'
            }`}
          >
            {labels.full}
          </button>
          <button
            type="button"
            aria-pressed={density === 'brief'}
            onClick={() => updateDensity('brief')}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              density === 'brief' ? 'bg-card text-fg shadow-xs' : 'text-muted hover:text-fg'
            }`}
          >
            {labels.brief}
          </button>
        </div>
      </div>
    </div>
  );
}
