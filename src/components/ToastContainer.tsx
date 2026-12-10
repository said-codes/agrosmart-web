import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../stores/ToastContext';

export function ToastContainer() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex max-w-md flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const isError = t.variant === 'error';
        const isSuccess = t.variant === 'success';
        const borderClass = isError
          ? 'border-[#F8C6C6] bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
          : isSuccess
            ? 'border-[#CBE2CD] bg-[var(--color-primary-soft)] text-[var(--color-primary-dark)]'
            : 'border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)]';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${borderClass}`}
          >
            {isError ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-snug">{t.title}</p>
              {t.detail && (
                <p className="mt-0.5 text-[11px] opacity-85">{t.detail}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Cerrar notificación"
              className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
