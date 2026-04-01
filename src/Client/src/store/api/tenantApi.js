import { api } from '../api';

export const tenantApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getTenants: builder.query({
      query: (params) => ({
        url: '/tenants',
        params,
      }),
      providesTags: ['Tenant'],
    }),
    getTenant: builder.query({
      query: (id) => `/tenants/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Tenant', id }],
    }),
    createTenant: builder.mutation({
      query: (tenantData) => ({
        url: '/tenants',
        method: 'POST',
        body: tenantData,
      }),
      invalidatesTags: ['Tenant', 'Dashboard'],
    }),
    updateTenant: builder.mutation({
      query: ({ id, tenantData }) => ({
        url: `/tenants/${id}`,
        method: 'PUT',
        body: tenantData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Tenant', id },
        'Tenant',
        'Dashboard',
      ],
    }),
    deleteTenant: builder.mutation({
      query: (id) => ({
        url: `/tenants/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tenant', 'Dashboard'],
    }),
  }),
});

export const {
  useGetTenantsQuery,
  useGetTenantQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useDeleteTenantMutation,
} = tenantApi;