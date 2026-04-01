import { api } from '../api';

export const dashboardApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardMetrics: builder.query({
      query: () => '/dashboard/metrics',
      providesTags: ['Dashboard'],
    }),
    getSystemLogs: builder.query({
      query: (params) => ({
        url: '/dashboard/logs',
        params,
      }),
      providesTags: ['Dashboard'],
    }),
    getLeaseAlerts: builder.query({
      query: () => '/dashboard/lease-alerts',
      providesTags: ['Dashboard'],
    }),
  }),
});

export const {
  useGetDashboardMetricsQuery,
  useGetSystemLogsQuery,
  useGetLeaseAlertsQuery,
} = dashboardApi;