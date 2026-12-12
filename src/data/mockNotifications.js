import { subMinutes, subHours, subDays } from 'date-fns';

const NOW = new Date();

const RAW_NOTIFICATIONS = [
  { type: 'order', title: 'High-value order received', message: 'Order #ORD-9001 for $1,942.92 placed by Maya Al-Mansoor.', route: '/orders', minsAgo: 8, read: false },
  { type: 'payment', title: 'Stripe payout settled', message: 'Daily batch payout of $18,420.50 cleared to corporate treasury.', route: '/transactions', minsAgo: 26, read: false },
  { type: 'stock', title: 'Low stock alert: Herman Miller Embody', message: 'Only 7 units remaining in West Coast Fulfillment Hub.', route: '/products', minsAgo: 54, read: false },
  { type: 'customer', title: 'New enterprise customer onboarded', message: 'Lucas Meyer verified domain horizonlabs.dev with VIP billing.', route: '/customers', minsAgo: 95, read: false },
  { type: 'system', title: 'API rate-limit threshold notice', message: 'Webhook worker reached 82% peak throughput during flash sale.', route: '/settings', minsAgo: 140, read: false },
  { type: 'order', title: 'Order #ORD-9003 ready for dispatch', message: 'Priority courier pickup scheduled for 4:30 PM EST.', route: '/orders', minsAgo: 210, read: false },
  { type: 'stock', title: 'Out of stock: MacBook Pro Dock Kit', message: 'SKU NX-ELE-116 inventory hit 0 units. Reorder PO drafted.', route: '/products', minsAgo: 310, read: true },
  { type: 'payment', title: 'Payment retry succeeded', message: 'Transaction #TXN-54012 ($749.00) cleared on second attempt.', route: '/transactions', minsAgo: 420, read: true },
  { type: 'customer', title: 'VIP tier upgrade triggered', message: 'Olivia Sterling crossed $10,000 lifetime spend.', route: '/customers', minsAgo: 590, read: true },
  { type: 'system', title: 'Scheduled analytics snapshot ready', message: 'Weekly executive revenue digest compiled without errors.', route: '/reports', minsAgo: 780, read: true },
  { type: 'order', title: 'Order #ORD-9006 shipped', message: 'Tracking NXTRK840206 synced with carrier portal.', route: '/orders', minsAgo: 1020, read: true },
  { type: 'stock', title: 'Low stock alert: ASUS ProArt 32" OLED', message: '5 units remaining across all regional depots.', route: '/products', minsAgo: 1280, read: true },
  { type: 'payment', title: 'Refund processed for #ORD-9013', message: '$429.84 refunded to customer payment method.', route: '/transactions', minsAgo: 1620, read: true },
  { type: 'system', title: 'Security policy audit passed', message: 'Zero unauthorized role escalations detected over last 24h.', route: '/settings', minsAgo: 1950, read: true },
  { type: 'customer', title: 'New customer registration spike', message: '14 new accounts created from Organic Search campaign.', route: '/analytics', minsAgo: 2340, read: true },
  { type: 'order', title: 'Order #ORD-9009 delivered', message: 'Recipient signature captured in New York, NY.', route: '/orders', minsAgo: 2880, read: true },
  { type: 'stock', title: 'Out of stock: Whoop 4.0 Telemetry Band', message: '12 backorder requests queued for next shipment.', route: '/products', minsAgo: 3420, read: true },
  { type: 'payment', title: 'Wire transfer verified', message: 'Enterprise invoice #TXN-54020 settled for $3,148.20.', route: '/transactions', minsAgo: 4100, read: true },
  { type: 'system', title: 'CDN edge cache invalidated', message: 'Product catalog assets refreshed globally in 1.4s.', route: '/settings', minsAgo: 4950, read: true },
  { type: 'customer', title: 'Account reactivated', message: 'Gabriel Silva updated billing credentials and resumed plan.', route: '/users', minsAgo: 5800, read: true },
  { type: 'order', title: 'Bulk enterprise order queued', message: '15 units of Keychron Q1 Pro reserved for CloudScale.', route: '/orders', minsAgo: 6900, read: true },
  { type: 'stock', title: 'Low stock alert: Steelcase Leap V2', message: '8 units left. Lead time estimated at 6 business days.', route: '/products', minsAgo: 7600, read: true },
  { type: 'payment', title: 'Apple Pay settlement complete', message: '48 Apple Pay checkouts reconciled cleanly.', route: '/transactions', minsAgo: 8800, read: true },
  { type: 'system', title: 'Monthly compliance export archived', message: 'Q4 transaction ledger archived to encrypted storage.', route: '/reports', minsAgo: 10200, read: true },
];

export const INITIAL_NOTIFICATIONS = RAW_NOTIFICATIONS.map((item, idx) => ({
  id: `NTF-${String(300 + idx + 1)}`,
  type: item.type,
  title: item.title,
  message: item.message,
  route: item.route,
  read: item.read,
  timestamp:
    item.minsAgo < 120
      ? subMinutes(NOW, item.minsAgo).toISOString()
      : item.minsAgo < 1440
        ? subHours(NOW, Math.round(item.minsAgo / 60)).toISOString()
        : subDays(NOW, Math.round(item.minsAgo / 1440)).toISOString(),
}));
