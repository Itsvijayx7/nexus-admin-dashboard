import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getSeededOrders,
  fetchOrders,
  updateOrderStatus,
} from '../../services/ordersService';
import { INITIAL_ORDERS } from '../../data/mockOrders';
import { writeStorage, STORAGE_KEYS } from '../../utils/storage';

export const loadOrders = createAsyncThunk('orders/load', async () => {
  return fetchOrders();
});

export const updateOrderStatusAsync = createAsyncThunk(
  'orders/updateStatus',
  async ({ orderId, status }, { getState }) => {
    const current = getState().orders.items;
    return updateOrderStatus(orderId, status, current);
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    items: getSeededOrders(),
    loading: false,
    error: null,
  },
  reducers: {
    resetOrders(state) {
      state.items = INITIAL_ORDERS;
      writeStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || 'Failed to load orders';
      })
      .addCase(updateOrderStatusAsync.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.items.findIndex((o) => o.id === action.payload.id);
          if (idx !== -1) state.items[idx] = action.payload;
        }
      });
  },
});

export const { resetOrders } = ordersSlice.actions;
export default ordersSlice.reducer;
