import { useEffect, useId, useRef } from 'react';
import type { Lang } from '../i18n/ui';

export interface ArchiveWork {
  slug: string;
  title: string;
  tagline: string;
  status: string;
  href: string;
  logo?: string;
}

interface Props {
  lang: Lang;
  works: ArchiveWork[];
}

export default function OtherWorksModal({ lang, works }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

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

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="resume-card group flex h-full w-full flex-col items-center justify-center rounded-2xl border border-dashed border-line p-6 text-center transition hover:border-accent"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-accent transition group-hover:bg-accent-soft">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
          </svg>
        </span>
        <span className="mt-4 text-base font-semibold text-fg transition group-hover:text-accent">
          {lang === 'zh' ? '其他与实验作品' : 'More & Experiments'}
        </span>
        <span className="mt-1 text-xs text-muted">
          {lang === 'zh'
            ? `查看其余 ${works.length} 个早期与探索项目`
            : `Browse ${works.length} archived & experimental works`}
        </span>
      </button>

      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby={titleId}
        className="m-auto w-[min(42rem,calc(100vw-2rem))] rounded-2xl border border-line bg-bg p-6 text-fg shadow-2xl print:hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-fg">
              {lang === 'zh' ? '其他与实验作品' : 'More & Experimental Works'}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {lang === 'zh'
                ? '包含早期交付、发行版维护与技术探索项目'
                : 'Early deliveries, maintained distributions and experiments'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-xs text-muted transition hover:text-fg"
          >
            ESC
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {works.map((work) => (
            <a
              key={work.slug}
              href={work.href}
              className="group flex flex-col justify-between rounded-xl border border-line bg-card p-4 transition hover:border-accent"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-fg transition group-hover:text-accent">
                    {work.title}
                  </span>
                  <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10px] text-muted">
                    {work.status}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">{work.tagline}</p>
              </div>
              <span className="mt-3 text-xs font-medium text-accent">
                {lang === 'zh' ? '查看详情 →' : 'View details →'}
              </span>
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
