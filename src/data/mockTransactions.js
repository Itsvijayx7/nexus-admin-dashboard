import { INITIAL_ORDERS } from './mockOrders';

export const PAYMENT_METHODS = [
  'Credit Card',
  'Stripe',
  'PayPal',
  'Apple Pay',
  'Wire Transfer',
];

export const INITIAL_TRANSACTIONS = INITIAL_ORDERS.slice(0, 62).map((order, idx) => {
  const num = idx + 1;
  let status = 'Successful';
  if (order.status === 'Cancelled' || order.paymentStatus === 'Refunded') {
    status = 'Refunded';
  } else if (order.paymentStatus === 'Pending') {
    status = 'Pending';
  } else if (idx % 17 === 0) {
    status = 'Failed';
  }

  return {
    id: `TXN-${String(54000 + num)}`,
    orderId: order.id,
    customerId: order.customerId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerAvatar: order.customerAvatar,
    paymentMethod: order.paymentMethod,
    cardLast4:
      order.paymentMethod === 'Credit Card' || order.paymentMethod === 'Stripe'
        ? String(4100 + ((idx * 139) % 5800))
        : null,
    amount: order.totalAmount,
    fee: Number((order.totalAmount * 0.029 + 0.3).toFixed(2)),
    currency: 'USD',
    status,
    date: order.orderDate,
    reference: `ch_3Nx${String(89000 + idx * 17)}`,
  };
});
