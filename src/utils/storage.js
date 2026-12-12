const STORAGE_KEYS = {
  USERS: 'nexus_admin_users_v1',
  PRODUCTS: 'nexus_admin_products_v1',
  ORDERS: 'nexus_admin_orders_v1',
  TRANSACTIONS: 'nexus_admin_transactions_v1',
  NOTIFICATIONS: 'nexus_admin_notifications_v1',
  MESSAGES: 'nexus_admin_messages_v1',
  SETTINGS: 'nexus_admin_settings_v1',
  TICKETS: 'nexus_admin_tickets_v1',
};

const memoryCache = new Map();

export function readStorage(key, fallback) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    // Detach any Immer Draft proxies or shared references before caching/persisting
    const serialized = JSON.stringify(value);
    const plainSnapshot = JSON.parse(serialized);
    memoryCache.set(key, plainSnapshot);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, serialized);
    }
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearAllNexusStorage() {
  memoryCache.clear();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      Object.values(STORAGE_KEYS).forEach((key) => {
        window.localStorage.removeItem(key);
      });
    }
  } catch {
    // Ignore
  }
}

export { STORAGE_KEYS };
