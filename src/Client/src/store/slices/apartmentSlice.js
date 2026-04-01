import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  apartments: [],
  currentApartment: null,
  loading: false,
  error: null,
  filters: {
    city: '',
    minPrice: null,
    maxPrice: null,
    available: null,
    page: 1,
    limit: 20,
  },
  pagination: {
    total: 0,
    page: 1,
    totalPages: 0,
  },
};

const apartmentSlice = createSlice({
  name: 'apartment',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setApartments: (state, action) => {
      state.apartments = action.payload.apartments;
      state.pagination = action.payload.pagination;
      state.loading = false;
      state.error = null;
    },
    setCurrentApartment: (state, action) => {
      state.currentApartment = action.payload;
    },
    clearCurrentApartment: (state) => {
      state.currentApartment = null;
    },
    addApartment: (state, action) => {
      state.apartments.unshift(action.payload);
    },
    updateApartment: (state, action) => {
      const index = state.apartments.findIndex((a) => a._id === action.payload._id);
      if (index !== -1) {
        state.apartments[index] = action.payload;
      }
      if (state.currentApartment?._id === action.payload._id) {
        state.currentApartment = action.payload;
      }
    },
    removeApartment: (state, action) => {
      state.apartments = state.apartments.filter((a) => a._id !== action.payload);
      if (state.currentApartment?._id === action.payload) {
        state.currentApartment = null;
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
  setApartments,
  setCurrentApartment,
  clearCurrentApartment,
  addApartment,
  updateApartment,
  removeApartment,
  setFilters,
  resetFilters,
} = apartmentSlice.actions;

export default apartmentSlice.reducer;