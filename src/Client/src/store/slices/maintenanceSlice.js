import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  requests: [],
  currentRequest: null,
  loading: false,
  error: null,
  filters: {
    status: '',
    priority: '',
    assignedTo: '',
    page: 1,
    limit: 20,
  },
  pagination: {
    total: 0,
    page: 1,
    totalPages: 0,
  },
};

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setRequests: (state, action) => {
      state.requests = action.payload.requests;
      state.pagination = action.payload.pagination;
      state.loading = false;
      state.error = null;
    },
    setCurrentRequest: (state, action) => {
      state.currentRequest = action.payload;
    },
    clearCurrentRequest: (state) => {
      state.currentRequest = null;
    },
    addRequest: (state, action) => {
      state.requests.unshift(action.payload);
    },
    updateRequest: (state, action) => {
      const index = state.requests.findIndex((r) => r._id === action.payload._id);
      if (index !== -1) {
        state.requests[index] = action.payload;
      }
      if (state.currentRequest?._id === action.payload._id) {
        state.currentRequest = action.payload;
      }
    },
    removeRequest: (state, action) => {
      state.requests = state.requests.filter((r) => r._id !== action.payload);
      if (state.currentRequest?._id === action.payload) {
        state.currentRequest = null;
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
  setRequests,
  setCurrentRequest,
  clearCurrentRequest,
  addRequest,
  updateRequest,
  removeRequest,
  setFilters,
  resetFilters,
} = maintenanceSlice.actions;

export default maintenanceSlice.reducer;