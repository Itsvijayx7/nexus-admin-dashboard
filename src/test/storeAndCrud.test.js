import { describe, it, expect, beforeEach } from 'vitest';
import { createAppStore } from '../store';
import {
  addUserAsync,
  updateUserAsync,
  deleteUsersAsync,
} from '../store/slices/usersSlice';
import {
  addProductAsync,
  updateProductAsync,
  deleteProductAsync,
} from '../store/slices/productsSlice';
import { updateOrderStatusAsync } from '../store/slices/ordersSlice';
import {
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../store/slices/notificationsSlice';
import { sendMessage } from '../store/slices/messagesSlice';
import { clearAllNexusStorage } from '../utils/storage';

describe('Redux store CRUD & LocalStorage integration', () => {
  beforeEach(() => {
    localStorage.clear();
    clearAllNexusStorage();
  });

  it('creates, updates, and deletes users via async thunks', async () => {
    const store = createAppStore();
    const initialCount = store.getState().users.items.length;

    const addRes = await store.dispatch(
      addUserAsync({
        fullName: 'Test Admin User',
        email: 'test.admin@nexusadmin.io',
        phone: '+1 415 555 0101',
        role: 'Admin',
        status: 'Active',
        location: 'Austin, TX',
      })
    );

    const createdId = addRes.payload.id;
    expect(store.getState().users.items.length).toBe(initialCount + 1);
    expect(store.getState().users.items[0].fullName).toBe('Test Admin User');

    await store.dispatch(
      updateUserAsync({ id: createdId, updates: { status: 'Suspended' } })
    );
    const updated = store.getState().users.items.find((u) => u.id === createdId);
    expect(updated.status).toBe('Suspended');

    await store.dispatch(deleteUsersAsync([createdId]));
    expect(store.getState().users.items.length).toBe(initialCount);
  });

  it('creates, updates, and deletes products with derived stock status', async () => {
    const store = createAppStore();
    const initialCount = store.getState().products.items.length;

    const addRes = await store.dispatch(
      addProductAsync({
        name: 'Quantum Monitor Arm',
        category: 'Workspace',
        brand: 'Nexus',
        price: 299,
        stock: 5,
      })
    );

    const created = addRes.payload;
    expect(created.status).toBe('Low Stock');
    expect(store.getState().products.items.length).toBe(initialCount + 1);

    await store.dispatch(
      updateProductAsync({ id: created.id, updates: { stock: 45 } })
    );
    const updated = store
      .getState()
      .products.items.find((p) => p.id === created.id);
    expect(updated.status).toBe('In Stock');

    await store.dispatch(deleteProductAsync(created.id));
    expect(store.getState().products.items.length).toBe(initialCount);
  });

  it('updates order status and rebuilds order tracking timeline', async () => {
    const store = createAppStore();
    const firstOrder = store.getState().orders.items[0];

    await store.dispatch(
      updateOrderStatusAsync({ orderId: firstOrder.id, status: 'Delivered' })
    );

    const updated = store
      .getState()
      .orders.items.find((o) => o.id === firstOrder.id);
    expect(updated.status).toBe('Delivered');
    expect(updated.timeline.every((step) => step.completed)).toBe(true);
  });

  it('manages notifications and messages state cleanly', () => {
    const store = createAppStore();
    const firstUnread = store
      .getState()
      .notifications.items.find((n) => !n.read);

    store.dispatch(markNotificationRead(firstUnread.id));
    expect(
      store.getState().notifications.items.find((n) => n.id === firstUnread.id)
        .read
    ).toBe(true);

    store.dispatch(markAllNotificationsRead());
    expect(
      store.getState().notifications.items.every((n) => n.read)
    ).toBe(true);

    const countBefore = store.getState().notifications.items.length;
    store.dispatch(deleteNotification(firstUnread.id));
    expect(store.getState().notifications.items.length).toBe(countBefore - 1);

    const activeConvId = store.getState().messages.activeConversationId;
    const msgCountBefore = store
      .getState()
      .messages.conversations.find((c) => c.id === activeConvId).messages.length;
    store.dispatch(
      sendMessage({ conversationId: activeConvId, text: 'Order dispatched.' })
    );
    const convAfter = store
      .getState()
      .messages.conversations.find((c) => c.id === activeConvId);
    expect(convAfter.messages.length).toBe(msgCountBefore + 1);
  });
});
