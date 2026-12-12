import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Percent,
  Receipt,
  Download,
  BarChart3,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { DateRangePicker } from '../../components/common/DateRangePicker';
import { StatCard } from '../../components/dashboard/StatCard';
import { RecentOrders } from '../../components/dashboard/RecentOrders';
import { TopProducts } from '../../components/dashboard/TopProducts';
import { ActivityFeed } from '../../components/dashboard/ActivityFeed';
import { RevenueChart } from '../../components/charts/RevenueChart';
import { SalesChart } from '../../components/charts/SalesChart';
import { CustomerChart } from '../../components/charts/CustomerChart';
import { TrafficChart } from '../../components/charts/TrafficChart';
import { OrderStatusChart } from '../../components/charts/OrderStatusChart';
import { computeDashboardAnalytics } from '../../services/analyticsService';
import { setDateRange, addToast } from '../../store/slices/uiSlice';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrency, formatNumber } from '../../utils/formatters';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const dateRange = useSelector((state) => state.ui.dateRange);
  const users = useSelector((state) => state.users.items);
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const transactions = useSelector((state) => state.transactions.items);
  const activityFeed = useSelector((state) => state.ui.activityFeed);

  const [granularity, setGranularity] = useState('daily');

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

  const comparisonText = `vs prev ${analytics.bounds.days}d`;
  const customers = useMemo(
    () => users.filter((u) => u.role === 'Customer'),
    [users]
  );

  const handleExportOverview = () => {
    downloadCsv(
      `nexus-overview-${granularity}.csv`,
      analytics.timeSeries,
      [
        { key: 'label', label: 'Period' },
        { key: 'revenue', label: 'Current Revenue ($)' },
        { key: 'previousRevenue', label: 'Previous Revenue ($)' },
        { key: 'orders', label: 'Orders' },
        { key: 'newCustomers', label: 'New Customers' },
        { key: 'returningCustomers', label: 'Returning Customers' },
        { key: 'conversionRate', label: 'Conversion Rate (%)' },
      ]
    );
    dispatch(
      addToast({
        type: 'success',
        title: 'Overview snapshot exported',
        message: `Downloaded ${analytics.timeSeries.length} ${granularity} metric rows as CSV.`,
      })
    );
  };

  const kpis = [
    {
      title: 'Total Revenue',
      value: formatCurrency(analytics.kpis.totalRevenue.value, { decimals: 0 }),
      delta: analytics.kpis.totalRevenue.delta,
      sparkline: analytics.kpis.totalRevenue.sparkline,
      icon: DollarSign,
    },
    {
      title: 'Total Orders',
      value: formatNumber(analytics.kpis.totalOrders.value),
      delta: analytics.kpis.totalOrders.delta,
      sparkline: analytics.kpis.totalOrders.sparkline,
      icon: ShoppingBag,
    },
    {
      title: 'Total Customers',
      value: formatNumber(analytics.kpis.totalCustomers.value),
      delta: analytics.kpis.totalCustomers.delta,
      sparkline: analytics.kpis.totalCustomers.sparkline,
      icon: Users,
    },
    {
      title: 'Total Products',
      value: formatNumber(analytics.kpis.totalProducts.value),
      delta: analytics.kpis.totalProducts.delta,
      sparkline: analytics.kpis.totalProducts.sparkline,
      icon: Package,
    },
    {
      title: 'Conversion Rate',
      value: `${analytics.kpis.conversionRate.value}%`,
      delta: analytics.kpis.conversionRate.delta,
      sparkline: analytics.kpis.conversionRate.sparkline,
      icon: Percent,
    },
    {
      title: 'Average Order Value',
      value: formatCurrency(analytics.kpis.averageOrderValue.value),
      delta: analytics.kpis.averageOrderValue.delta,
      sparkline: analytics.kpis.averageOrderValue.sparkline,
      icon: Receipt,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Overview"
        description="Real-time business performance, revenue telemetry, and operational health."
        actions={
          <>
            <div className="sm:hidden">
              <DateRangePicker
                value={dateRange}
                onChange={(next) => dispatch(setDateRange(next))}
                align="left"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={Download}
              onClick={handleExportOverview}
            >
              Export CSV
            </Button>
            <Link to="/analytics">
              <Button variant="primary" size="sm" leftIcon={BarChart3}>
                Deep Analytics
              </Button>
            </Link>
          </>
        }
      />

      {/* 6 KPI Stat Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {kpis.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            delta={item.delta}
            comparisonLabel={comparisonText}
            icon={item.icon}
            sparkline={item.sparkline}
          />
        ))}
      </section>

      {/* Primary Revenue + Sales Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RevenueChart
            data={analytics.timeSeries}
            granularity={granularity}
            onGranularityChange={setGranularity}
          />
        </div>
        <div className="xl:col-span-5">
          <SalesChart data={analytics.categoryPerformance} />
        </div>
      </div>

      {/* Customer Analytics, Traffic Sources, Order Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <CustomerChart data={analytics.timeSeries} />
        </div>
        <div className="lg:col-span-4">
          <TrafficChart data={analytics.trafficSources} />
        </div>
        <div className="lg:col-span-3">
          <OrderStatusChart data={analytics.orderStatusBreakdown} />
        </div>
      </div>

      {/* Recent Orders & Top Products */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecentOrders orders={orders} />
        </div>
        <div className="xl:col-span-5">
          <TopProducts products={analytics.topProducts} />
        </div>
      </div>

      {/* Multi-stream Activity Feed (Admin Activity, Recent Customers, Recent Transactions) */}
      <ActivityFeed
        activityFeed={activityFeed}
        customers={customers}
        transactions={transactions}
      />
    </div>
  );
}
