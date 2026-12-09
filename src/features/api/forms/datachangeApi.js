import { sedarApi } from "..";
import dashboardApi from "../usermanagement/dashboardApi";

const dataChangeApi = sedarApi
  .enhanceEndpoints({
    addTagTypes: ["dataChangeSubmissions", "dataChangeOptions"],
  })
  .injectEndpoints({
    endpoints: (build) => ({
      getDataChangeSubmissions: build.query({
        query: (params = {}) => {
          const {
            pagination = true,
            page = 1,
            per_page = 10,
            status,
            approval_status,
            search,
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();

          queryParams.append("pagination", pagination.toString());
          queryParams.append("page", page.toString());
          queryParams.append("per_page", per_page.toString());

          if (status) {
            queryParams.append("status", status);
          }

          if (approval_status) {
            queryParams.append("approval_status", approval_status);
          }

          if (search && search.trim() !== "") {
            queryParams.append("search", search.trim());
          }

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = queryString
            ? `me/data-change-submissions?${queryString}`
            : "me/data-change-submissions";

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["dataChangeSubmissions"],
      }),

      getMyDataChangeSubmissions: build.query({
        query: (params = {}) => {
          const {
            pagination = 1,
            page = 1,
            per_page = 10,
            status = "active",
            approval_status = "",
            search = "",
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();

          queryParams.append("pagination", pagination.toString());
          queryParams.append("page", page.toString());
          queryParams.append("per_page", per_page.toString());
          queryParams.append("status", status);
          queryParams.append("approval_status", approval_status);
          queryParams.append("search", search);

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = `me/data-change-submissions?${queryString}`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["dataChangeSubmissions"],
      }),

      getDataChangeSubmissionDetails: build.query({
        query: (id) => ({
          url: `me/data-change-submissions/${id}`,
          method: "GET",
        }),
        providesTags: (result, error, id) => [
          { type: "dataChangeSubmissions", id },
        ],
      }),

      getDataChangeAttachment: build.query({
        query: ({ submissionId, attachmentId }) => {
          let url = `data-change-submissions/${submissionId}/attachments/${attachmentId}`;

          return {
            url,
            method: "GET",
            responseHandler: (response) => {
              if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
              }
              return response.blob();
            },
            cache: "no-cache",
          };
        },
        providesTags: (result, error, { submissionId, attachmentId }) => [
          { type: "dataChangeSubmissions", id: submissionId },
          { type: "attachment", id: `${submissionId}-${attachmentId}` },
        ],
      }),

      getDataChangeNotice: build.query({
        query: (id) => ({
          url: `data-change/${id}/notice`,
          method: "GET",
        }),
        providesTags: (result, error, id) => [
          { type: "dataChangeSubmissions", id },
        ],
      }),

      getAllDataChangeOptions: build.query({
        query: (params = {}) => {
          const {
            pagination = true,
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
          const url = `employees/data-change-options?${queryString}`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["dataChangeOptions"],
      }),

      getAllDataChangeEmployee: build.query({
        query: (params = {}) => {
          const {
            pagination = true,
            page = 1,
            per_page = 10,
            status,
            approval_status,
            search,
            employee_id,
            employee_id_to_include,
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();

          queryParams.append("pagination", pagination.toString());
          queryParams.append("page", page.toString());
          queryParams.append("per_page", per_page.toString());

          if (status) {
            queryParams.append("status", status);
          }

          if (approval_status) {
            queryParams.append("approval_status", approval_status);
          }

          if (search && search.trim() !== "") {
            queryParams.append("search", search.trim());
          }

          if (employee_id_to_include) {
            queryParams.append(
              "employee_id_to_include",
              employee_id_to_include.toString()
            );
          } else if (employee_id) {
            queryParams.append("employee_id", employee_id.toString());
          }

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = `employees/data-change?${queryString}`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["dataChangeSubmissions"],
      }),

      exportSubmissions: build.query({
        query: (params = {}) => {
          const {
            form_code = "data-change",
            start_date,
            end_date,
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();

          queryParams.append("form_code", form_code);

          if (start_date) {
            queryParams.append("start_date", start_date);
          }

          if (end_date) {
            queryParams.append("end_date", end_date);
          }

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = queryString
            ? `reports/submissions/export?${queryString}`
            : "reports/submissions/export";

          return {
            url,
            method: "GET",
            responseHandler: (response) => response.blob(),
          };
        },
      }),

      createDataChangeSubmission: build.mutation({
        query: (body) => ({
          url: "form-submissions",
          method: "POST",
          body,
        }),
        invalidatesTags: ["dataChangeSubmissions"],
        async onQueryStarted(arg, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"])
            );
          } catch  {}
        },
      }),

      // Concern 17: pick a position, get all its employees.
      getReevaluationPositions: build.query({
        query: () => ({ url: "positions/manpower-options?pagination=none" }),
        providesTags: ["dataChangeOptions"],
      }),

      getReevaluationEmployees: build.query({
        query: (positionId) => ({
          url: `positions/${positionId}/employees?pagination=none`,
        }),
        providesTags: ["dataChangeSubmissions"],
      }),

      // Its own name: two other files both define "getAllJobLevels".
      getReevaluationJobLevels: build.query({
        query: () => ({ url: "job-levels?pagination=none&status=active" }),
        providesTags: ["dataChangeOptions"],
      }),

      // One data change per ticked employee, all or nothing (B37).
      createReevaluation: build.mutation({
        query: (body) => ({
          url: "form-submissions/re-evaluation",
          method: "POST",
          body,
        }),
        invalidatesTags: ["dataChangeSubmissions"],
        async onQueryStarted(arg, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"])
            );
          } catch (err) {}
        },
      }),

      updateDataChangeSubmission: build.mutation({
        query: ({ id, data }) => {
          let body = data;

          if (body instanceof FormData) {
            body.append("_method", "PATCH");
          } else {
            const formData = new FormData();
            formData.append("_method", "PATCH");
            Object.keys(body).forEach((key) => {
              formData.append(key, body[key]);
            });
            body = formData;
          }

          return {
            url: `form-submissions/${id}`,
            method: "POST",
            body,
          };
        },
        invalidatesTags: ["dataChangeSubmissions"],
        async onQueryStarted(arg, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"])
            );
          } catch  {}
        },
      }),

      resubmitDataChangeSubmission: build.mutation({
        query: (id) => ({
          url: `form-submissions/${id}/resubmit`,
          method: "POST",
        }),
        invalidatesTags: ["dataChangeSubmissions"],
        async onQueryStarted(arg, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(
              dashboardApi.util.invalidateTags(["Dashboard", "Notifications"])
            );
          } catch  {}
        },
      }),
    }),
  });

export const {
  useGetDataChangeSubmissionsQuery,
  useLazyGetDataChangeSubmissionsQuery,
  useGetMyDataChangeSubmissionsQuery,
  useLazyGetMyDataChangeSubmissionsQuery,
  useGetDataChangeSubmissionDetailsQuery,
  useLazyGetDataChangeSubmissionDetailsQuery,
  useGetDataChangeAttachmentQuery,
  useLazyGetDataChangeAttachmentQuery,
  useGetDataChangeNoticeQuery,
  useLazyGetDataChangeNoticeQuery,
  useLazyGetAllDataChangeOptionsQuery,
  useGetAllDataChangeEmployeeQuery,
  useLazyGetAllDataChangeEmployeeQuery,
  useExportSubmissionsQuery,
  useLazyExportSubmissionsQuery,
  useCreateDataChangeSubmissionMutation,
  useUpdateDataChangeSubmissionMutation,
  useResubmitDataChangeSubmissionMutation,
  useGetReevaluationPositionsQuery,
  useGetReevaluationEmployeesQuery,
  useGetReevaluationJobLevelsQuery,
  useCreateReevaluationMutation,
} = dataChangeApi;

export default dataChangeApi;
