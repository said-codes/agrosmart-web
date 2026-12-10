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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10261A]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="w-full max-w-lg rounded-[16px] border border-[var(--line)] bg-[var(--surface)] shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-6 py-4">
          <div>
            <h2
              id="modal-titulo"
              className="text-lg font-bold text-[var(--ink)]"
            >
              {titulo}
            </h2>
            {subtitulo && (
              <p className="mt-0.5 text-[14px] text-[var(--muted)]">
                {subtitulo}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="max-h-[70vh] overflow-y-auto space-y-4 px-6 py-5">
            {error && (
              <div className="rounded-xl border border-[#F8C6C6] bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--danger)]">
                {error}
              </div>
            )}
            {children}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--line)] bg-[var(--bg)]/60 px-6 py-4">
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
