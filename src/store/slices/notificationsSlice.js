import { createSlice } from '@reduxjs/toolkit';
import {
  getSeededNotifications,
  persistNotifications,
} from '../../services/communicationService';
import { INITIAL_NOTIFICATIONS } from '../../data/mockNotifications';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: getSeededNotifications(),
  },
  reducers: {
    markNotificationRead(state, action) {
      const target = state.items.find((n) => n.id === action.payload);
      if (target) {
        target.read = true;
        persistNotifications(state.items);
      }
    },
    markAllNotificationsRead(state) {
      state.items.forEach((n) => {
        n.read = true;
      });
      persistNotifications(state.items);
    },
    deleteNotification(state, action) {
      state.items = state.items.filter((n) => n.id !== action.payload);
      persistNotifications(state.items);
    },
    addNotification(state, action) {
      const next = {
        id: `NTF-${Date.now().toString().slice(-4)}`,
        read: false,
        timestamp: new Date().toISOString(),
        route: '/',
        type: 'system',
        ...action.payload,
      };
      state.items.unshift(next);
      persistNotifications(state.items);
    },
    resetNotifications(state) {
      state.items = INITIAL_NOTIFICATIONS;
      persistNotifications(INITIAL_NOTIFICATIONS);
    },
  },
});

export const {
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  addNotification,
  resetNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
