import { simulateAsync } from './apiClient';
import { INITIAL_ORDERS, rebuildOrderTimeline } from '../data/mockOrders';
import { readStorage, writeStorage, STORAGE_KEYS } from '../utils/storage';

export function getSeededOrders() {
  return readStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
}

export async function fetchOrders() {
  return simulateAsync(() => getSeededOrders(), 90);
}

export async function updateOrderStatus(orderId, newStatus, currentOrders) {
  return simulateAsync(() => {
    let updatedOrder = null;
    const nextList = currentOrders.map((order) => {
      if (order.id !== orderId) return order;
      const paymentStatus =
        newStatus === 'Cancelled'
          ? 'Refunded'
          : order.paymentStatus === 'Refunded'
            ? 'Paid'
            : order.paymentStatus;
      updatedOrder = {
        ...order,
        status: newStatus,
        paymentStatus,
        trackingNumber:
          newStatus === 'Pending' || newStatus === 'Cancelled'
            ? order.trackingNumber
            : order.trackingNumber || `NXTRK${Math.floor(840300 + Math.random() * 5000)}`,
        timeline: rebuildOrderTimeline(order, newStatus),
      };
      return updatedOrder;
    });
    writeStorage(STORAGE_KEYS.ORDERS, nextList);
    return updatedOrder;
  }, 100);
}
