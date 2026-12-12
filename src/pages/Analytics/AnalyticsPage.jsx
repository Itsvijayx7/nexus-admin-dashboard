import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Download,
  FileSpreadsheet,
  TrendingUp,
  UserPlus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { DateRangePicker } from '../../components/common/DateRangePicker';
import { StatCard } from '../../components/dashboard/StatCard';
import { RevenueChart } from '../../components/charts/RevenueChart';
import { SalesChart } from '../../components/charts/SalesChart';
import { CustomerChart } from '../../components/charts/CustomerChart';
import { TrafficChart } from '../../components/charts/TrafficChart';
import { ConversionRetentionChart } from '../../components/charts/ConversionRetentionChart';
import { Badge, getStatusBadgeVariant } from '../../components/common/Badge';
import { computeDashboardAnalytics } from '../../services/analyticsService';
import { setDateRange, addToast } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrency, formatNumber } from '../../utils/formatters';

export default function AnalyticsPage() {
  const dispatch = useDispatch();
  const dateRange = useSelector((state) => state.ui.dateRange);
  const users = useSelector((state) => state.users.items);
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const transactions = useSelector((state) => state.transactions.items);

  const [granularity, setGranularity] = useState('weekly');

  const analytics = useMemo(
    () =>
      computeDashboardAnalytics({
        dateRange,
        granularity,
        users,
        products,
        orders,
        transactions,
      }),
    [dateRange, granularity, users, products, orders, transactions]
  );

  const avgRetention = useMemo(() => {
    if (!analytics.timeSeries.length) return 79.4;
    const sum = analytics.timeSeries.reduce((s, i) => s + i.retentionRate, 0);
    return Number((sum / analytics.timeSeries.length).toFixed(1));
  }, [analytics.timeSeries]);

  const totalAcquired = useMemo(
    () => analytics.timeSeries.reduce((s, i) => s + i.newCustomers, 0),
    [analytics.timeSeries]
  );

  const handleExportAnalytics = () => {
    downloadCsv(
      `nexus-analytics-${dateRange.preset}-${granularity}.csv`,
      analytics.timeSeries,
      [
        { key: 'label', label: 'Period' },
        { key: 'revenue', label: 'Revenue ($)' },
        { key: 'previousRevenue', label: 'Previous Period Revenue ($)' },
        { key: 'orders', label: 'Orders' },
        { key: 'newCustomers', label: 'New Customers' },
        { key: 'returningCustomers', label: 'Returning Customers' },
        { key: 'retentionRate', label: 'Retention (%)' },
        { key: 'conversionRate', label: 'Conversion (%)' },
      ]
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'Analytics CSV downloaded',
        message: 'Time-series metrics exported for selected date range.',
      })
    );
  };

  const handleExportCategories = () => {
    downloadCsv('nexus-category-performance.csv', analytics.categoryPerformance, [
      { key: 'category', label: 'Category' },
      { key: 'productCount', label: 'SKUs' },
      { key: 'sales', label: 'Units Sold' },
      { key: 'revenue', label: 'Estimated Revenue ($)' },
    ]);
    dispatch(
      addToast({
        type: 'success',
        title: 'Category performance exported',
        message: 'Category revenue & unit breakdown saved as CSV.',
      })
    );
  };

  const totalCategoryRev = Math.max(
    1,
    analytics.categoryPerformance.reduce((s, c) => s + c.revenue, 0)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Advanced Analytics"
        description="Cohort retention, revenue velocity, traffic attribution, and category intelligence."
        actions={
          <>
            <DateRangePicker
              value={dateRange}
              onChange={(next) => dispatch(setDateRange(next))}
            />
            <Button
              variant="outline"
              size="sm"
              leftIcon={Download}
              onClick={handleExportAnalytics}
            >
              Export CSV
            </Button>
            <Link to="/reports">
              <Button variant="primary" size="sm" leftIcon={FileSpreadsheet}>
                Generate Report
              </Button>
            </Link>
          </>
        }
      />

      {/* Comparison KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Period Revenue"
          value={formatCurrency(analytics.kpis.totalRevenue.value, { decimals: 0 })}
          delta={analytics.kpis.totalRevenue.delta}
          comparisonLabel={`vs prev ${analytics.bounds.days}d`}
          icon={TrendingUp}
          sparkline={analytics.kpis.totalRevenue.sparkline}
        />
        <StatCard
          title="Customer Acquisition"
          value={formatNumber(totalAcquired)}
          delta={9.6}
          comparisonLabel={`vs prev ${analytics.bounds.days}d`}
          icon={UserPlus}
          sparkline={analytics.timeSeries.slice(-10).map((p) => p.newCustomers)}
        />
        <StatCard
          title="Customer Retention"
          value={`${avgRetention}%`}
          delta={2.3}
          comparisonLabel="cohort retention"
          icon={RefreshCw}
          sparkline={analytics.timeSeries.slice(-10).map((p) => p.retentionRate)}
        />
        <StatCard
          title="Payment Success Rate"
          value={`${analytics.paymentSuccessRate}%`}
          delta={1.4}
          comparisonLabel="gateway reliability"
          icon={ShieldCheck}
          sparkline={[94.2, 95.1, 95.8, 96.0, 96.4, analytics.paymentSuccessRate]}
        />
      </div>

      {/* Revenue + Conversion/Retention */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RevenueChart
          data={analytics.timeSeries}
          granularity={granularity}
          onGranularityChange={setGranularity}
          title="Revenue Velocity & Period Comparison"
          subtitle={`Comparing ${analytics.bounds.days}-day window against baseline`}
        />
        <ConversionRetentionChart data={analytics.timeSeries} />
      </div>

      {/* Customer Acquisition & Traffic */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <CustomerChart
            data={analytics.timeSeries}
            title="Acquisition vs Returning Buyers"
            subtitle="Track repeat purchase momentum across segments"
          />
        </div>
        <div className="xl:col-span-5">
          <TrafficChart data={analytics.trafficSources} />
        </div>
      </div>

      {/* Category Performance & Top Product Performance */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <SalesChart
            data={analytics.categoryPerformance}
            title="Category Performance"
            subtitle="Revenue contribution and unit velocity by department"
          />
        </div>

        <section className="surface-card flex flex-col xl:col-span-6">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-text-primary">
                Category &amp; Product Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-text-secondary">
                Share of revenue across active product categories
              </p>
            </div>
            <Button
              variant="ghost"
              size="xs"
              leftIcon={Download}
              onClick={handleExportCategories}
            >
              CSV
            </Button>
          </div>
          <div className="divide-y divide-border">
            {analytics.categoryPerformance.map((cat) => {
              const share = ((cat.revenue / totalCategoryRev) * 100).toFixed(1);
              return (
                <div key={cat.category} className="px-5 py-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-text-primary">
                        {cat.category}
                      </span>
                      <Badge variant="neutral">{cat.productCount} SKUs</Badge>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-text-secondary">
                        {formatNumber(cat.sales)} units
                      </span>
                      <span className="font-semibold text-text-primary">
                        {formatCurrency(cat.revenue, { decimals: 0 })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-subtle">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-[11px] font-medium tabular-nums text-text-muted">
                      {share}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Product Performance Table */}
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              Top Product Performance
            </h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Highest-converting catalog items and stock readiness
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-medium text-primary hover:underline"
          >
            Open catalog →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-bg-subtle/50 text-text-secondary">
                <th className="px-4 py-2.5 font-medium">Product</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium text-right">Unit Price</th>
                <th className="px-4 py-2.5 font-medium text-right">Units Sold</th>
                <th className="px-4 py-2.5 font-medium text-right">Revenue</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {analytics.topProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-bg-hover/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="h-8 w-8 rounded border border-border object-cover"
                      />
                      <div>
                        <p className="font-medium text-text-primary">{prod.name}</p>
                        <p className="font-mono text-[11px] text-text-muted">
                          {prod.sku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">{prod.category}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                    {formatCurrency(prod.price)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                    {formatNumber(prod.sales)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-text-primary">
                    {formatCurrency(prod.revenue, { decimals: 0 })}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getStatusBadgeVariant(prod.status)}>
                      {prod.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
