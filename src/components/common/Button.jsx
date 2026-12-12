import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/formatters';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary-hover shadow-xs border border-transparent',
  secondary:
    'bg-bg-subtle text-text-primary hover:bg-border/70 border border-border',
  outline:
    'bg-bg-surface text-text-primary hover:bg-bg-subtle border border-border',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-subtle border border-transparent',
  danger:
    'bg-error text-white hover:opacity-90 shadow-xs border border-transparent',
};

const SIZE_CLASSES = {
  xs: 'h-7 px-2.5 text-xs rounded-[var(--radius-sm)] gap-1.5',
  sm: 'h-8 px-3 text-xs font-medium rounded-[var(--radius-md)] gap-1.5',
  md: 'h-9 px-3.5 text-sm font-medium rounded-[var(--radius-md)] gap-2',
  lg: 'h-10 px-4.5 text-sm font-medium rounded-[var(--radius-md)] gap-2',
  icon: 'h-9 w-9 p-0 rounded-[var(--radius-md)] justify-center',
  'icon-sm': 'h-8 w-8 p-0 rounded-[var(--radius-md)] justify-center',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : null}
      {children}
      {!loading && RightIcon ? (
        <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : null}
    </button>
  );
});
