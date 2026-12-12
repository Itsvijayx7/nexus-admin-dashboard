import { describe, it, expect } from 'vitest';
import { INITIAL_USERS } from '../data/mockUsers';
import { INITIAL_PRODUCTS, deriveProductStatus } from '../data/mockProducts';
import { INITIAL_ORDERS } from '../data/mockOrders';
import { INITIAL_TRANSACTIONS } from '../data/mockTransactions';
import { INITIAL_NOTIFICATIONS } from '../data/mockNotifications';
import { generateCsvContent } from '../utils/csvExport';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';
import { computeDashboardAnalytics } from '../services/analyticsService';

describe('Mock datasets & requirements invariants', () => {
  it('provides required minimum record counts across all domains', () => {
    expect(INITIAL_USERS.length).toBeGreaterThanOrEqual(50);
    expect(INITIAL_PRODUCTS.length).toBeGreaterThanOrEqual(40);
    expect(INITIAL_ORDERS.length).toBeGreaterThanOrEqual(60);
    expect(INITIAL_TRANSACTIONS.length).toBeGreaterThanOrEqual(50);
    expect(INITIAL_NOTIFICATIONS.length).toBeGreaterThanOrEqual(20);
  });

  it('derives accurate product stock statuses', () => {
    expect(deriveProductStatus(0)).toBe('Out of Stock');
    expect(deriveProductStatus(8)).toBe('Low Stock');
    expect(deriveProductStatus(15)).toBe('Low Stock');
    expect(deriveProductStatus(16)).toBe('In Stock');
  });
});

describe('Formatters and CSV export', () => {
  it('formats currency, numbers, and percentages cleanly', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatNumber(42500)).toBe('42,500');
    expect(formatPercent(12.34, { decimals: 1, showSign: true })).toBe('+12.3%');
  });

  it('escapes quotes and neutralizes formula prefixes in CSV output', () => {
    const csv = generateCsvContent(
      [{ id: '1', name: 'Acme "Pro", Inc', note: '=SUM(A1:A2)' }],
      [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'note', label: 'Note' },
      ]
    );
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('"ID","Name","Note"');
    expect(lines[1]).toBe('"1","Acme ""Pro"", Inc","\'=SUM(A1:A2)"');
  });
});

describe('Analytics computation service', () => {
  it('recomputes KPIs and time series dynamically for different date ranges', () => {
    const stats7d = computeDashboardAnalytics({
      dateRange: { preset: '7d' },
      granularity: 'daily',
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      transactions: INITIAL_TRANSACTIONS,
    });

    const stats90d = computeDashboardAnalytics({
      dateRange: { preset: '90d' },
      granularity: 'weekly',
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      transactions: INITIAL_TRANSACTIONS,
    });

    expect(stats7d.timeSeries.length).toBe(7);
    expect(stats90d.timeSeries.length).toBeGreaterThan(7);
    expect(stats90d.kpis.totalRevenue.value).toBeGreaterThan(
      stats7d.kpis.totalRevenue.value
    );
    expect(stats7d.trafficSources).toHaveLength(4);
    expect(stats7d.orderStatusBreakdown.length).toBeGreaterThanOrEqual(4);
  });
});
