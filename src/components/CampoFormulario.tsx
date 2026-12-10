import type { ReactNode } from 'react';

interface CampoFormularioProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function CampoFormulario({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
}: CampoFormularioProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-semibold text-[var(--color-ink)]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[var(--color-danger)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[11px] text-[var(--color-muted)]">{hint}</p>
      )}
      {error && (
        <p className="text-[11px] font-medium text-[var(--color-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}

export const INPUT_BASE_CLASS =
  'w-full rounded-[10px] border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/70 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20';
