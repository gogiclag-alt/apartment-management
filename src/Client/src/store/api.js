import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { storage } from '../utils/storage';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = storage.getToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
    credentials: 'include',
  }),
  tagTypes: [
    'Auth',
    'Apartment',
    'Tenant',
    'Maintenance',
    'User',
    'Dashboard',
  ],
  endpoints: () => ({}), // Will be defined in separate files
});

export const { useMutation, useQuery, util } = api;