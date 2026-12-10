import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface PanelDetalleProps {
  titulo: string;
  subtitulo?: string;
  onClose?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function PanelDetalle({
  titulo,
  subtitulo,
  onClose,
  children,
  footer,
}: PanelDetalleProps) {
  return (
    <aside className="flex flex-col rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--color-line)] px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[var(--color-ink)] truncate">
            {titulo}
          </h3>
          {subtitulo && (
            <p className="mt-0.5 text-xs text-[var(--color-muted)]">
              {subtitulo}
            </p>
          )}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de detalle"
            className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 p-5 overflow-y-auto">{children}</div>

      {footer && (
        <div className="border-t border-[var(--color-line)] bg-[#F9FBF8] px-5 py-4">
          {footer}
        </div>
      )}
    </aside>
  );
}
