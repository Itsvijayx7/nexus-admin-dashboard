import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getSeededUsers,
  fetchUsers,
  createUser,
  updateUser,
  deleteUsers,
} from '../../services/usersService';
import { INITIAL_USERS } from '../../data/mockUsers';
import { writeStorage, STORAGE_KEYS } from '../../utils/storage';

export const loadUsers = createAsyncThunk('users/load', async () => {
  return fetchUsers();
});

export const addUserAsync = createAsyncThunk(
  'users/add',
  async (payload, { getState }) => {
    const current = getState().users.items;
    return createUser(payload, current);
  }
);

export const updateUserAsync = createAsyncThunk(
  'users/update',
  async ({ id, updates }, { getState }) => {
    const current = getState().users.items;
    return updateUser(id, updates, current);
  }
);

export const deleteUsersAsync = createAsyncThunk(
  'users/delete',
  async (ids, { getState }) => {
    const current = getState().users.items;
    return deleteUsers(ids, current);
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    items: getSeededUsers(),
    loading: false,
    mutating: false,
    error: null,
  },
  reducers: {
    resetUsers(state) {
      state.items = INITIAL_USERS;
      writeStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || 'Failed to load users';
      })
      .addCase(addUserAsync.pending, (state) => {
        state.mutating = true;
      })
      .addCase(addUserAsync.fulfilled, (state, action) => {
        state.mutating = false;
        if (action.payload) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(addUserAsync.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.error?.message || 'Failed to create user';
      })
      .addCase(updateUserAsync.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.items.findIndex((u) => u.id === action.payload.id);
          if (idx !== -1) state.items[idx] = action.payload;
        }
      })
      .addCase(deleteUsersAsync.fulfilled, (state, action) => {
        const deletedSet = new Set(action.payload);
        state.items = state.items.filter((u) => !deletedSet.has(u.id));
      });
  },
});

export const { resetUsers } = usersSlice.actions;
export default usersSlice.reducer;
