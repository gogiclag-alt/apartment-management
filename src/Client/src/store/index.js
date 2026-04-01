import { configureStore } from '@reduxjs/toolkit';
import { api } from './api';
import authReducer from './slices/authSlice';
import apartmentReducer from './slices/apartmentSlice';
import tenantReducer from './slices/tenantSlice';
import maintenanceReducer from './slices/maintenanceSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
    apartment: apartmentReducer,
    tenant: tenantReducer,
    maintenance: maintenanceReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }).concat(api.middleware),
  devTools: import.meta.env.MODE === 'development',
});