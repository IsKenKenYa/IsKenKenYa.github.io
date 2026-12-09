import { useEffect, useId, useRef } from 'react';
import { ICON } from '../data/icons';
import type { Lang } from '../i18n/ui';

interface Props {
  lang: Lang;
}

const QR_ITEMS = [
  {
    id: 'site',
    src: '/qr/site.svg',
    url: 'iskenkenya.github.io',
    label: { zh: '个人主页与作品演示', en: 'Portfolio & Demos' },
  },
  {
    id: 'resume',
    src: '/qr/resume.svg',
    url: 'iskenkenya.github.io/resume/',
    label: { zh: '在线标准简历', en: 'Online Resume' },
  },
  {
    id: 'github',
    src: '/qr/github.svg',
    url: 'github.com/IsKenKenYa',
    label: { zh: 'GitHub 开源主页', en: 'GitHub Profile' },
  },
] as const;

export default function QrShareModal({ lang }: Props) {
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
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-sm text-fg transition hover:border-accent hover:text-accent print:hidden"
      >
        <span aria-hidden="true" className={`${ICON.qr} size-4`} />
        <span>{lang === 'zh' ? '扫码分享' : 'QR Codes'}</span>
      </button>

      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby={titleId}
        className="m-auto w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-bg p-6 text-fg shadow-2xl print:hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-fg">
              {lang === 'zh' ? '微信 / 手机扫码直达' : 'Scan to Open on Mobile'}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {lang === 'zh'
                ? '导出 PDF 简历时也会自动在页眉附带主页二维码'
                : 'Exported PDF resumes automatically include the portfolio QR code'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition hover:text-fg"
          >
            <span aria-hidden="true" className={`${ICON.x} size-4`} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {QR_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-center rounded-xl border border-line bg-surface/60 p-4 text-center"
            >
              <div className="rounded-xl bg-white p-2.5 shadow-xs">
                <img
                  src={item.src}
                  alt={item.label[lang]}
                  width={136}
                  height={136}
                  className="h-34 w-34"
                />
              </div>
              <p className="mt-3 text-xs font-semibold text-fg">{item.label[lang]}</p>
              <p className="mt-0.5 font-mono text-[10px] text-muted">{item.url}</p>
            </div>
          ))}
        </div>
      </dialog>
    </>
  );
}
