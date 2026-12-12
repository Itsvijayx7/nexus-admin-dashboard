import { Eye } from 'lucide-react';
import { DataTable } from '../common/DataTable';
import { Avatar } from '../common/Avatar';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function OrderTable({
  orders,
  loading,
  error,
  onRetry,
  sortBy,
  sortDirection,
  onSortChange,
  onViewOrder,
  pagination,
  onResetFilters,
}) {
  const columns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (order) => (
        <div>
          <p className="font-mono text-xs font-semibold text-text-primary">
            {order.id}
          </p>
          <p className="text-[11px] text-text-muted">
            {order.items.length} item{order.items.length > 1 ? 's' : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (order) => (
        <div className="flex items-center gap-2.5">
          <Avatar
            src={order.customerAvatar}
            name={order.customerName}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary max-w-[160px]">
              {order.customerName}
            </p>
            <p className="truncate text-[11px] text-text-muted max-w-[160px]">
              {order.customerEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'orderDate',
      label: 'Order Date',
      sortable: true,
      render: (order) => (
        <span className="whitespace-nowrap text-xs text-text-secondary tabular-nums">
          {formatDate(order.orderDate)}
        </span>
      ),
    },
    {
      key: 'totalAmount',
      label: 'Total',
      sortable: true,
      align: 'right',
      render: (order) => (
        <span className="font-semibold tabular-nums text-text-primary">
          {formatCurrency(order.totalAmount)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      sortable: true,
      render: (order) => (
        <div>
          <Badge variant={getStatusBadgeVariant(order.paymentStatus)}>
            {order.paymentStatus}
          </Badge>
          <p className="mt-0.5 text-[10px] text-text-muted">
            {order.paymentMethod}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Delivery Status',
      sortable: true,
      render: (order) => (
        <Badge variant={getStatusBadgeVariant(order.status)} dot>
          {order.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Details',
      align: 'right',
      render: (order) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewOrder(order);
          }}
          aria-label={`Inspect order ${order.id}`}
          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-bg-surface px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          Inspect
        </button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={orders}
      loading={loading}
      error={error}
      onRetry={onRetry}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
      onRowClick={onViewOrder}
      pagination={pagination}
      emptyTitle="No orders match your filters"
      emptyDescription="Adjust the search text, status filter, or date window to see matching orders."
      emptyActionLabel="Reset order filters"
      onEmptyAction={onResetFilters}
    />
  );
}
