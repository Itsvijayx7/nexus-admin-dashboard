import { subDays, format } from 'date-fns';

export const DATE_RANGE_PRESETS = [
  { id: 'today', label: 'Today', days: 1 },
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
  { id: '1y', label: 'Last 12 months', days: 365 },
];

export const INITIAL_ADMIN_ACTIVITY = [
  {
    id: 'ACT-01',
    actor: 'Elena Vance',
    role: 'Super Admin',
    action: 'Updated pricing tier for Nexus Enterprise Analytics Suite',
    target: 'PRD-2005',
    timestamp: subDays(new Date(), 0).toISOString(),
    category: 'catalog',
  },
  {
    id: 'ACT-02',
    actor: 'Marcus Chen',
    role: 'Admin',
    action: 'Marked batch #4419 purchase order for low-stock ergonomics',
    target: 'PRD-2007',
    timestamp: subDays(new Date(), 0).toISOString(),
    category: 'inventory',
  },
  {
    id: 'ACT-03',
    actor: 'Sophia Patel',
    role: 'Admin',
    action: 'Exported Q4 reconciliation ledger (CSV)',
    target: 'Transactions',
    timestamp: subDays(new Date(), 1).toISOString(),
    category: 'finance',
  },
  {
    id: 'ACT-04',
    actor: 'Nadia Volkov',
    role: 'Admin',
    action: 'Suspended anomalous checkout account after velocity check',
    target: 'USR-1020',
    timestamp: subDays(new Date(), 1).toISOString(),
    category: 'security',
  },
  {
    id: 'ACT-05',
    actor: 'Liam O\'Connor',
    role: 'Manager',
    action: 'Dispatched priority freight shipment for Acme Corp',
    target: 'ORD-9001',
    timestamp: subDays(new Date(), 2).toISOString(),
    category: 'orders',
  },
  {
    id: 'ACT-06',
    actor: 'Camille Laurent',
    role: 'Editor',
    action: 'Published 4 new Audio & Workspace catalog items',
    target: 'Catalog',
    timestamp: subDays(new Date(), 3).toISOString(),
    category: 'catalog',
  },
];

export function resolveDateRangeBounds(dateRange) {
  const now = new Date();
  if (dateRange?.preset === 'custom' && dateRange.startDate && dateRange.endDate) {
    const start = new Date(dateRange.startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateRange.endDate);
    end.setHours(23, 59, 59, 999);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return { start, end, days };
  }

  const preset =
    DATE_RANGE_PRESETS.find((p) => p.id === dateRange?.preset) || DATE_RANGE_PRESETS[2];
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const start = subDays(now, preset.days - 1);
  start.setHours(0, 0, 0, 0);
  return { start, end, days: preset.days };
}

