import { subDays, subHours } from 'date-fns';
import { INITIAL_USERS } from './mockUsers';
import { INITIAL_PRODUCTS } from './mockProducts';

const NOW = new Date();
const CUSTOMERS = INITIAL_USERS.filter((u) => u.role === 'Customer');

const ORDER_STATUSES = ['Delivered', 'Shipped', 'Processing', 'Pending', 'Cancelled'];
const PAYMENT_METHODS = ['Credit Card', 'Stripe', 'PayPal', 'Apple Pay', 'Wire Transfer'];

const SHIPPING_ADDRESSES = [
  '548 Market St, Suite 400, San Francisco, CA 94104',
  '350 Fifth Ave, Fl 21, New York, NY 10118',
  '401 Congress Ave, Austin, TX 78701',
  '1201 Third Ave, Seattle, WA 98101',
  '233 S Wacker Dr, Chicago, IL 60606',
  '800 Boylston St, Boston, MA 02199',
  '181 Bay St, Toronto, ON M5J 2T3',
  '22 Bishopsgate, London EC2N 4BQ, UK',
];

function buildTimeline(status, orderDate) {
  const placedAt = orderDate.toISOString();
  const confirmedAt = new Date(orderDate.getTime() + 1000 * 60 * 35).toISOString();
  const packedAt = new Date(orderDate.getTime() + 1000 * 60 * 60 * 5).toISOString();
  const shippedAt = new Date(orderDate.getTime() + 1000 * 60 * 60 * 18).toISOString();
  const deliveredAt = new Date(orderDate.getTime() + 1000 * 60 * 60 * 52).toISOString();

  if (status === 'Cancelled') {
    return [
      { step: 'Order Placed', description: 'Order submitted via Nexus Checkout', timestamp: placedAt, completed: true },
      { step: 'Cancelled', description: 'Order cancelled and authorization voided', timestamp: confirmedAt, completed: true, cancelled: true },
    ];
  }

  return [
    { step: 'Order Placed', description: 'Order submitted and verified', timestamp: placedAt, completed: true },
    { step: 'Payment Confirmed', description: 'Payment cleared via gateway', timestamp: confirmedAt, completed: status !== 'Pending' },
    { step: 'Processing & Packed', description: 'Inventory allocated and packed at warehouse', timestamp: packedAt, completed: ['Processing', 'Shipped', 'Delivered'].includes(status) },
    { step: 'In Transit', description: 'Handed to priority courier with tracking', timestamp: shippedAt, completed: ['Shipped', 'Delivered'].includes(status) },
    { step: 'Delivered', description: 'Signed and confirmed by recipient', timestamp: deliveredAt, completed: status === 'Delivered' },
  ];
}

export const INITIAL_ORDERS = Array.from({ length: 68 }, (_, idx) => {
  const num = idx + 1;
  const id = `ORD-${String(9000 + num)}`;
  const customer = CUSTOMERS[idx % CUSTOMERS.length];

  // Spread dates realistically: first 8 within last 24h-48h, next 14 within 7d, next 20 within 30d, rest up to 175d
  let orderDate;
  if (idx < 6) {
    orderDate = subHours(NOW, idx * 3 + 1);
  } else if (idx < 18) {
    orderDate = subDays(NOW, 1 + (idx % 6));
  } else if (idx < 40) {
    orderDate = subDays(NOW, 7 + ((idx * 2) % 23));
  } else if (idx < 56) {
    orderDate = subDays(NOW, 31 + ((idx * 5) % 58));
  } else {
    orderDate = subDays(NOW, 90 + ((idx * 7) % 85));
  }

  // Realistic status distribution weighted by age
  let status;
  if (idx < 5) {
    status = idx % 2 === 0 ? 'Pending' : 'Processing';
  } else if (idx < 14) {
    status = ['Processing', 'Shipped', 'Pending', 'Delivered'][idx % 4];
  } else if (idx % 13 === 0) {
    status = 'Cancelled';
  } else if (idx < 24) {
    status = idx % 3 === 0 ? 'Shipped' : 'Delivered';
  } else {
    status = ORDER_STATUSES[idx % 2 === 0 ? 0 : idx % 5 === 0 ? 4 : 0];
  }

  const itemCount = (idx % 3) + 1;
  const items = Array.from({ length: itemCount }, (__, itemIdx) => {
    const prod = INITIAL_PRODUCTS[(idx * 3 + itemIdx * 5) % INITIAL_PRODUCTS.length];
    const quantity = ((idx + itemIdx) % 2) + 1;
    return {
      productId: prod.id,
      productName: prod.name,
      category: prod.category,
      image: prod.image,
      unitPrice: prod.price,
      quantity,
      subtotal: prod.price * quantity,
    };
  });

  const subtotal = items.reduce((sum, it) => sum + it.subtotal, 0);
  const tax = Number((subtotal * 0.08).toFixed(2));
  const shipping = subtotal >= 500 ? 0 : 18;
  const totalAmount = Number((subtotal + tax + shipping).toFixed(2));

  let paymentStatus = 'Paid';
  if (status === 'Cancelled') paymentStatus = 'Refunded';
  else if (status === 'Pending' && idx % 2 === 0) paymentStatus = 'Pending';

  return {
    id,
    customerId: customer.id,
    customerName: customer.fullName,
    customerEmail: customer.email,
    customerAvatar: customer.avatar,
    shippingAddress: SHIPPING_ADDRESSES[idx % SHIPPING_ADDRESSES.length],
    paymentMethod: PAYMENT_METHODS[idx % PAYMENT_METHODS.length],
    paymentStatus,
    status,
    items,
    subtotal,
    tax,
    shipping,
    totalAmount,
    trackingNumber: status === 'Pending' || status === 'Cancelled' ? null : `NXTRK${840200 + num}`,
    orderDate: orderDate.toISOString(),
    timeline: buildTimeline(status, orderDate),
  };
});

export function rebuildOrderTimeline(order, newStatus) {
  return buildTimeline(newStatus, new Date(order.orderDate));
}
