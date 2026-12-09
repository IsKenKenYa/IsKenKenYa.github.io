import { useState } from 'react';
import { ICON } from '../data/icons';

interface Props {
  email: string;
  label: string;
  copiedLabel: string;
}

export default function CopyEmailButton({ email, label, copiedLabel }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={label}
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-sm text-fg transition hover:border-accent hover:text-accent print:hidden"
    >
      <span aria-hidden="true" className={`${copied ? ICON.check : ICON.copy} size-4`} />
      <span>{copied ? copiedLabel : email}</span>
    </button>
  );
}
