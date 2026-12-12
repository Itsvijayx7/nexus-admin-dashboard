import { cn } from '../../utils/formatters';

export function SkeletonBlock({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'skeleton-shimmer rounded-[var(--radius-md)] bg-bg-subtle',
        className
      )}
    />
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading table data">
      <div className="flex items-center justify-between gap-4">
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="h-8 w-32" />
      </div>
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="grid grid-cols-5 gap-4 py-2">
            {Array.from({ length: cols }).map((__, colIdx) => (
              <SkeletonBlock key={colIdx} className="h-5 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-48" />
          <SkeletonBlock className="h-4 w-72" />
        </div>
        <SkeletonBlock className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <SkeletonBlock key={idx} className="h-28 w-full" />
        ))}
      </div>
      <SkeletonBlock className="h-80 w-full" />
    </div>
  );
}
