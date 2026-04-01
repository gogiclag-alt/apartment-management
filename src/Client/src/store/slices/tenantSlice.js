import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tenants: [],
  currentTenant: null,
  loading: false,
  error: null,
  filters: {
    status: null,
    apartment: '',
    page: 1,
    limit: 20,
  },
  pagination: {
    total: 0,
    page: 1,
    totalPages: 0,
  },
};

const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setTenants: (state, action) => {
      state.tenants = action.payload.tenants;
      state.pagination = action.payload.pagination;
      state.loading = false;
      state.error = null;
    },
    setCurrentTenant: (state, action) => {
      state.currentTenant = action.payload;
    },
    clearCurrentTenant: (state) => {
      state.currentTenant = null;
    },
    addTenant: (state, action) => {
      state.tenants.unshift(action.payload);
    },
    updateTenant: (state, action) => {
      const index = state.tenants.findIndex((t) => t._id === action.payload._id);
      if (index !== -1) {
        state.tenants[index] = action.payload;
      }
      if (state.currentTenant?._id === action.payload._id) {
        state.currentTenant = action.payload;
      }
    },
    removeTenant: (state, action) => {
      state.tenants = state.tenants.filter((t) => t._id !== action.payload);
      if (state.currentTenant?._id === action.payload) {
        state.currentTenant = null;
      }
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload, page: 1 };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
});

export const {
  setLoading,
  setError,
  setTenants,
  setCurrentTenant,
  clearCurrentTenant,
  addTenant,
  updateTenant,
  removeTenant,
  setFilters,
  resetFilters,
} = tenantSlice.actions;

export default tenantSlice.reducer;