import { ArrowUpDown, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { EmptyState } from './EmptyState';
import { TableSkeleton } from './LoadingSkeleton';
import { Pagination } from './Pagination';
import { Button } from './Button';
import { cn } from '../../utils/formatters';

export function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  loading = false,
  error = null,
  onRetry,
  sortBy,
  sortDirection = 'asc',
  onSortChange,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  pagination,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try clearing your search query or adjusting the active filters.',
  emptyActionLabel,
  onEmptyAction,
  className = '',
}) {
  const compactTables = useSelector(
    (state) => state.ui.settings.appearance.compactTables
  );

  const selectedSet = new Set(selectedIds);
  const allVisibleSelected =
    selectable &&
    data.length > 0 &&
    data.every((row) => selectedSet.has(row[rowKey]));

  const toggleAllVisible = () => {
    if (!onSelectionChange) return;
    if (allVisibleSelected) {
      const visibleSet = new Set(data.map((r) => r[rowKey]));
      onSelectionChange(selectedIds.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...data.map((r) => r[rowKey])]);
      onSelectionChange(Array.from(merged));
    }
  };

  const toggleRow = (id) => {
    if (!onSelectionChange) return;
    if (selectedSet.has(id)) {
      onSelectionChange(selectedIds.filter((item) => item !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  if (loading) {
    return (
      <div className={cn('surface-card overflow-hidden', className)}>
        <TableSkeleton rows={6} cols={Math.min(columns.length, 6)} />
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={cn(
          'surface-card flex flex-col items-center justify-center p-10 text-center',
          className
        )}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-error-soft text-error">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-text-primary">
          Unable to load records
        </h3>
        <p className="mt-1 max-w-sm text-xs text-text-secondary">{error}</p>
        {onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
            Try again
          </Button>
        ) : null}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
        className={className}
      />
    );
  }

  const cellPad = compactTables ? 'px-3.5 py-2' : 'px-4 py-3';

  return (
    <div className={cn('surface-card overflow-hidden', className)}>
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-bg-subtle/60 text-xs font-medium text-text-secondary">
              {selectable ? (
                <th className={cn('w-10', cellPad)}>
                  <input
                    type="checkbox"
                    aria-label="Select all visible rows"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                    className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
                  />
                </th>
              ) : null}
              {columns.map((col) => {
                const isSortable = Boolean(col.sortable && onSortChange);
                const isActive = sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      'whitespace-nowrap font-medium',
                      cellPad,
                      col.align === 'right' ? 'text-right' : '',
                      col.headerClassName
                    )}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(col.key)}
                        className={cn(
                          'inline-flex items-center gap-1.5 font-medium transition-colors hover:text-text-primary cursor-pointer',
                          isActive ? 'text-text-primary' : 'text-text-secondary'
                        )}
                      >
                        <span>{col.label}</span>
                        {isActive ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-primary" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-50" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row) => {
              const id = row[rowKey];
              const isSelected = selectedSet.has(id);
              return (
                <tr
                  key={id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition-colors hover:bg-bg-hover/80',
                    isSelected ? 'bg-primary-soft/40' : '',
                    onRowClick ? 'cursor-pointer' : ''
                  )}
                >
                  {selectable ? (
                    <td
                      className={cn('w-10', cellPad)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select row ${id}`}
                        checked={isSelected}
                        onChange={() => toggleRow(id)}
                        className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
                      />
                    </td>
                  ) : null}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        cellPad,
                        col.align === 'right' ? 'text-right' : '',
                        col.cellClassName
                      )}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pagination ? <Pagination {...pagination} /> : null}
    </div>
  );
}
