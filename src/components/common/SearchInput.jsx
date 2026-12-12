import { Search, X } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  'aria-label': ariaLabel = 'Search',
}) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search
        className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-9 w-full rounded-[var(--radius-md)] border border-border bg-bg-surface pl-9 pr-8 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 rounded p-0.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
