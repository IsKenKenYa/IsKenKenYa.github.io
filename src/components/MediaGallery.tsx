import { useEffect, useRef, useState } from 'react';
import { GlassButton } from './GlassUI';
import { SvgIcon } from './SvgIcon';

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
  const [activeIdx, setActiveIdx] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const onClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!screenshots?.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (!dialogRef.current?.open) return;
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i + 1) % screenshots.length);
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i - 1 + screenshots.length) % screenshots.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screenshots]);

  if (!video && (!screenshots || screenshots.length === 0)) return null;

  const openLightbox = (idx: number) => {
    setActiveIdx(idx);
    dialogRef.current?.showModal();
  };

  const activeShot = screenshots?.[activeIdx];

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
                onClick={() => openLightbox(idx)}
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

      {screenshots && screenshots.length > 0 && (
        <dialog
          ref={dialogRef}
          {...({ closedby: 'any' } as Record<string, string>)}
          aria-label={activeShot?.alt ?? galleryLabel}
          className="m-auto max-h-[92vh] max-w-[min(64rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-bg p-2 shadow-2xl print:hidden"
        >
          {activeShot && (
            <div className="relative">
              <img
                src={activeShot.src}
                alt={activeShot.alt}
                className="max-h-[85vh] w-auto rounded-xl object-contain"
              />
              <div className="absolute right-3 top-3">
                <GlassButton
                  size="sm"
                  material="tinted"
                  onClick={() => dialogRef.current?.close()}
                  aria-label="Close"
                  className="!px-2.5 bg-black/75 text-white"
                >
                  <SvgIcon name="x" size={16} />
                </GlassButton>
              </div>
            </div>
          )}
        </dialog>
      )}
    </div>
  );
}
