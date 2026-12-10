import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ChipTone =
  | 'neutral'
  | 'success'
  | 'warn'
  | 'danger'
  | 'cacao'
  | 'info';

interface AppChipProps {
  tone?: ChipTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<ChipTone, string> = {
  neutral:
    'bg-[var(--bg)] text-[var(--muted)] border border-[var(--line)] font-semibold',
  success:
    'bg-[var(--primary-soft)] text-[var(--primary)] font-bold',
  warn: 'bg-[var(--warn-soft)] text-[var(--warn)] font-bold',
  danger: 'bg-[var(--danger-soft)] text-[var(--danger)] font-bold',
  cacao: 'bg-[var(--cacao-soft)] text-[var(--cacao)] font-bold',
  info: 'bg-[#EFF6FF] text-[#1D4ED8] font-bold',
};

export function AppChip({
  tone = 'neutral',
  children,
  className = '',
}: AppChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[50px] px-3 py-1 text-xs whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

export function FilterChip({
  active = false,
  children,
  className = '',
  type = 'button',
  ...rest
}: FilterChipProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-2 rounded-[50px] px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        active
          ? 'bg-[var(--primary)] text-white border border-[var(--primary)]'
          : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--line)] hover:text-[var(--ink)] hover:border-[var(--primary)]/50'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
