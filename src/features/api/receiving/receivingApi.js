import { sedarApi } from "..";
import dashboardApi from "../usermanagement/dashboardApi";

const receivingApi = sedarApi
  .enhanceEndpoints({ addTagTypes: ["receiving"] })
  .injectEndpoints({
    endpoints: (build) => ({
      getReceiverTasks: build.query({
        query: (params = {}) => {
          const {
            pagination = 1,
            page = 1,
            per_page = 10,
            status = "active",
            search,
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();
          queryParams.append("pagination", pagination.toString());
          queryParams.append("page", page.toString());
          queryParams.append("per_page", per_page.toString());
          queryParams.append("status", status);

          if (search && search.trim() !== "") {
            queryParams.append("search", search.trim());
          }

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = `me/receiver/mrf?${queryString}`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["receiving"],
      }),

      getSingleMrf: build.query({
        query: (id) => ({
          url: `me/receiver/mrf/${id}`,
          method: "GET",
        }),
        providesTags: (result, error, id) => [
          { type: "receiving", id },
          "receiving",
        ],
      }),

      getReceiverHistory: build.query({
        query: (params = {}) => {
          const {
            pagination = 1,
            page = 1,
            per_page = 10,
            status = "active",
            search,
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();
          queryParams.append("pagination", pagination.toString());
          queryParams.append("page", page.toString());
          queryParams.append("per_page", per_page.toString());
          queryParams.append("status", status);

          if (search && search.trim() !== "") {
            queryParams.append("search", search.trim());
          }

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = `me/receiver/history?${queryString}`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["receiving"],
      }),

      getSingleFormForReceiving: build.query({
        query: (formId) => ({
          url: `me/forms-for-receiving/${formId}`,
          method: "GET",
        }),
        providesTags: (result, error, formId) => [
          { type: "receiving", id: formId },
          "receiving",
        ],
      }),

      getHireOptions: build.query({
        query: ({ id, hire_type, search } = {}) => {
          const queryParams = new URLSearchParams();

          if (hire_type) {
            queryParams.append("hire_type", hire_type);
          }

          if (search && search.trim() !== "") {
            queryParams.append("search", search.trim());
          }

          const queryString = queryParams.toString();
          const url = `me/receiver/mrf/${id}/hire-options${
            queryString ? `?${queryString}` : ""
          }`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: (result, error, { id }) => [
          { type: "receiving", id },
          "receiving",
        ],
      }),

      receiveSubmission: build.mutation({
        query: ({
          id,
          comments,
          reason,
          hire_type,
          employee_to_be_hired_id,
          id_number,
        }) => {
          const body = {
            comments,
            reason,
            ...(hire_type ? { hire_type } : {}),
            ...(employee_to_be_hired_id ? { employee_to_be_hired_id } : {}),
            ...(id_number ? { id_number } : {}),
          };
          return {
            url: `submissions/${id}/receive`,
            method: "POST",
            body,
          };
        },
        invalidatesTags: (result, error, { id }) => [
          { type: "receiving", id },
          "receiving",
        ],
        async onQueryStarted(arg, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"]),
            );
          } catch {}
        },
      }),

      returnSubmission: build.mutation({
        query: ({ id, comments, reason }) => ({
          url: `submissions/${id}/return`,
          method: "POST",
          body: {
            comments,
            reason,
          },
        }),
        invalidatesTags: (result, error, { id }) => [
          { type: "receiving", id },
          "receiving",
        ],
        async onQueryStarted(arg, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"]),
            );
          } catch {}
        },
      }),

      // HR cancels a received MRF (concern 12). 200 returns the same body as
      // GET me/receiver/mrf/{id}, so the open window shows it right away.
      cancelReceivedMrf: build.mutation({
        query: ({ id, reason }) => ({
          url: `me/receiver/mrf/${id}/cancel`,
          method: "POST",
          body: { reason },
        }),
        async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
            dispatch(
              receivingApi.util.upsertQueryData("getSingleMrf", id, data),
            );
            // Lists (received / history) show the new state too.
            dispatch(receivingApi.util.invalidateTags(["receiving"]));
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"]),
            );
          } catch {}
        },
      }),
    }),
  });

export const {
  useGetReceiverTasksQuery,
  useGetSingleMrfQuery,
  useGetReceiverHistoryQuery,
  useGetSingleFormForReceivingQuery,
  useGetHireOptionsQuery,
  useReceiveSubmissionMutation,
  useReturnSubmissionMutation,
  useCancelReceivedMrfMutation,
} = receivingApi;

export default receivingApi;
