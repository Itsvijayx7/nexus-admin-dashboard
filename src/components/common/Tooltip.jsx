import { useState } from 'react';
import { cn } from '../../utils/formatters';

export function Tooltip({ content, children, side = 'right', className = '' }) {
  const [visible, setVisible] = useState(false);

  if (!content) return children;

  const posClass =
    side === 'right'
      ? 'left-full ml-2.5 top-1/2 -translate-y-1/2'
      : side === 'bottom'
        ? 'top-full mt-2 left-1/2 -translate-x-1/2'
        : 'bottom-full mb-2 left-1/2 -translate-x-1/2';

  return (
    <div
      className={cn('relative inline-flex items-center', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible ? (
        <span
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-50 whitespace-nowrap rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-2.5 py-1 text-xs font-medium text-text-primary shadow-md',
            posClass
          )}
        >
          {content}
        </span>
      ) : null}
    </div>
  );
}
