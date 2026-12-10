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
    <aside className="agro-card flex flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-6 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[var(--ink)] truncate">
            {titulo}
          </h2>
          {subtitulo && (
            <p className="mt-0.5 text-[14px] text-[var(--muted)]">
              {subtitulo}
            </p>
          )}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de detalle"
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 p-6 overflow-y-auto">{children}</div>

      {footer && (
        <div className="border-t border-[var(--line)] bg-[var(--bg)]/60 px-6 py-4">
          {footer}
        </div>
      )}
    </aside>
  );
}
