import { useEffect, useState } from 'react';
import { GlassCheckbox, GlassSwitch } from './GlassSecondaryUI';
import { GlassCard, GlassTabs } from './GlassUI';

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
    printQrLabel: string;
  };
}

export default function ViewControls({ labels }: Props) {
  const [lens, setLens] = useState<LensId>('all');
  const [density, setDensity] = useState<DensityId>('full');
  const [printQr, setPrintQr] = useState(true);

  useEffect(() => {
    const syncFromDom = () => {
      const nextLens = (document.documentElement.dataset.lens as LensId) || 'all';
      const nextDensity = (document.documentElement.dataset.density as DensityId) || 'full';
      const nextQr = document.documentElement.dataset.printQr !== 'off';
      setLens(nextLens);
      setDensity(nextDensity);
      setPrintQr(nextQr);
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

  const toggleBrief = (isBrief: boolean) => {
    const next: DensityId = isBrief ? 'brief' : 'full';
    document.documentElement.dataset.density = next;
    setDensity(next);
    window.dispatchEvent(new Event('resume-view-change'));
  };

  const togglePrintQr = (checked: boolean) => {
    document.documentElement.dataset.printQr = checked ? 'on' : 'off';
    setPrintQr(checked);
  };

  return (
    <div data-glass-skip="" className="z-10 mb-8 sm:sticky sm:top-[4.75rem] print:hidden">
      <GlassCard
        surface="frosted"
        adaptive={false}
        className="flex flex-col gap-3 rounded-3xl p-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="pl-1 text-xs font-medium opacity-70">{labels.lensLabel}</span>
          <GlassTabs
            aria-label={labels.lensLabel}
            size="md"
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

        <div className="flex flex-wrap items-center gap-5 px-1">
          <GlassSwitch
            size="sm"
            checked={density === 'brief'}
            onChange={toggleBrief}
            label={labels.brief}
          />
          <GlassCheckbox
            size="sm"
            checked={printQr}
            onChange={togglePrintQr}
            label={labels.printQrLabel}
          />
        </div>
      </GlassCard>
    </div>
  );
}
