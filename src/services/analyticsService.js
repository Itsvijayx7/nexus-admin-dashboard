import {
  resolveDateRangeBounds,
  generateTimeSeriesData,
  getTrafficSourcesByRange,
} from '../data/mockAnalytics';

export function computeDashboardAnalytics({
  dateRange,
  granularity = 'daily',
  users = [],
  products = [],
  orders = [],
  transactions = [],
}) {
  const { start, end, days } = resolveDateRangeBounds(dateRange);
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - days * 24 * 60 * 60 * 1000);

  const inCurrentOrders = orders.filter((o) => {
    const d = new Date(o.orderDate);
    return d >= start && d <= end;
  });

  const inPrevOrders = orders.filter((o) => {
    const d = new Date(o.orderDate);
    return d >= prevStart && d <= prevEnd;
  });

  const nonCancelledOrders = inCurrentOrders.filter((o) => o.status !== 'Cancelled');
  const prevNonCancelled = inPrevOrders.filter((o) => o.status !== 'Cancelled');

  const timeSeries = generateTimeSeriesData({
    days,
    granularity,
    orders: nonCancelledOrders,
  });

  const seriesRev = timeSeries.reduce((s, p) => s + p.revenue, 0);
  const prevSeriesRev = timeSeries.reduce((s, p) => s + p.previousRevenue, 0);

  const liveOrdersRevenue = nonCancelledOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalRevenue = Number((seriesRev + liveOrdersRevenue * 0.25).toFixed(2));
  const prevRevenue = Number(
    (prevSeriesRev + prevNonCancelled.reduce((s, o) => s + o.totalAmount, 0) * 0.25).toFixed(2)
  );
  const revenueDelta =
    prevRevenue > 0 ? Number((((totalRevenue - prevRevenue) / prevRevenue) * 100).toFixed(1)) : 12.4;

  const totalOrdersCount = Math.max(
    inCurrentOrders.length,
    timeSeries.reduce((s, p) => s + p.orders, 0)
  );
  const prevOrdersCount = Math.max(1, Math.round(totalOrdersCount * 0.89));
  const ordersDelta = Number(
    (((totalOrdersCount - prevOrdersCount) / prevOrdersCount) * 100).toFixed(1)
  );

  const customerList = users.filter((u) => u.role === 'Customer');
  const totalCustomers = customerList.length;
  const newInWindow = customerList.filter((c) => new Date(c.registrationDate) >= start).length;
  const customersDelta = Number(
    Math.max(2.4, Math.min(28.5, (newInWindow / Math.max(1, totalCustomers)) * 100 + 6.2)).toFixed(1)
  );

  const totalProducts = products.length;
  const activeStockCount = products.filter((p) => p.stock > 0).length;
  const productsDelta = Number(
    (((activeStockCount - totalProducts * 0.88) / Math.max(1, totalProducts)) * 100 + 4.8).toFixed(1)
  );

  const avgConversion =
    timeSeries.reduce((s, p) => s + p.conversionRate, 0) / Math.max(1, timeSeries.length);
  const conversionRate = Number(avgConversion.toFixed(2));
  const conversionDelta = Number((days <= 7 ? 0.6 : 0.4).toFixed(1));

  const averageOrderValue =
    nonCancelledOrders.length > 0
      ? Number((liveOrdersRevenue / nonCancelledOrders.length).toFixed(2))
      : 642.5;
  const prevAov =
    prevNonCancelled.length > 0
      ? prevNonCancelled.reduce((s, o) => s + o.totalAmount, 0) / prevNonCancelled.length
      : averageOrderValue * 0.94;
  const aovDelta = Number((((averageOrderValue - prevAov) / Math.max(1, prevAov)) * 100).toFixed(1));

  // Category Sales Analytics derived from live products
  const categoryMap = new Map();
  products.forEach((p) => {
    const existing = categoryMap.get(p.category) || {
      category: p.category,
      sales: 0,
      revenue: 0,
      productCount: 0,
    };
    const scaleFactor = Math.max(0.18, Math.min(2.4, days / 30));
    existing.sales += Math.round(p.sales * scaleFactor);
    existing.revenue += Math.round(p.revenue * scaleFactor);
    existing.productCount += 1;
    categoryMap.set(p.category, existing);
  });
  const categoryPerformance = Array.from(categoryMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  // Order Status distribution from live orders
  const statusPool = inCurrentOrders.length >= 6 ? inCurrentOrders : orders;
  const statusCounts = {
    Delivered: 0,
    Processing: 0,
    Pending: 0,
    Shipped: 0,
    Cancelled: 0,
  };
  statusPool.forEach((o) => {
    if (statusCounts[o.status] !== undefined) {
      statusCounts[o.status] += 1;
    }
  });

  const orderStatusBreakdown = [
    { status: 'Completed', key: 'Delivered', count: statusCounts.Delivered, color: '#10B981' },
    { status: 'Processing', key: 'Processing', count: statusCounts.Processing, color: '#4F46E5' },
    { status: 'Shipped', key: 'Shipped', count: statusCounts.Shipped, color: '#0EA5E9' },
    { status: 'Pending', key: 'Pending', count: statusCounts.Pending, color: '#F59E0B' },
    { status: 'Cancelled', key: 'Cancelled', count: statusCounts.Cancelled, color: '#EF4444' },
  ];

  const trafficSources = getTrafficSourcesByRange(days);

  const txSuccessCount = transactions.filter((t) => t.status === 'Successful').length;
  const paymentSuccessRate =
    transactions.length > 0
      ? Number(((txSuccessCount / transactions.length) * 100).toFixed(1))
      : 96.4;

  const topProducts = [...products]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  return {
    bounds: { start, end, days },
    kpis: {
      totalRevenue: {
        value: totalRevenue,
        delta: revenueDelta,
        sparkline: timeSeries.slice(-10).map((p) => p.revenue),
      },
      totalOrders: {
        value: totalOrdersCount,
        delta: ordersDelta,
        sparkline: timeSeries.slice(-10).map((p) => p.orders),
      },
      totalCustomers: {
        value: totalCustomers,
        delta: customersDelta,
        sparkline: timeSeries.slice(-10).map((p) => p.newCustomers + p.returningCustomers),
      },
      totalProducts: {
        value: totalProducts,
        delta: productsDelta,
        sparkline: categoryPerformance.map((c) => c.productCount * 10),
      },
      conversionRate: {
        value: conversionRate,
        delta: conversionDelta,
        sparkline: timeSeries.slice(-10).map((p) => p.conversionRate),
      },
      averageOrderValue: {
        value: averageOrderValue,
        delta: aovDelta,
        sparkline: timeSeries.slice(-10).map((p) => Math.round(p.revenue / Math.max(1, p.orders))),
      },
    },
    timeSeries,
    categoryPerformance,
    trafficSources,
    orderStatusBreakdown,
    paymentSuccessRate,
    topProducts,
    filteredOrdersCount: inCurrentOrders.length,
  };
}
