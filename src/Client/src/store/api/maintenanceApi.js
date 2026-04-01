import { api } from '../api';

export const maintenanceApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMaintenanceRequests: builder.query({
      query: (params) => ({
        url: '/maintenance',
        params,
      }),
      providesTags: ['Maintenance'],
    }),
    getMaintenanceRequest: builder.query({
      query: (id) => `/maintenance/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Maintenance', id }],
    }),
    createMaintenanceRequest: builder.mutation({
      query: (requestData) => ({
        url: '/maintenance',
        method: 'POST',
        body: requestData,
      }),
      invalidatesTags: ['Maintenance', 'Dashboard'],
    }),
    updateMaintenanceRequest: builder.mutation({
      query: ({ id, requestData }) => ({
        url: `/maintenance/${id}`,
        method: 'PUT',
        body: requestData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Maintenance', id },
        'Maintenance',
        'Dashboard',
      ],
    }),
    deleteMaintenanceRequest: builder.mutation({
      query: (id) => ({
        url: `/maintenance/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Maintenance', 'Dashboard'],
    }),
  }),
});

export const {
  useGetMaintenanceRequestsQuery,
  useGetMaintenanceRequestQuery,
  useCreateMaintenanceRequestMutation,
  useUpdateMaintenanceRequestMutation,
  useDeleteMaintenanceRequestMutation,
} = maintenanceApi;