export function generateTimeSeriesData({ days, granularity = 'daily', orders = [] }) {
  const now = new Date();
  let buckets = [];

  if (granularity === 'monthly') {
    const monthsCount = Math.max(6, Math.min(12, Math.ceil(days / 30)));
    for (let i = monthsCount - 1; i >= 0; i -= 1) {
      const d = subDays(now, i * 30);
      const label = format(d, 'MMM yyyy');
      const wave = Math.sin((monthsCount - i) * 0.75) * 6200 + (monthsCount - i) * 1800;
      const revenue = Math.round(42000 + wave);
      const previousRevenue = Math.round(revenue * (0.84 + ((i % 3) * 0.04)));
      const newCustomers = Math.round(98 + (monthsCount - i) * 7 + Math.cos(i) * 14);
      const returningCustomers = Math.round(145 + (monthsCount - i) * 11 + Math.sin(i) * 18);
      const conversionRate = Number((3.4 + ((monthsCount - i) % 5) * 0.22).toFixed(2));
      buckets.push({
        label,
        revenue,
        previousRevenue,
        orders: Math.round(revenue / 640),
        newCustomers,
        returningCustomers,
        retentionRate: Number((74 + ((monthsCount - i) % 6) * 1.4).toFixed(1)),
        conversionRate,
      });
    }
    return buckets;
  }

  if (granularity === 'weekly') {
    const weeksCount = Math.max(6, Math.min(16, Math.ceil(days / 7)));
    for (let i = weeksCount - 1; i >= 0; i -= 1) {
      const d = subDays(now, i * 7);
      const label = `Wk ${format(d, 'MMM d')}`;
      const wave = Math.sin((weeksCount - i) * 0.65) * 2400 + (weeksCount - i) * 480;
      const revenue = Math.round(11500 + wave);
      const previousRevenue = Math.round(revenue * (0.87 + ((i % 4) * 0.03)));
      buckets.push({
        label,
        revenue,
        previousRevenue,
        orders: Math.round(revenue / 620),
        newCustomers: Math.round(28 + (weeksCount - i) * 2 + Math.cos(i) * 5),
        returningCustomers: Math.round(44 + (weeksCount - i) * 3 + Math.sin(i) * 6),
        retentionRate: Number((76 + ((weeksCount - i) % 5) * 1.2).toFixed(1)),
        conversionRate: Number((3.6 + ((weeksCount - i) % 4) * 0.18).toFixed(2)),
      });
    }
    return buckets;
  }

  // Daily
  const pointCount = days <= 1 ? 8 : Math.min(days, 30);
  const stepHours = days <= 1 ? 3 : 24;
  for (let i = pointCount - 1; i >= 0; i -= 1) {
    const d =
      days <= 1
        ? new Date(now.getTime() - i * stepHours * 60 * 60 * 1000)
        : subDays(now, i);
    const label = days <= 1 ? format(d, 'h a') : format(d, 'MMM d');
    const matchingOrders = orders.filter((o) => {
      const od = new Date(o.orderDate);
      if (days <= 1) {
        return Math.abs(od.getTime() - d.getTime()) < 1000 * 60 * 60 * 3;
      }
      return format(od, 'yyyy-MM-dd') === format(d, 'yyyy-MM-dd');
    });
    const liveRev = matchingOrders.reduce((s, o) => s + o.totalAmount, 0);
    const baseline = days <= 1 ? 850 : 2100;
    const wave = Math.sin((pointCount - i) * 0.55) * (days <= 1 ? 240 : 620) + (pointCount - i) * (days <= 1 ? 35 : 55);
    const revenue = Math.round(baseline + wave + liveRev * 0.45);
    const previousRevenue = Math.round(revenue * (0.85 + ((i % 5) * 0.03)));

    buckets.push({
      label,
      revenue,
      previousRevenue,
      orders: Math.max(matchingOrders.length, Math.round(revenue / (days <= 1 ? 260 : 580))),
      newCustomers: Math.round((days <= 1 ? 4 : 9) + ((pointCount - i) % 5) * 2),
      returningCustomers: Math.round((days <= 1 ? 7 : 15) + ((pointCount - i) % 6) * 2.5),
      retentionRate: Number((78 + ((pointCount - i) % 5) * 1.1).toFixed(1)),
      conversionRate: Number((3.5 + Math.sin(i * 0.4) * 0.45).toFixed(2)),
    });
  }

  return buckets;
}

export function getTrafficSourcesByRange(days = 30) {
  const scale = Math.max(0.15, days / 30);
  const items = [
    { name: 'Direct', share: 34, visitors: Math.round(14820 * scale), conversionRate: 4.6, color: '#4F46E5' },
    { name: 'Organic', share: 31, visitors: Math.round(13510 * scale), conversionRate: 4.1, color: '#10B981' },
    { name: 'Social', share: 20, visitors: Math.round(8720 * scale), conversionRate: 2.9, color: '#0EA5E9' },
    { name: 'Referral', share: 15, visitors: Math.round(6540 * scale), conversionRate: 5.2, color: '#F59E0B' },
  ];
  return items;
}
