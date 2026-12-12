import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Download,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  MapPin,
  CreditCard,
  PackageCheck,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Select } from '../../components/common/Select';
import { Modal } from '../../components/common/Modal';
import { Avatar } from '../../components/common/Avatar';
import { Badge, getStatusBadgeVariant } from '../../components/common/Badge';
import { OrderTable } from '../../components/tables/OrderTable';
import { updateOrderStatusAsync, loadOrders } from '../../store/slices/ordersSlice';
import { addToast, logAdminActivity } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  cn,
} from '../../utils/formatters';
import { subDays } from 'date-fns';

const ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function OrderTrackingTimeline({ timeline = [] }) {
  return (
    <div className="space-y-3" aria-label="Order tracking timeline">
      {timeline.map((step, idx) => {
        const isLast = idx === timeline.length - 1;
        return (
          <div key={step.step} className="relative flex gap-3 pb-1">
            {!isLast ? (
              <span
                className={cn(
                  'absolute left-[11px] top-6 h-full w-px',
                  step.completed ? 'bg-primary/50' : 'bg-border'
                )}
              />
            ) : null}
            <div
              className={cn(
                'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
                step.cancelled
                  ? 'border-error bg-error-soft text-error'
                  : step.completed
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-bg-surface text-text-muted'
              )}
            >
              {step.cancelled ? (
                <XCircle className="h-3.5 w-3.5" />
              ) : step.completed ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </div>
            <div className="min-w-0 flex-1 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={cn(
                    'text-xs font-semibold',
                    step.completed || step.cancelled
                      ? 'text-text-primary'
                      : 'text-text-muted'
                  )}
                >
                  {step.step}
                </p>
                {step.completed ? (
                  <span className="text-[11px] text-text-muted tabular-nums">
                    {formatDateTime(step.timestamp)}
                  </span>
                ) : (
                  <span className="text-[11px] text-text-muted">Pending</span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-text-secondary">
                {step.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function OrdersPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items: orders, loading, error } = useSelector((state) => state.orders);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [dateWindow, setDateWindow] = useState('all');
  const [sortBy, setSortBy] = useState('orderDate');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const cutoff =
      dateWindow === '7d'
        ? subDays(now, 7)
        : dateWindow === '30d'
          ? subDays(now, 30)
          : dateWindow === '90d'
            ? subDays(now, 90)
            : null;

    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'All' && o.paymentStatus !== paymentFilter) return false;
      if (cutoff && new Date(o.orderDate) < cutoff) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.items.some((item) => item.productName.toLowerCase().includes(q))
      );
    });
  }, [orders, search, statusFilter, paymentFilter, dateWindow]);

  const sortedOrders = useMemo(() => {
    return [...filteredOrders].sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (sortBy === 'totalAmount') {
        valA = Number(valA);
        valB = Number(valB);
      } else if (sortBy === 'orderDate') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      } else {
        valA = String(valA || '').toLowerCase();
        valB = String(valB || '').toLowerCase();
      }
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredOrders, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = sortedOrders.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleSortChange = (colKey) => {
    if (sortBy === colKey) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(colKey);
      setSortDirection(colKey === 'orderDate' ? 'desc' : 'asc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPaymentFilter('All');
    setDateWindow('all');
    setCurrentPage(1);
    if (searchParams.has('search')) setSearchParams({});
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    const res = await dispatch(
      updateOrderStatusAsync({ orderId, status: nextStatus })
    );
    if (res.payload) {
      setActiveOrder(res.payload);
    }
    dispatch(
      logAdminActivity({
        action: `Updated order ${orderId} status to ${nextStatus}`,
        target: orderId,
        category: 'orders',
      })
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'Order status updated',
        message: `${orderId} is now marked as ${nextStatus}.`,
      })
    );
  };

  const handleExportCsv = () => {
    downloadCsv('nexus-orders.csv', sortedOrders, [
      { key: 'id', label: 'Order ID' },
      { key: 'customerName', label: 'Customer' },
      { key: 'customerEmail', label: 'Email' },
      {
        key: 'orderDate',
        label: 'Order Date',
        accessor: (r) => formatDate(r.orderDate),
      },
      { key: 'totalAmount', label: 'Total ($)' },
      { key: 'paymentMethod', label: 'Payment Method' },
      { key: 'paymentStatus', label: 'Payment Status' },
      { key: 'status', label: 'Delivery Status' },
    ]);
    dispatch(
      addToast({
        type: 'success',
        title: 'Orders exported',
        message: `Downloaded ${sortedOrders.length} orders as CSV.`,
      })
    );
  };

  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const inProgressCount = orders.filter((o) =>
    ['Pending', 'Processing', 'Shipped'].includes(o.status)
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        description="Track fulfillment pipelines, manage delivery statuses, and inspect customer line items."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
            <Truck className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Active Fulfillment</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {inProgressCount} orders
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-success-soft text-success">
            <PackageCheck className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Delivered</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {deliveredCount} orders
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-info-soft text-info">
            <CreditCard className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Gross Order Volume</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {formatCurrency(totalRevenue, { decimals: 0 })}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          placeholder="Search order ID, customer, or product..."
          aria-label="Search orders"
          className="w-full sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', ...ORDER_STATUSES]}
            className="w-36"
          />
          <Select
            aria-label="Filter by payment status"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', 'Paid', 'Pending', 'Refunded']}
            className="w-32"
          />
          <Select
            aria-label="Filter by date range"
            value={dateWindow}
            onChange={(e) => {
              setDateWindow(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: 'All dates' },
              { value: '7d', label: 'Last 7 days' },
              { value: '30d', label: 'Last 30 days' },
              { value: '90d', label: 'Last 90 days' },
            ]}
            className="w-36"
          />
        </div>
      </div>

      <OrderTable
        orders={paginatedOrders}
        loading={loading}
        error={error}
        onRetry={() => dispatch(loadOrders())}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        onViewOrder={setActiveOrder}
        onResetFilters={resetFilters}
        pagination={{
          currentPage: safePage,
          totalPages,
          totalItems: sortedOrders.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {/* Order Detail Modal */}
      <Modal
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        size="lg"
        title={activeOrder ? `Order ${activeOrder.id}` : ''}
        description={
          activeOrder
            ? `Placed on ${formatDateTime(activeOrder.orderDate)}`
            : ''
        }
      >
        {activeOrder ? (
          <div className="space-y-6">
            {/* Status Controls + Badges */}
            <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-bg-subtle/50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={getStatusBadgeVariant(activeOrder.status)} dot>
                  {activeOrder.status}
                </Badge>
                <Badge
                  variant={getStatusBadgeVariant(activeOrder.paymentStatus)}
                >
                  Payment: {activeOrder.paymentStatus}
                </Badge>
                {activeOrder.trackingNumber ? (
                  <span className="font-mono text-[11px] text-text-muted">
                    Tracking: {activeOrder.trackingNumber}
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-text-secondary">
                  Update status:
                </span>
                <Select
                  aria-label="Update order status"
                  value={activeOrder.status}
                  onChange={(e) =>
                    handleStatusChange(activeOrder.id, e.target.value)
                  }
                  options={ORDER_STATUSES}
                  className="w-36"
                />
              </div>
            </div>

            {/* Customer & Shipping Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[var(--radius-md)] border border-border p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Customer
                </p>
                <div className="mt-2.5 flex items-center gap-3">
                  <Avatar
                    src={activeOrder.customerAvatar}
                    name={activeOrder.customerName}
                    size="md"
                  />
                  <div>
                    <p className="text-xs font-semibold text-text-primary">
                      {activeOrder.customerName}
                    </p>
                    <p className="text-[11px] text-text-secondary">
                      {activeOrder.customerEmail}
                    </p>
                    <p className="font-mono text-[10px] text-text-muted">
                      {activeOrder.customerId}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[var(--radius-md)] border border-border p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Delivery &amp; Payment
                </p>
                <div className="mt-2.5 space-y-1.5 text-xs">
                  <p className="flex items-start gap-1.5 text-text-secondary">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted" />
                    <span>{activeOrder.shippingAddress}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-text-secondary">
                    <CreditCard className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                    <span>Paid via {activeOrder.paymentMethod}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-border">
              <div className="border-b border-border bg-bg-subtle/50 px-4 py-2 text-xs font-semibold text-text-primary">
                Order Items ({activeOrder.items.length})
              </div>
              <div className="divide-y divide-border">
                {activeOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="h-10 w-10 shrink-0 rounded border border-border object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-text-primary">
                          {item.productName}
                        </p>
                        <p className="text-[11px] text-text-muted tabular-nums">
                          {formatCurrency(item.unitPrice)} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums text-text-primary">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-1 border-t border-border bg-bg-subtle/30 px-4 py-3 text-xs">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatCurrency(activeOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Estimated Tax (8%)</span>
                  <span className="tabular-nums">
                    {formatCurrency(activeOrder.tax)}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {activeOrder.shipping === 0
                      ? 'Free'
                      : formatCurrency(activeOrder.shipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-text-primary">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatCurrency(activeOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Tracking Timeline */}
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Order Tracking Timeline
              </h3>
              <OrderTrackingTimeline timeline={activeOrder.timeline} />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
