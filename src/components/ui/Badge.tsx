import { STATUS_META } from '@/config/site';

type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-light-primary-container text-light-on-primary-container',
  warning: 'bg-golden-yellow/25 text-deep-navy border border-warm-amber/50',
  danger: 'bg-red-100 text-error border border-error/30',
  neutral: 'bg-soft-gray text-deep-navy',
  info: 'bg-deep-navy/10 text-deep-navy border border-deep-navy/20',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-label-sm whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] || { label: status, tone: 'neutral' as const };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
