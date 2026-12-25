import type { Lang } from '../i18n/ui';
import { SvgIcon } from './SvgIcon';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from './liquid-glass/glass-dialog';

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
  return (
    <GlassDialog>
      <GlassDialogTrigger asChild>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-sm text-fg transition hover:border-accent hover:text-accent print:hidden"
        >
          <SvgIcon name="qr" size={16} />
          <span>{lang === 'zh' ? '扫码分享' : 'QR Codes'}</span>
        </button>
      </GlassDialogTrigger>

      <GlassDialogContent
        tint={0.52}
        blur={11}
        className="w-[min(40rem,calc(100vw-2rem))] print:hidden"
      >
        <GlassDialogTitle>
          {lang === 'zh' ? '微信 / 手机扫码直达' : 'Scan to Open on Mobile'}
        </GlassDialogTitle>
        <GlassDialogDescription>
          {lang === 'zh'
            ? '导出 PDF 简历时也会自动在页眉附带主页二维码'
            : 'Exported PDF resumes automatically include the portfolio QR code'}
        </GlassDialogDescription>

        <div className="mt-2 grid gap-3.5 sm:grid-cols-3">
          {QR_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-center rounded-2xl border border-current/12 bg-current/6 p-4 text-center"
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
              <p className="mt-3 text-xs font-semibold">{item.label[lang]}</p>
              <p className="mt-0.5 font-mono text-[10px] opacity-70">{item.url}</p>
            </div>
          ))}
        </div>

        <GlassDialogFooter>
          <GlassDialogClose variant="solid">
            {lang === 'zh' ? '关闭' : 'Close'}
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
