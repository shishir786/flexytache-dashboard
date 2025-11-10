import { baseApi } from "./baseApi";

export const trustedCompanyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // create a trusted company
    createTrustedCompany: builder.mutation({
      query: (body) => ({
        url: "/trusted-companies",
        method: "POST",
        body,
      }),
      invalidatesTags: ["TrustedCompanies"],
    }),
    // list trusted companies (with pagination)
    getTrustedCompanies: builder.query({
      query: ({ page = 1, limit = 20 } = {}) => ({
        url: "/trusted-companies",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["TrustedCompanies"],
    }),

    // delete trusted company by id
    deleteTrustedCompany: builder.mutation({
      query: (id) => ({
        url: `/trusted-companies/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["TrustedCompanies"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateTrustedCompanyMutation,
  useDeleteTrustedCompanyMutation,
  useGetTrustedCompaniesQuery,
} = trustedCompanyApi;
