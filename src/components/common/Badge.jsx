import { cn } from '../../utils/formatters';

const VARIANT_CLASSES = {
  neutral: 'bg-bg-subtle text-text-secondary border-border',
  primary: 'bg-primary-soft text-primary border-primary/20',
  success: 'bg-success-soft text-success border-success/20',
  warning: 'bg-warning-soft text-warning border-warning/20',
  error: 'bg-error-soft text-error border-error/20',
  info: 'bg-info-soft text-info border-info/20',
};

const DOT_CLASSES = {
  neutral: 'bg-text-muted',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
};

export function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className = '',
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        className
      )}
    >
      {dot ? (
        <span
          className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASSES[variant] || DOT_CLASSES.neutral)}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}

export function getStatusBadgeVariant(status) {
  const s = String(status || '').toLowerCase();
  if (
    ['active', 'delivered', 'completed', 'successful', 'paid', 'in stock', 'resolved'].includes(s)
  ) {
    return 'success';
  }
  if (['processing', 'shipped', 'super admin', 'admin', 'vip'].includes(s)) {
    return 'primary';
  }
  if (['pending', 'low stock', 'manager', 'at-risk'].includes(s)) {
    return 'warning';
  }
  if (['suspended', 'cancelled', 'failed', 'out of stock', 'refunded'].includes(s)) {
    return 'error';
  }
  if (['new', 'editor', 'returning'].includes(s)) {
    return 'info';
  }
  return 'neutral';
}
