import { lazy, Suspense, useId, useState, type FormEvent } from 'react';
import type { Lang } from '../i18n/ui';
import { useIsLiquidGlassTheme } from '../lib/liquid-glass-theme';
import { notify } from '../lib/notify';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from './GlassSecondaryUI';
import { GlassButton } from './GlassUI';

const GlassScheduleFields = lazy(() => import('./ScheduleGlassFields'));

interface Props {
  lang: Lang;
  email: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function defaultSlotIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(14, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * 预约面试 / 沟通弹窗（按需懒加载）：
 * - 液态玻璃主题下使用官方 GlassDateReel 滚轮选时段 + GlassInput / GlassInputError 校验邮箱；
 * - 非 WebGL2 / 无硬件加速环境下自动使用原生 datetime-local 与 email 输入，零额外包开销。
 */
export default function ScheduleInterviewDialog({ lang, email, open, onOpenChange }: Props) {
  const isGlass = useIsLiquidGlassTheme();
  const [slot, setSlot] = useState<string>(() => defaultSlotIso());
  const [contactEmail, setContactEmail] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const emailId = useId();
  const slotId = useId();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = contactEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg(
        lang === 'zh' ? '请填写有效的联系邮箱，方便回复确认。' : 'Please enter a valid email address.',
      );
      return;
    }
    setErrorMsg('');
    const formatted = slot.replace('T', ' ');
    const summary =
      lang === 'zh'
        ? `【面试 / 沟通预约】时间：${formatted}｜联系邮箱：${trimmed}${note.trim() ? `｜备注：${note.trim()}` : ''}`
        : `[Interview Request] Time: ${formatted} | Contact: ${trimmed}${note.trim() ? ` | Note: ${note.trim()}` : ''}`;

    try {
      await navigator.clipboard?.writeText(summary);
      notify.success(
        lang === 'zh' ? '预约信息已复制，正在唤起邮件客户端' : 'Invite copied — opening email client',
        { description: formatted },
      );
    } catch {
      notify.info(lang === 'zh' ? '正在打开预约邮件草稿' : 'Opening email draft');
    }

    const subject = encodeURIComponent(
      lang === 'zh' ? `面试 / 技术沟通预约（${formatted}）` : `Interview / Tech Chat (${formatted})`,
    );
    const body = encodeURIComponent(`${summary}\n`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    onOpenChange(false);
  };

  return (
    <GlassDialog open={open} onOpenChange={onOpenChange}>
      <GlassDialogContent className="w-[min(34rem,calc(100vw-2rem))]">
        <GlassDialogTitle>
          {lang === 'zh' ? '预约沟通 / 面试时段' : 'Schedule a Chat or Interview'}
        </GlassDialogTitle>
        <GlassDialogDescription>
          {lang === 'zh'
            ? '拨动时间滚轮选择合适时段并留下邮箱，将自动生成并复制预约摘要。'
            : 'Spin the date wheels to pick a slot and enter your email to prepare an invite.'}
        </GlassDialogDescription>

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-1 flex min-h-0 flex-col gap-3 overflow-x-hidden overflow-y-auto px-0.5">
          {isGlass ? (
            <Suspense fallback={<div className="h-52" />}>
              <GlassScheduleFields
                lang={lang}
                slot={slot}
                onSlotChange={setSlot}
                contactEmail={contactEmail}
                onEmailChange={(v) => {
                  setContactEmail(v);
                  if (errorMsg) setErrorMsg('');
                }}
                note={note}
                onNoteChange={setNote}
              />
            </Suspense>
          ) : (
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={slotId} className="text-xs font-medium opacity-75">
                  {lang === 'zh' ? '期望沟通时间' : 'Preferred Time'}
                </label>
                <input
                  id={slotId}
                  type="datetime-local"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="h-11 rounded-2xl border border-current/15 bg-current/5 px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={emailId} className="text-xs font-medium opacity-75">
                  {lang === 'zh' ? '您的联系邮箱' : 'Your Email'}
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="hr@company.com"
                  className="h-11 rounded-2xl border border-current/15 bg-current/5 px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF]"
                />
                {errorMsg && <p className="text-xs font-medium text-red-500">{errorMsg}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium opacity-75">
                  {lang === 'zh' ? '岗位或沟通主题（可选）' : 'Role or Topic (Optional)'}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={lang === 'zh' ? '如：全栈 / AI 应用一面' : 'e.g. Full-stack / AI Engineer'}
                  className="h-11 rounded-2xl border border-current/15 bg-current/5 px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF]"
                />
              </div>
            </div>
          )}

          <GlassDialogFooter>
            <GlassDialogClose>{lang === 'zh' ? '取消' : 'Cancel'}</GlassDialogClose>
            <GlassButton
              type="submit"
              size="md"
              material="tinted"
              className="bg-sky-600 text-white"
            >
              {lang === 'zh' ? '生成预约邮件' : 'Prepare Invite'}
            </GlassButton>
          </GlassDialogFooter>
        </form>
      </GlassDialogContent>
    </GlassDialog>
  );
}
