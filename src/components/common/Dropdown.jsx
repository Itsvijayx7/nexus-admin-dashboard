import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/formatters';

export function Dropdown({
  trigger,
  children,
  align = 'right',
  widthClass = 'w-56',
  className = '',
  open: controlledOpen,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? onOpenChange : setInternalOpen;
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, setOpen]);

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open ? (
        <div
          className={cn(
            'absolute z-40 mt-2 rounded-[var(--radius-lg)] border border-border bg-bg-elevated p-1.5 shadow-lg',
            align === 'left' ? 'left-0' : 'right-0',
            widthClass
          )}
        >
          {typeof children === 'function'
            ? children({ close: () => setOpen(false) })
            : children}
        </div>
      ) : null}
    </div>
  );
}
