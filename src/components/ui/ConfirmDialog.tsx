import { AlertTriangle, X } from 'lucide-react';
import { ConfirmDialogState } from '../../types';

interface ConfirmDialogProps {
  dialog: ConfirmDialogState | null;
  onClose: () => void;
}

export function ConfirmDialog({ dialog, onClose }: ConfirmDialogProps) {
  if (!dialog) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 backdrop-blur-[2px] p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-soft sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                dialog.destructive ? 'bg-status-expired-bg text-status-expired' : 'bg-sage-light text-forest'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="confirm-dialog-title" className="text-lg font-semibold text-ink">
                {dialog.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{dialog.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-subtle hover:bg-warm-white hover:text-ink transition-colors cursor-pointer"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-2xl border border-border-soft bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-warm-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              dialog.onConfirm();
              onClose();
            }}
            className={`min-h-[44px] rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap ${
              dialog.destructive
                ? 'bg-status-expired hover:bg-[#993125]'
                : 'bg-forest hover:bg-forest-dark'
            }`}
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
