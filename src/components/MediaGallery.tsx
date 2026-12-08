import { useEffect, useState } from 'react';

export interface ScreenshotItem {
  src: string;
  alt: string;
}

interface Props {
  video?: string;
  poster?: string;
  screenshots?: ScreenshotItem[];
  videoLabel: string;
  galleryLabel: string;
}

export default function MediaGallery({
  video,
  poster,
  screenshots,
  videoLabel,
  galleryLabel,
}: Props) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null || !screenshots?.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? 0 : (i + 1) % screenshots.length));
      if (e.key === 'ArrowLeft')
        setActiveIdx((i) => (i === null ? 0 : (i - 1 + screenshots.length) % screenshots.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, screenshots]);

  if (!video && (!screenshots || screenshots.length === 0)) return null;

  return (
    <div className="space-y-6">
      {video && (
        <section className="overflow-hidden rounded-xl border border-line bg-card p-5 sm:p-6 print:hidden">
          <h2 className="mb-3.5 text-sm font-semibold text-accent">{videoLabel}</h2>
          <div className="overflow-hidden rounded-xl border border-line bg-black">
            <video
              src={video}
              poster={poster}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full object-contain"
            />
          </div>
        </section>
      )}

      {screenshots && screenshots.length > 0 && (
        <section className="rounded-xl border border-line bg-card p-5 sm:p-6">
          <h2 className="mb-3.5 text-sm font-semibold text-accent">{galleryLabel}</h2>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {screenshots.map((shot, idx) => (
              <button
                key={shot.src}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="group overflow-hidden rounded-xl border border-line bg-surface text-left transition hover:border-accent"
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {activeIdx !== null && screenshots && screenshots[activeIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs print:hidden"
          onClick={() => setActiveIdx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={screenshots[activeIdx].alt}
            className="relative max-h-[90vh] max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={screenshots[activeIdx].src}
              alt={screenshots[activeIdx].alt}
              className="max-h-[85vh] w-auto rounded-xl border border-white/15 object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              className="absolute right-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 font-mono text-xs text-white transition hover:bg-black"
            >
              ESC
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
