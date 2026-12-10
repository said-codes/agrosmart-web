import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primario' | 'secundario' | 'peligro';

interface AppButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
}

export function AppButton({
  variant = 'primario',
  loading = false,
  size = 'md',
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: AppButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-[10px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer';

  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px]',
    md: 'px-4 py-2 text-sm min-h-[40px]',
  };

  const variants: Record<ButtonVariant, string> = {
    primario:
      'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]',
    secundario:
      'bg-[var(--color-surface)] text-[var(--color-ink)] border border-[var(--color-line)] hover:bg-[var(--color-bg)]',
    peligro:
      'bg-[var(--color-danger)] text-white hover:bg-[#a61f1f]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      {children}
    </button>
  );
}
