import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getSeededTransactions,
  fetchTransactions,
  updateTransactionStatus,
} from '../../services/transactionsService';
import { INITIAL_TRANSACTIONS } from '../../data/mockTransactions';
import { writeStorage, STORAGE_KEYS } from '../../utils/storage';

export const loadTransactions = createAsyncThunk('transactions/load', async () => {
  return fetchTransactions();
});

export const updateTransactionStatusAsync = createAsyncThunk(
  'transactions/updateStatus',
  async ({ id, status }, { getState }) => {
    const current = getState().transactions.items;
    return updateTransactionStatus(id, status, current);
  }
);

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: getSeededTransactions(),
    loading: false,
    error: null,
  },
  reducers: {
    resetTransactions(state) {
      state.items = INITIAL_TRANSACTIONS;
      writeStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || 'Failed to load transactions';
      })
      .addCase(updateTransactionStatusAsync.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.items.findIndex((t) => t.id === action.payload.id);
          if (idx !== -1) state.items[idx] = action.payload;
        }
      });
  },
});

export const { resetTransactions } = transactionsSlice.actions;
export default transactionsSlice.reducer;
