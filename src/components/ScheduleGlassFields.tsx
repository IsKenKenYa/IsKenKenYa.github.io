import { Field, FieldLabel } from '@ui-sdk/react/field';
import type { Lang } from '../i18n/ui';
import { GlassDateReel } from './liquid-glass/glass-date-reel';
import { GlassInput, GlassInputError } from './liquid-glass/glass-input';

interface Props {
  lang: Lang;
  slot: string;
  onSlotChange: (next: string) => void;
  contactEmail: string;
  onEmailChange: (next: string) => void;
  note: string;
  onNoteChange: (next: string) => void;
}

/** 官方 GlassDateReel + GlassInput / GlassInputError 表单片段（仅在液态玻璃模式下打开预约弹窗时按需加载） */
export default function ScheduleGlassFields({
  lang,
  slot,
  onSlotChange,
  contactEmail,
  onEmailChange,
  note,
  onNoteChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col items-center gap-1.5">
        <p className="self-start px-1 text-xs font-medium opacity-75">
          {lang === 'zh' ? '拨动滚轮选择期望时段' : 'Spin Reels for Preferred Time'}
        </p>
        <GlassDateReel
          aria-label={lang === 'zh' ? '期望沟通时间' : 'Preferred Time'}
          mode="datetime"
          value={slot}
          minuteStep={15}
          hourCycle={24}
          locale={lang === 'zh' ? 'zh-CN' : 'en-US'}
          onValueChange={(next) => {
            if (next) onSlotChange(next);
          }}
        />
      </div>

      <Field name="hr-email" className="relative flex flex-col gap-1.5">
        <FieldLabel className="px-1 text-xs font-medium opacity-80">
          {lang === 'zh' ? '您的联系邮箱' : 'Your Email'}
        </FieldLabel>
        <GlassInput
          size="md"
          type="email"
          required
          autoComplete="email"
          value={contactEmail}
          onValueChange={onEmailChange}
          placeholder="hr@company.com"
          clearLabel={lang === 'zh' ? '清空邮箱' : 'Clear email'}
          className="w-full"
        />
        <GlassInputError match="valueMissing">
          {lang === 'zh' ? '请输入您的联系邮箱' : 'Enter your email address.'}
        </GlassInputError>
        <GlassInputError match="typeMismatch">
          {lang === 'zh' ? '请输入有效的邮箱格式' : 'Enter a valid email address.'}
        </GlassInputError>
      </Field>

      <Field name="hr-note" className="flex flex-col gap-1.5">
        <FieldLabel className="px-1 text-xs font-medium opacity-80">
          {lang === 'zh' ? '岗位或沟通主题（可选）' : 'Role or Topic (Optional)'}
        </FieldLabel>
        <GlassInput
          size="md"
          type="text"
          value={note}
          onValueChange={onNoteChange}
          placeholder={lang === 'zh' ? '如：全栈 / AI 应用一面' : 'e.g. Full-stack / AI Engineer'}
          clearLabel={lang === 'zh' ? '清空备注' : 'Clear note'}
          className="w-full"
        />
      </Field>
    </div>
  );
}
