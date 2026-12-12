import { configureStore } from '@reduxjs/toolkit';
import uiReducer, { getInitialUiState } from './slices/uiSlice';
import usersReducer from './slices/usersSlice';
import productsReducer from './slices/productsSlice';
import ordersReducer from './slices/ordersSlice';
import transactionsReducer from './slices/transactionsSlice';
import notificationsReducer from './slices/notificationsSlice';
import messagesReducer from './slices/messagesSlice';
import { getSeededUsers } from '../services/usersService';
import { getSeededProducts } from '../services/productsService';
import { getSeededOrders } from '../services/ordersService';
import { getSeededTransactions } from '../services/transactionsService';
import {
  getSeededNotifications,
  getSeededConversations,
} from '../services/communicationService';

function readHydratedState() {
  const conversations = getSeededConversations();
  return {
    ui: getInitialUiState(),
    users: {
      items: getSeededUsers(),
      loading: false,
      mutating: false,
      error: null,
    },
    products: {
      items: getSeededProducts(),
      loading: false,
      mutating: false,
      error: null,
    },
    orders: {
      items: getSeededOrders(),
      loading: false,
      error: null,
    },
    transactions: {
      items: getSeededTransactions(),
      loading: false,
      error: null,
    },
    notifications: {
      items: getSeededNotifications(),
    },
    messages: {
      conversations,
      activeConversationId: conversations[0]?.id || null,
    },
  };
}

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      ui: uiReducer,
      users: usersReducer,
      products: productsReducer,
      orders: ordersReducer,
      transactions: transactionsReducer,
      notifications: notificationsReducer,
      messages: messagesReducer,
    },
    preloadedState: preloadedState || readHydratedState(),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          warnAfter: 128,
        },
      }),
  });
}

export const store = createAppStore();
