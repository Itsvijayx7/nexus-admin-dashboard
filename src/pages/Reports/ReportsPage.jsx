import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Play,
  Calendar,
} from 'lucide-react';
import { subDays, format } from 'date-fns';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Select } from '../../components/common/Select';
import { Badge, getStatusBadgeVariant } from '../../components/common/Badge';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { PRODUCT_CATEGORIES } from '../../data/mockProducts';
import { addToast, logAdminActivity } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

const REPORT_TYPES = [
  { value: 'revenue', label: 'Revenue Report' },
  { value: 'sales', label: 'Sales Report' },
  { value: 'customer', label: 'Customer Report' },
  { value: 'product', label: 'Product Performance Report' },
  { value: 'order', label: 'Order Report' },
];

export default function ReportsPage() {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.items);
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const transactions = useSelector((state) => state.transactions.items);

  const [reportType, setReportType] = useState('revenue');
  const [category, setCategory] = useState('All');
  const [startDate, setStartDate] = useState(
    format(subDays(new Date(), 30), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [generating, setGenerating] = useState(false);
  const [generatedStamp, setGeneratedStamp] = useState(new Date().toISOString());

  const reportData = useMemo(() => {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59`);

    const dateFilteredOrders = orders.filter((o) => {
      const d = new Date(o.orderDate);
      const matchesDate = d >= start && d <= end;
      const matchesCat =
        category === 'All' ||
        o.items.some((item) => item.category === category);
      return matchesDate && matchesCat;
    });

    if (reportType === 'revenue') {
      const filteredTx = transactions.filter((t) => {
        const d = new Date(t.date);
        return d >= start && d <= end;
      });
      const gross = filteredTx
        .filter((t) => t.status === 'Successful')
        .reduce((s, t) => s + t.amount, 0);
      const fees = filteredTx.reduce((s, t) => s + t.fee, 0);
      return {
        title: 'Revenue Summary Report',
        summary: [
          { label: 'Gross Settled Revenue', value: formatCurrency(gross) },
          { label: 'Gateway Processing Fees', value: formatCurrency(fees) },
          { label: 'Net Revenue', value: formatCurrency(Math.max(0, gross - fees)) },
          { label: 'Transactions Count', value: formatNumber(filteredTx.length) },
        ],
        columns: [
          { key: 'id', label: 'Transaction ID' },
          { key: 'customerName', label: 'Customer' },
          { key: 'paymentMethod', label: 'Method' },
          { key: 'date', label: 'Date', accessor: (r) => formatDate(r.date) },
          { key: 'status', label: 'Status' },
          { key: 'amount', label: 'Amount', accessor: (r) => formatCurrency(r.amount) },
        ],
        rows: filteredTx,
      };
    }

    if (reportType === 'sales') {
      const filteredProducts = products.filter(
        (p) => category === 'All' || p.category === category
      );
      const totalUnits = filteredProducts.reduce((s, p) => s + p.sales, 0);
      const totalSalesRev = filteredProducts.reduce((s, p) => s + p.revenue, 0);
      return {
        title: 'Sales Performance Report',
        summary: [
          { label: 'Matching SKUs', value: formatNumber(filteredProducts.length) },
          { label: 'Total Units Sold', value: formatNumber(totalUnits) },
          { label: 'Catalog Revenue', value: formatCurrency(totalSalesRev, { decimals: 0 }) },
          { label: 'Active Orders in Window', value: formatNumber(dateFilteredOrders.length) },
        ],
        columns: [
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product' },
          { key: 'category', label: 'Category' },
          { key: 'sales', label: 'Units Sold', accessor: (r) => formatNumber(r.sales) },
          { key: 'price', label: 'Unit Price', accessor: (r) => formatCurrency(r.price) },
          { key: 'revenue', label: 'Revenue', accessor: (r) => formatCurrency(r.revenue, { decimals: 0 }) },
        ],
        rows: [...filteredProducts].sort((a, b) => b.revenue - a.revenue),
      };
    }

    if (reportType === 'customer') {
      const customers = users.filter((u) => u.role === 'Customer');
      const orderTotals = new Map();
      dateFilteredOrders.forEach((o) => {
        if (o.status === 'Cancelled') return;
        const curr = orderTotals.get(o.customerId) || { count: 0, spend: 0 };
        curr.count += 1;
        curr.spend += o.totalAmount;
        orderTotals.set(o.customerId, curr);
      });
      const rows = customers.map((c) => ({
        ...c,
        periodOrders: orderTotals.get(c.id)?.count || 0,
        periodSpend: orderTotals.get(c.id)?.spend || 0,
      }));
      const activeBuyers = rows.filter((r) => r.periodOrders > 0).length;
      const totalSpend = rows.reduce((s, r) => s + r.periodSpend, 0);

      return {
        title: 'Customer Acquisition & Spend Report',
        summary: [
          { label: 'Total Customer Accounts', value: formatNumber(customers.length) },
          { label: 'Active Buyers in Period', value: formatNumber(activeBuyers) },
          { label: 'Period Customer Spend', value: formatCurrency(totalSpend) },
          { label: 'VIP Accounts', value: formatNumber(customers.filter((c) => c.segment === 'VIP').length) },
        ],
        columns: [
          { key: 'id', label: 'Customer ID' },
          { key: 'fullName', label: 'Name' },
          { key: 'segment', label: 'Segment' },
          { key: 'location', label: 'Location' },
          { key: 'periodOrders', label: 'Orders', accessor: (r) => r.periodOrders },
          { key: 'periodSpend', label: 'Spend', accessor: (r) => formatCurrency(r.periodSpend) },
        ],
        rows: [...rows].sort((a, b) => b.periodSpend - a.periodSpend),
      };
    }

    if (reportType === 'product') {
      const filteredProducts = products.filter(
        (p) => category === 'All' || p.category === category
      );
      const lowStock = filteredProducts.filter((p) => p.stock <= 15 && p.stock > 0).length;
      const outOfStock = filteredProducts.filter((p) => p.stock === 0).length;
      return {
        title: 'Product Performance & Inventory Report',
        summary: [
          { label: 'Catalog SKUs', value: formatNumber(filteredProducts.length) },
          { label: 'Low Stock SKUs', value: formatNumber(lowStock) },
          { label: 'Out of Stock SKUs', value: formatNumber(outOfStock) },
          {
            label: 'Average Rating',
            value: (
              filteredProducts.reduce((s, p) => s + p.rating, 0) /
              Math.max(1, filteredProducts.length)
            ).toFixed(2),
          },
        ],
        columns: [
          { key: 'id', label: 'Product ID' },
          { key: 'name', label: 'Product Name' },
          { key: 'category', label: 'Category' },
          { key: 'stock', label: 'Stock', accessor: (r) => formatNumber(r.stock) },
          { key: 'status', label: 'Stock Status' },
          { key: 'rating', label: 'Rating', accessor: (r) => `${r.rating} / 5` },
        ],
        rows: filteredProducts,
      };
    }

    // Order Report
    const delivered = dateFilteredOrders.filter((o) => o.status === 'Delivered').length;
    const totalOrderValue = dateFilteredOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.totalAmount, 0);

    return {
      title: 'Order Fulfillment Report',
      summary: [
        { label: 'Orders in Period', value: formatNumber(dateFilteredOrders.length) },
        { label: 'Delivered Orders', value: formatNumber(delivered) },
        {
          label: 'Completion Rate',
          value: `${(
            (delivered / Math.max(1, dateFilteredOrders.length)) *
            100
          ).toFixed(1)}%`,
        },
        { label: 'Order Value', value: formatCurrency(totalOrderValue) },
      ],
      columns: [
        { key: 'id', label: 'Order ID' },
        { key: 'customerName', label: 'Customer' },
        { key: 'orderDate', label: 'Date', accessor: (r) => formatDate(r.orderDate) },
        { key: 'paymentStatus', label: 'Payment' },
        { key: 'status', label: 'Status' },
        { key: 'totalAmount', label: 'Total', accessor: (r) => formatCurrency(r.totalAmount) },
      ],
      rows: dateFilteredOrders,
    };
  }, [reportType, category, startDate, endDate, users, products, orders, transactions]);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGeneratedStamp(new Date().toISOString());
      dispatch(
        logAdminActivity({
          action: `Generated ${reportData.title} (${startDate} to ${endDate})`,
          target: 'Reports',
          category: 'finance',
        })
      );
      dispatch(
        addToast({
          type: 'success',
          title: 'Report compiled',
          message: `${reportData.title} ready with ${reportData.rows.length} rows.`,
        })
      );
    }, 260);
  };

  const handleDownloadCsv = () => {
    downloadCsv(`nexus-${reportType}-report.csv`, reportData.rows, reportData.columns);
    dispatch(
      addToast({
        type: 'success',
        title: 'Report downloaded',
        message: `Saved ${reportData.title} as CSV.`,
      })
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports Center"
        description="Compile structured executive reports, export CSV datasets, or print formatted statements."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={Printer}
              onClick={handlePrint}
            >
              Print Layout
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={Download}
              onClick={handleDownloadCsv}
            >
              Download CSV
            </Button>
          </>
        }
      />

      {/* Report Builder Controls */}
      <section className="surface-card p-5 no-print">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={REPORT_TYPES}
          />
          <Select
            label="Product Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={['All', ...PRODUCT_CATEGORIES]}
          />
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-text-secondary">
              Start Date
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 w-full rounded-[var(--radius-md)] border border-border bg-bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-text-secondary">
              End Date
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 w-full rounded-[var(--radius-md)] border border-border bg-bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <Button
            variant="primary"
            size="md"
            leftIcon={Play}
            loading={generating}
            onClick={handleGenerate}
            className="w-full"
          >
            Generate Report
          </Button>
        </div>
      </section>

      {/* Printable Report Preview */}
      <section className="surface-card print-container overflow-hidden">
        <div className="border-b border-border px-6 py-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary">
                {reportData.title}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-text-secondary">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  Window: {startDate} to {endDate} · Category: {category}
                </span>
              </p>
            </div>
          </div>
          <p className="text-[11px] text-text-muted">
            Generated {formatDate(generatedStamp, 'MMM d, yyyy · h:mm a')}
          </p>
        </div>

        {/* Report Summary Cards */}
        <div className="grid grid-cols-2 gap-4 border-b border-border bg-bg-subtle/30 p-5 lg:grid-cols-4">
          {reportData.summary.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[var(--radius-md)] border border-border bg-bg-surface p-3.5"
            >
              <p className="text-[11px] font-medium text-text-muted">
                {stat.label}
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-text-primary">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {generating ? (
          <TableSkeleton rows={6} cols={5} />
        ) : reportData.rows.length === 0 ? (
          <div className="p-10 text-center text-xs text-text-secondary">
            No records fall within {startDate} – {endDate} for category "{category}".
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-bg-subtle/60 text-text-secondary">
                  {reportData.columns.map((col) => (
                    <th key={col.key} className="px-4 py-3 font-medium whitespace-nowrap">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reportData.rows.slice(0, 25).map((row, rIdx) => (
                  <tr key={row.id || rIdx} className="hover:bg-bg-hover/60">
                    {reportData.columns.map((col) => {
                      const val =
                        typeof col.accessor === 'function'
                          ? col.accessor(row)
                          : row[col.key];
                      const isStatus = col.key === 'status' || col.key === 'paymentStatus';
                      return (
                        <td
                          key={col.key}
                          className="px-4 py-2.5 text-text-primary tabular-nums whitespace-nowrap"
                        >
                          {isStatus ? (
                            <Badge variant={getStatusBadgeVariant(val)}>{val}</Badge>
                          ) : (
                            val
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
