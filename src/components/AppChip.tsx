import type { ReactNode } from 'react';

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
    'bg-[#F1F4EF] text-[var(--color-ink)] border border-[var(--color-line)]',
  success:
    'bg-[var(--color-primary-soft)] text-[var(--color-primary-dark)] border border-[#CBE2CD]',
  warn: 'bg-[var(--color-warn-soft)] text-[#92400E] border border-[#FDE68A]',
  danger:
    'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[#F8C6C6]',
  cacao:
    'bg-[var(--color-cacao-soft)] text-[var(--color-cacao)] border border-[#DFCFC6]',
  info: 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
};

export function AppChip({
  tone = 'neutral',
  children,
  className = '',
}: AppChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
