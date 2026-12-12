import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Download, UserCheck, Crown, DollarSign } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Select } from '../../components/common/Select';
import { DataTable } from '../../components/common/DataTable';
import { Drawer } from '../../components/common/Drawer';
import { Avatar } from '../../components/common/Avatar';
import { Badge, getStatusBadgeVariant } from '../../components/common/Badge';
import { addToast } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomersPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const users = useSelector((state) => state.users.items);
  const orders = useSelector((state) => state.orders.items);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [sortBy, setSortBy] = useState('totalSpend');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const enrichedCustomers = useMemo(() => {
    const orderMap = new Map();
    orders.forEach((order) => {
      const list = orderMap.get(order.customerId) || [];
      list.push(order);
      orderMap.set(order.customerId, list);
    });

    return users
      .filter((u) => u.role === 'Customer')
      .map((c) => {
        const custOrders = orderMap.get(c.id) || [];
        const validOrders = custOrders.filter((o) => o.status !== 'Cancelled');
        const totalSpend = validOrders.reduce((s, o) => s + o.totalAmount, 0);
        const sortedByDate = [...custOrders].sort(
          (a, b) => new Date(b.orderDate) - new Date(a.orderDate)
        );
        return {
          ...c,
          ordersCount: custOrders.length,
          totalSpend: Number(totalSpend.toFixed(2)),
          lastOrderDate: sortedByDate[0]?.orderDate || c.registrationDate,
          recentOrders: sortedByDate,
        };
      });
  }, [users, orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter((c) => {
      if (segmentFilter !== 'All' && c.segment !== segmentFilter) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });
  }, [enrichedCustomers, search, segmentFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (sortBy === 'totalSpend' || sortBy === 'ordersCount') {
        valA = Number(valA);
        valB = Number(valB);
      } else if (sortBy === 'lastOrderDate') {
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
      setSortDirection(colKey === 'fullName' ? 'asc' : 'desc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSegmentFilter('All');
    setCurrentPage(1);
    if (searchParams.has('search')) setSearchParams({});
  };

  const handleExportCsv = () => {
    downloadCsv('nexus-customers.csv', sorted, [
      { key: 'id', label: 'Customer ID' },
      { key: 'fullName', label: 'Customer Name' },
      { key: 'email', label: 'Email' },
      { key: 'segment', label: 'Segment' },
      { key: 'ordersCount', label: 'Orders' },
      { key: 'totalSpend', label: 'Lifetime Spend ($)' },
      { key: 'location', label: 'Location' },
      { key: 'status', label: 'Status' },
    ]);
    dispatch(
      addToast({
        type: 'success',
        title: 'Customers exported',
        message: `Downloaded ${sorted.length} customer profiles as CSV.`,
      })
    );
  };

  const vipCount = enrichedCustomers.filter((c) => c.segment === 'VIP').length;
  const totalLtv = enrichedCustomers.reduce((s, c) => s + c.totalSpend, 0);

  const columns = [
    {
      key: 'fullName',
      label: 'Customer',
      sortable: true,
      render: (cust) => (
        <div className="flex items-center gap-3">
          <Avatar src={cust.avatar} name={cust.fullName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary">
              {cust.fullName}
            </p>
            <p className="truncate text-[11px] text-text-muted">{cust.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'segment',
      label: 'Segment',
      sortable: true,
      render: (cust) => (
        <Badge variant={getStatusBadgeVariant(cust.segment)}>
          {cust.segment}
        </Badge>
      ),
    },
    {
      key: 'ordersCount',
      label: 'Orders',
      sortable: true,
      align: 'right',
      render: (cust) => (
        <span className="tabular-nums text-xs font-medium text-text-primary">
          {cust.ordersCount}
        </span>
      ),
    },
    {
      key: 'totalSpend',
      label: 'Lifetime Spend',
      sortable: true,
      align: 'right',
      render: (cust) => (
        <span className="tabular-nums font-semibold text-text-primary">
          {formatCurrency(cust.totalSpend)}
        </span>
      ),
    },
    {
      key: 'lastOrderDate',
      label: 'Last Activity',
      sortable: true,
      render: (cust) => (
        <span className="whitespace-nowrap text-xs text-text-secondary tabular-nums">
          {formatDate(cust.lastOrderDate)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (cust) => (
        <Badge variant={getStatusBadgeVariant(cust.status)} dot>
          {cust.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory"
        description="Monitor customer segments, purchase frequency, and lifetime value across accounts."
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
            <UserCheck className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Total Customers</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {enrichedCustomers.length}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-success-soft text-success">
            <Crown className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">VIP Accounts</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {vipCount}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-info-soft text-info">
            <DollarSign className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Cumulative LTV</p>
            <p className="text-lg font-bold tabular-nums text-text-primary">
              {formatCurrency(totalLtv, { decimals: 0 })}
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
          placeholder="Search customer name, email, or city..."
          aria-label="Search customers"
          className="w-full sm:max-w-xs"
        />
        <Select
          aria-label="Filter by customer segment"
          value={segmentFilter}
          onChange={(e) => {
            setSegmentFilter(e.target.value);
            setCurrentPage(1);
          }}
          options={['All', 'VIP', 'Returning', 'New', 'At-Risk']}
          className="w-40"
        />
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        onRowClick={setSelectedCustomer}
        emptyTitle="No customers match your search"
        emptyDescription="Try adjusting the segment filter or search query."
        emptyActionLabel="Reset filters"
        onEmptyAction={resetFilters}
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
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.fullName}
        subtitle={
          selectedCustomer
            ? `${selectedCustomer.id} · ${selectedCustomer.location}`
            : ''
        }
      >
        {selectedCustomer ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5 rounded-[var(--radius-lg)] border border-border bg-bg-subtle/40 p-4">
              <Avatar
                src={selectedCustomer.avatar}
                name={selectedCustomer.fullName}
                size="lg"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary">
                  {selectedCustomer.fullName}
                </p>
                <p className="text-xs text-text-secondary">
                  {selectedCustomer.email}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge variant={getStatusBadgeVariant(selectedCustomer.segment)}>
                    {selectedCustomer.segment}
                  </Badge>
                  <Badge variant={getStatusBadgeVariant(selectedCustomer.status)} dot>
                    {selectedCustomer.status}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-[11px] text-text-muted">Lifetime Spend</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-text-primary">
                  {formatCurrency(selectedCustomer.totalSpend)}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-border p-3">
                <p className="text-[11px] text-text-muted">Orders Placed</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-text-primary">
                  {selectedCustomer.ordersCount}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Order History
              </h3>
              {selectedCustomer.recentOrders.length === 0 ? (
                <p className="text-xs text-text-secondary">
                  No orders recorded for this account yet.
                </p>
              ) : (
                <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border">
                  {selectedCustomer.recentOrders.map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(null);
                        navigate(`/orders?search=${ord.id}`);
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-bg-subtle cursor-pointer"
                    >
                      <div>
                        <p className="font-mono font-semibold text-text-primary">
                          {ord.id}
                        </p>
                        <p className="text-[11px] text-text-muted">
                          {formatDate(ord.orderDate)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Badge variant={getStatusBadgeVariant(ord.status)}>
                          {ord.status}
                        </Badge>
                        <span className="font-semibold tabular-nums text-text-primary">
                          {formatCurrency(ord.totalAmount)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
