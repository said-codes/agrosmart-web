import type { ReactNode } from 'react';

interface KpiCardProps {
  titulo: string;
  valor: string | number;
  subtitulo?: string;
  variacion?: {
    texto: string;
    positiva?: boolean;
  };
  icono?: ReactNode;
  loading?: boolean;
}

export function KpiCard({
  titulo,
  valor,
  subtitulo,
  variacion,
  icono,
  loading = false,
}: KpiCardProps) {
  return (
    <div className="agro-card p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[12px] font-semibold uppercase tracking-[0.5px] text-[var(--muted)]">
          {titulo}
        </span>
        {icono && (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary-dark)] shrink-0">
            {icono}
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-3 space-y-2">
          <div className="h-8 w-24 rounded bg-[#EDF1EB] animate-pulse" />
          <div className="h-4 w-36 rounded bg-[#EDF1EB] animate-pulse" />
        </div>
      ) : (
        <div className="mt-2">
          <div className="text-[28px] font-bold leading-tight tracking-tight text-[var(--ink)] tabular-nums">
            {valor}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[14px] text-[var(--muted)]">
            {variacion && (
              <span
                className={`font-bold tabular-nums ${
                  variacion.positiva
                    ? 'text-[var(--primary)]'
                    : 'text-[var(--cacao)]'
                }`}
              >
                {variacion.texto}
              </span>
            )}
            {subtitulo && <span>{subtitulo}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
