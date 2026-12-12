import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Download,
  CheckCircle2,
  Clock,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Select } from '../../components/common/Select';
import { Drawer } from '../../components/common/Drawer';
import { Badge, getStatusBadgeVariant } from '../../components/common/Badge';
import { TransactionTable } from '../../components/tables/TransactionTable';
import { PAYMENT_METHODS } from '../../data/mockTransactions';
import {
  loadTransactions,
  updateTransactionStatusAsync,
} from '../../store/slices/transactionsSlice';
import { addToast, logAdminActivity } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const TX_STATUSES = ['Successful', 'Pending', 'Failed', 'Refunded'];

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items: transactions, loading, error } = useSelector(
    (state) => state.transactions
  );

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeTx, setActiveTx] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (methodFilter !== 'All' && t.paymentMethod !== methodFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.orderId.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.paymentMethod.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q)
      );
    });
  }, [transactions, search, statusFilter, methodFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (sortBy === 'amount') {
        valA = Number(valA);
        valB = Number(valB);
      } else if (sortBy === 'date') {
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
  }, [filtered, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSortChange = (colKey) => {
    if (sortBy === colKey) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(colKey);
      setSortDirection(colKey === 'date' ? 'desc' : 'asc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setMethodFilter('All');
    setCurrentPage(1);
    if (searchParams.has('search')) setSearchParams({});
  };

  const handleExportCsv = () => {
    downloadCsv('nexus-transactions.csv', sorted, [
      { key: 'id', label: 'Transaction ID' },
      { key: 'orderId', label: 'Order ID' },
      { key: 'customerName', label: 'Customer' },
      { key: 'paymentMethod', label: 'Payment Method' },
      { key: 'amount', label: 'Amount ($)' },
      { key: 'fee', label: 'Processing Fee ($)' },
      {
        key: 'date',
        label: 'Date',
        accessor: (r) => formatDateTime(r.date),
      },
      { key: 'status', label: 'Payment Status' },
    ]);
    dispatch(
      addToast({
        type: 'success',
        title: 'Transactions exported',
        message: `Downloaded ${sorted.length} ledger rows as CSV.`,
      })
    );
  };

  const handleStatusUpdate = async (txId, status) => {
    const res = await dispatch(updateTransactionStatusAsync({ id: txId, status }));
    if (res.payload) setActiveTx(res.payload);
    dispatch(
      logAdminActivity({
        action: `Marked transaction ${txId} as ${status}`,
        target: txId,
        category: 'finance',
      })
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'Transaction updated',
        message: `${txId} status changed to ${status}.`,
      })
    );
  };

  const settledTotal = transactions
    .filter((t) => t.status === 'Successful')
    .reduce((s, t) => s + t.amount, 0);
  const pendingCount = transactions.filter((t) => t.status === 'Pending').length;
  const failedCount = transactions.filter((t) => t.status === 'Failed').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions & Billing"
        description="Inspect gateway settlements, payment methods, processing fees, and refunds."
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
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-success-soft text-success">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Settled Volume</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {formatCurrency(settledTotal, { decimals: 0 })}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-warning-soft text-warning">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Pending Settlements</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {pendingCount}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-error-soft text-error">
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Failed Charges</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {failedCount}
            </p>
          </div>
        </div>
      </div>

      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          placeholder="Search transaction ID, order, customer..."
          aria-label="Search transactions"
          className="w-full sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by payment status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', ...TX_STATUSES]}
            className="w-36"
          />
          <Select
            aria-label="Filter by payment method"
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={['All', ...PAYMENT_METHODS]}
            className="w-40"
          />
        </div>
      </div>

      <TransactionTable
        transactions={paginated}
        loading={loading}
        error={error}
        onRetry={() => dispatch(loadTransactions())}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        onInspect={setActiveTx}
        onResetFilters={resetFilters}
        pagination={{
          currentPage: safePage,
          totalPages,
          totalItems: sorted.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      <Drawer
        open={Boolean(activeTx)}
        onClose={() => setActiveTx(null)}
        title={activeTx ? `Transaction ${activeTx.id}` : ''}
        subtitle={activeTx ? `Gateway ref ${activeTx.reference}` : ''}
        footer={
          activeTx && activeTx.status === 'Successful' ? (
            <Button
              variant="outline"
              size="sm"
              leftIcon={RotateCcw}
              className="w-full"
              onClick={() => handleStatusUpdate(activeTx.id, 'Refunded')}
            >
              Issue Full Refund (Demo)
            </Button>
          ) : activeTx && activeTx.status !== 'Successful' ? (
            <Button
              variant="primary"
              size="sm"
              leftIcon={CheckCircle2}
              className="w-full"
              onClick={() => handleStatusUpdate(activeTx.id, 'Successful')}
            >
              Mark as Settled (Demo)
            </Button>
          ) : null
        }
      >
        {activeTx ? (
          <div className="space-y-5">
            <div className="rounded-[var(--radius-lg)] border border-border bg-bg-subtle/40 p-4 text-center">
              <p className="text-xs text-text-secondary">Gross Amount</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-text-primary">
                {formatCurrency(activeTx.amount)}
              </p>
              <div className="mt-2 flex justify-center">
                <Badge variant={getStatusBadgeVariant(activeTx.status)} dot>
                  {activeTx.status}
                </Badge>
              </div>
            </div>

            <div className="space-y-2.5 rounded-[var(--radius-md)] border border-border p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted">Customer</span>
                <span className="font-medium text-text-primary">
                  {activeTx.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Order ID</span>
                <span className="font-mono font-medium text-text-primary">
                  {activeTx.orderId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Payment Method</span>
                <span className="font-medium text-text-primary">
                  {activeTx.paymentMethod}
                  {activeTx.cardLast4 ? ` (•••• ${activeTx.cardLast4})` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Gateway Fee</span>
                <span className="tabular-nums text-text-secondary">
                  -{formatCurrency(activeTx.fee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="font-medium text-text-primary">Net Settlement</span>
                <span className="font-semibold tabular-nums text-text-primary">
                  {formatCurrency(activeTx.amount - activeTx.fee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Timestamp</span>
                <span className="text-text-secondary">
                  {formatDateTime(activeTx.date)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
