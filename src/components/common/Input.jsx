import { forwardRef, useId } from 'react';
import { cn } from '../../utils/formatters';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon: LeftIcon,
    rightElement,
    className = '',
    containerClassName = '',
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-text-secondary"
        >
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {LeftIcon ? (
          <LeftIcon
            className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
            aria-hidden="true"
          />
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'h-9 w-full rounded-[var(--radius-md)] border bg-bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-60',
            LeftIcon ? 'pl-9' : '',
            rightElement ? 'pr-9' : '',
            error
              ? 'border-error focus:border-error focus:ring-error/25'
              : 'border-border focus:border-primary',
            className
          )}
          {...props}
        />
        {rightElement ? (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-error">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-text-muted">{helperText}</p>
      ) : null}
    </div>
  );
});
