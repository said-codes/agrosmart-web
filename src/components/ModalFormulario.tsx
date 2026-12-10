import { X } from 'lucide-react';
import { useEffect, type FormEvent, type ReactNode } from 'react';
import { AppButton } from './AppButton';

interface ModalFormularioProps {
  abierto: boolean;
  titulo: string;
  subtitulo?: string;
  onCerrar: () => void;
  onSubmit: (e: FormEvent) => void;
  submitLabel?: string;
  loading?: boolean;
  error?: string | null;
  children: ReactNode;
}

export function ModalFormulario({
  abierto,
  titulo,
  subtitulo,
  onCerrar,
  onSubmit,
  submitLabel = 'Guardar',
  loading = false,
  error = null,
  children,
}: ModalFormularioProps) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F15]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-line)] px-6 py-4">
          <div>
            <h2
              id="modal-titulo"
              className="text-lg font-semibold text-[var(--color-ink)]"
            >
              {titulo}
            </h2>
            {subtitulo && (
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                {subtitulo}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="max-h-[70vh] overflow-y-auto space-y-4 px-6 py-5">
            {error && (
              <div className="rounded-xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-danger)]">
                {error}
              </div>
            )}
            {children}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--color-line)] bg-[#F9FBF8] px-6 py-4">
            <AppButton
              variant="secundario"
              onClick={onCerrar}
              disabled={loading}
            >
              Cancelar
            </AppButton>
            <AppButton type="submit" variant="primario" loading={loading}>
              {submitLabel}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  );
}
