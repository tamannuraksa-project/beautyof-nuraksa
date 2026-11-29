import * as React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-golden-yellow text-on-golden-yellow hover:bg-warm-amber active:bg-warm-amber shadow-sm border border-transparent',
  secondary:
    'bg-forest-green text-on-forest-green hover:bg-dark-forest active:bg-dark-forest shadow-sm border border-transparent',
  outline:
    'bg-transparent border border-forest-green text-forest-green hover:bg-forest-green hover:text-on-forest-green',
  danger:
    'bg-error text-on-error hover:bg-red-800 active:bg-red-900 border border-transparent',
  ghost:
    'bg-transparent text-deep-navy hover:bg-soft-gray active:bg-soft-gray border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-label-sm',
  md: 'min-h-[44px] px-gutter-lg py-2.5 text-label-lg',
  lg: 'min-h-[48px] px-gutter-xl py-3.5 text-label-lg',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      disabled,
      className = '',
      type = 'button',
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={[
          'inline-flex items-center justify-center gap-gutter-sm rounded-full font-label transition-colors duration-state-change ease-state-change',
          'disabled:opacity-55 disabled:pointer-events-none',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth ? 'w-full' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
