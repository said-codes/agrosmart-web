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
    'inline-flex items-center justify-center gap-2 font-semibold rounded-[14px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer';

  const sizes = {
    sm: 'px-3.5 py-2 text-xs min-h-[38px]',
    md: 'px-5 py-2.5 text-sm min-h-[48px]',
  };

  const variants: Record<ButtonVariant, string> = {
    primario:
      'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]',
    secundario:
      'bg-transparent text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--bg)]',
    peligro: 'bg-[var(--danger)] text-white hover:bg-[#a61f1f]',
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
          className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      {children}
    </button>
  );
}
