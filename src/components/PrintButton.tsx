import { ICON } from '../data/icons';

export default function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-primary inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:opacity-90 dark:text-bg print:hidden"
    >
      <span aria-hidden="true" className={`${ICON.printer} size-4`} />
      <span>{label}</span>
    </button>
  );
}
