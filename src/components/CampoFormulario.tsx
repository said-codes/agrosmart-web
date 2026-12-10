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
        className="block text-xs font-semibold text-[var(--ink)]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[var(--danger)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-[var(--muted)]">{hint}</p>
      )}
      {error && (
        <p className="text-xs font-semibold text-[var(--danger)]">{error}</p>
      )}
    </div>
  );
}

export const INPUT_BASE_CLASS =
  'w-full min-h-[44px] rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20';
