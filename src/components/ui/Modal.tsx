/** Dialog on the native <dialog> element: focus trapping and Esc come from the browser. */
import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { t } from '../../i18n';

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // a click that lands on the dialog itself is a click on the backdrop
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] rounded-card bg-panel text-ink backdrop:bg-black/70 open:animate-rise"
    >
      <div className="space-y-5 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-heading font-bold tracking-tight">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label={t('Close')} className="grid size-11 place-items-center rounded-control text-dim hover:text-ink">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
