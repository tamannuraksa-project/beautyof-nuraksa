import { AlertTriangle, CheckCircle2, Inbox, Info } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
      <div className="w-12 h-12 rounded-full bg-soft-gray text-forest-green flex items-center justify-center">
        <Inbox className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-headline text-title-md text-deep-navy">{title}</h3>
      <p className="font-body text-body-sm text-text-gray max-w-md">{description}</p>
      {actionLabel && onAction && (
        <div className="pt-2">
          <Button variant="outline" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Terjadi Kendala',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-error/30 bg-red-50 p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h3 className="font-headline text-title-md text-error">{title}</h3>
          <p className="font-body text-body-sm text-deep-navy mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Coba Lagi
        </Button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-gutter-sm" aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 w-full rounded-xl bg-soft-gray animate-pulse border border-light-outline-variant/30"
        />
      ))}
    </div>
  );
}

export function AlertBanner({
  tone = 'info',
  message,
}: {
  tone?: 'info' | 'success' | 'warning' | 'error';
  message: string;
}) {
  const styles = {
    info: 'bg-light-primary-container text-light-on-primary-container border-nature-green/30',
    success: 'bg-light-primary-container text-light-on-primary-container border-forest-green/40',
    warning: 'bg-golden-yellow/20 text-deep-navy border-warm-amber/50',
    error: 'bg-red-50 text-error border-error/30',
  }[tone];

  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'error' || tone === 'warning' ? AlertTriangle : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border p-gutter-md flex items-start gap-3 ${styles}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <p className="font-body text-body-sm">{message}</p>
    </div>
  );
}
