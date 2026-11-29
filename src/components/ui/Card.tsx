import * as React from 'react';

export type CardVariant = 'white' | 'cream' | 'navy' | 'forest';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  white: 'bg-light-surface-container-low text-deep-navy border border-light-outline-variant/60 shadow-sm',
  cream: 'bg-cream text-on-cream border border-light-outline-variant/60 shadow-sm',
  navy: 'bg-deep-navy text-on-deep-navy border border-on-deep-navy/15 shadow-md',
  forest: 'bg-dark-forest text-on-dark-forest border border-on-dark-forest/15 shadow-md',
};

export function Card({ variant = 'white', className = '', children, ...props }: CardProps) {
  return (
    <div
      className={['rounded-xl', CARD_VARIANTS[variant], className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
