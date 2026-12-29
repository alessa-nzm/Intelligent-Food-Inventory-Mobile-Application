import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastMessage } from '../../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 left-4 right-4 z-[80] flex flex-col items-center gap-2 pointer-events-none lg:bottom-6 lg:left-auto lg:right-6 lg:items-end"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === 'success'
            ? 'bg-forest text-white border-forest-dark'
            : toast.tone === 'error'
              ? 'bg-[#B43C2E] text-white border-[#912D21]'
              : 'bg-ink text-white border-ink';

        return (
          <div
            key={toast.id}
            className={`animate-toast-in pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg max-w-sm w-full lg:w-auto ${toneClasses}`}
          >
            {toast.tone === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            {toast.tone === 'error' && <AlertCircle className="h-4 w-4 shrink-0" />}
            {toast.tone === 'info' && <Info className="h-4 w-4 shrink-0" />}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
