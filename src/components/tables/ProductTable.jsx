import { Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTable } from '../common/DataTable';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

export function ProductTable({
  products,
  loading,
  error,
  onRetry,
  sortBy,
  sortDirection,
  onSortChange,
  onView,
  onEdit,
  onDelete,
  pagination,
  onResetFilters,
}) {
  const columns = [
    {
      key: 'name',
      label: 'Product',
      sortable: true,
      render: (prod) => (
        <div className="flex items-center gap-3">
          <img
            src={prod.image}
            alt={prod.name}
            className="h-10 w-10 shrink-0 rounded-[var(--radius-md)] border border-border object-cover bg-bg-subtle"
          />
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary max-w-[220px]">
              {prod.name}
            </p>
            <p className="truncate font-mono text-[11px] text-text-muted">
              {prod.id} · {prod.sku}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (prod) => (
        <div>
          <p className="text-xs font-medium text-text-primary">{prod.category}</p>
          <p className="text-[11px] text-text-muted">{prod.brand}</p>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      align: 'right',
      render: (prod) => (
        <span className="font-semibold tabular-nums text-text-primary">
          {formatCurrency(prod.price)}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      sortable: true,
      align: 'right',
      render: (prod) => (
        <span className="tabular-nums text-xs text-text-secondary">
          {formatNumber(prod.stock)} units
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (prod) => (
        <Badge variant={getStatusBadgeVariant(prod.status)} dot>
          {prod.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (prod) => (
        <span className="whitespace-nowrap text-xs text-text-secondary tabular-nums">
          {formatDate(prod.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (prod) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onView(prod)}
            aria-label={`View ${prod.name}`}
            className="rounded-[var(--radius-sm)] p-1.5 text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(prod)}
            aria-label={`Edit ${prod.name}`}
            className="rounded-[var(--radius-sm)] p-1.5 text-text-secondary transition-colors hover:bg-bg-subtle hover:text-primary cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(prod)}
            aria-label={`Delete ${prod.name}`}
            className="rounded-[var(--radius-sm)] p-1.5 text-text-secondary transition-colors hover:bg-error-soft hover:text-error cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      loading={loading}
      error={error}
      onRetry={onRetry}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
      onRowClick={onView}
      pagination={pagination}
      emptyTitle="No products found"
      emptyDescription="Try clearing the search query or selecting a different category or stock filter."
      emptyActionLabel="Reset catalog filters"
      onEmptyAction={onResetFilters}
    />
  );
}
