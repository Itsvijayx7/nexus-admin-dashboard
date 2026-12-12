import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getSeededProducts,
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/productsService';
import { INITIAL_PRODUCTS } from '../../data/mockProducts';
import { writeStorage, STORAGE_KEYS } from '../../utils/storage';

export const loadProducts = createAsyncThunk('products/load', async () => {
  return fetchProducts();
});

export const addProductAsync = createAsyncThunk(
  'products/add',
  async (payload, { getState }) => {
    const current = getState().products.items;
    return createProduct(payload, current);
  }
);

export const updateProductAsync = createAsyncThunk(
  'products/update',
  async ({ id, updates }, { getState }) => {
    const current = getState().products.items;
    return updateProduct(id, updates, current);
  }
);

export const deleteProductAsync = createAsyncThunk(
  'products/delete',
  async (id, { getState }) => {
    const current = getState().products.items;
    return deleteProduct(id, current);
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: getSeededProducts(),
    loading: false,
    mutating: false,
    error: null,
  },
  reducers: {
    resetProducts(state) {
      state.items = INITIAL_PRODUCTS;
      writeStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || 'Failed to load products';
      })
      .addCase(addProductAsync.pending, (state) => {
        state.mutating = true;
      })
      .addCase(addProductAsync.fulfilled, (state, action) => {
        state.mutating = false;
        if (action.payload) state.items.unshift(action.payload);
      })
      .addCase(addProductAsync.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.error?.message || 'Failed to create product';
      })
      .addCase(updateProductAsync.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.items.findIndex((p) => p.id === action.payload.id);
          if (idx !== -1) state.items[idx] = action.payload;
        }
      })
      .addCase(deleteProductAsync.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      });
  },
});

export const { resetProducts } = productsSlice.actions;
export default productsSlice.reducer;
