import { Eye } from 'lucide-react';
import { DataTable } from '../common/DataTable';
import { Avatar } from '../common/Avatar';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export function TransactionTable({
  transactions,
  loading,
  error,
  onRetry,
  sortBy,
  sortDirection,
  onSortChange,
  onInspect,
  pagination,
  onResetFilters,
}) {
  const columns = [
    {
      key: 'id',
      label: 'Transaction ID',
      sortable: true,
      render: (tx) => (
        <div>
          <p className="font-mono text-xs font-semibold text-text-primary">
            {tx.id}
          </p>
          <p className="font-mono text-[10px] text-text-muted">{tx.orderId}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (tx) => (
        <div className="flex items-center gap-2.5">
          <Avatar src={tx.customerAvatar} name={tx.customerName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary max-w-[160px]">
              {tx.customerName}
            </p>
            <p className="truncate text-[11px] text-text-muted max-w-[160px]">
              {tx.customerEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'paymentMethod',
      label: 'Payment Method',
      sortable: true,
      render: (tx) => (
        <div>
          <p className="text-xs font-medium text-text-primary">
            {tx.paymentMethod}
          </p>
          {tx.cardLast4 ? (
            <p className="font-mono text-[10px] text-text-muted">
              •••• {tx.cardLast4}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      render: (tx) => (
        <div>
          <p className="font-semibold tabular-nums text-text-primary">
            {formatCurrency(tx.amount)}
          </p>
          <p className="text-[10px] tabular-nums text-text-muted">
            Fee: {formatCurrency(tx.fee)}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (tx) => (
        <span className="whitespace-nowrap text-xs text-text-secondary tabular-nums">
          {formatDateTime(tx.date)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (tx) => (
        <Badge variant={getStatusBadgeVariant(tx.status)} dot>
          {tx.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Receipt',
      align: 'right',
      render: (tx) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspect(tx);
          }}
          aria-label={`Inspect transaction ${tx.id}`}
          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-bg-surface px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          Details
        </button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={transactions}
      loading={loading}
      error={error}
      onRetry={onRetry}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
      onRowClick={onInspect}
      pagination={pagination}
      emptyTitle="No transactions found"
      emptyDescription="Adjust your search query, payment method, or status filter."
      emptyActionLabel="Reset filters"
      onEmptyAction={onResetFilters}
    />
  );
}
