import { api } from '../api';

export const apartmentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getApartments: builder.query({
      query: (params) => ({
        url: '/apartments',
        params,
      }),
      providesTags: ['Apartment'],
    }),
    getApartment: builder.query({
      query: (id) => `/apartments/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Apartment', id }],
    }),
    createApartment: builder.mutation({
      query: (formData) => {
        const headers = { 'Content-Type': 'multipart/form-data' };
        return {
          url: '/apartments',
          method: 'POST',
          body: formData,
          headers,
        };
      },
      invalidatesTags: ['Apartment', 'Dashboard'],
    }),
    updateApartment: builder.mutation({
      query: ({ id, formData }) => {
        const headers = { 'Content-Type': 'multipart/form-data' };
        return {
          url: `/apartments/${id}`,
          method: 'PUT',
          body: formData,
          headers,
        };
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Apartment', id },
        'Apartment',
        'Dashboard',
      ],
    }),
    deleteApartment: builder.mutation({
      query: (id) => ({
        url: `/apartments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Apartment', 'Dashboard'],
    }),
    uploadApartmentPhoto: builder.mutation({
      query: ({ apartmentId, formData }) => {
        const headers = { 'Content-Type': 'multipart/form-data' };
        return {
          url: `/apartments/${apartmentId}/photos`,
          method: 'POST',
          body: formData,
          headers,
        };
      },
      invalidatesTags: (_result, _error, { apartmentId }) => [
        { type: 'Apartment', id: apartmentId },
      ],
    }),
    deleteApartmentPhoto: builder.mutation({
      query: ({ apartmentId, photoId }) => ({
        url: `/apartments/${apartmentId}/photos/${photoId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { apartmentId }) => [
        { type: 'Apartment', id: apartmentId },
      ],
    }),
  }),
});

export const {
  useGetApartmentsQuery,
  useGetApartmentQuery,
  useCreateApartmentMutation,
  useUpdateApartmentMutation,
  useDeleteApartmentMutation,
  useUploadApartmentPhotoMutation,
  useDeleteApartmentPhotoMutation,
} = apartmentApi;