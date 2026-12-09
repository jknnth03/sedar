import { sedarApi } from "..";

const mrfApi = sedarApi
  .enhanceEndpoints({
    addTagTypes: [
      "mrfSubmissions",
      "mrfPositions",
      "mrfEmployees",
      "mrfMovementSources",
      "dataChangeSubmissions",
      "daSubmissions",
    ],
  })
  .injectEndpoints({
    endpoints: (build) => ({
      getMrfSubmissions: build.query({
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
            ? `me/mrf-submissions?${queryString}`
            : "me/mrf-submissions";

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["mrfSubmissions"],
      }),

      getAllMrfSubmissions: build.query({
        query: (params = {}) => {
          const {
            search,
            status,
            approval_status,
            pagination = "false",
            ...otherParams
          } = params;

          const queryParams = new URLSearchParams();

          queryParams.append("pagination", String(pagination));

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
            ? `mrf/open?${queryString}`
            : `mrf/open?pagination=${pagination}`;

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["mrfSubmissions"],
      }),

      // Concern 14: MRFs waiting for a move (the Pending tab). A filed data
      // change / DA drops a row and a cancel brings it back, so it listens to
      // those lists' tags too.
      getPendingMoveMrfs: build.query({
        query: ({ form_type, page = 1, per_page = 10, search = "" }) => {
          const queryParams = new URLSearchParams({
            form_type,
            pagination: "1",
            page: String(page),
            per_page: String(per_page),
          });
          if (search) queryParams.append("search", search);
          return { url: `mrf/open?${queryParams.toString()}`, method: "GET" };
        },
        providesTags: [
          "mrfSubmissions",
          "dataChangeSubmissions",
          "daSubmissions",
        ],
      }),

      getSingleMrfSubmission: build.query({
        query: (mrfSubmissionId) => ({
          url: `me/mrf-submissions/${mrfSubmissionId}`,
          method: "GET",
        }),
        providesTags: (result, error, mrfSubmissionId) => [
          { type: "mrfSubmissions", id: mrfSubmissionId },
          "mrfSubmissions",
        ],
      }),

      getMrfSubmissionAttachment: build.query({
        query: (formSubmissionId) => ({
          url: `form-submissions/${formSubmissionId}/mrf-attachment`,
          method: "GET",
          responseHandler: (response) => response.blob(),
        }),
        providesTags: (result, error, formSubmissionId) => [
          { type: "mrfSubmissions", id: formSubmissionId },
          "mrfSubmissions",
        ],
      }),

      getMrfPositions: build.query({
        query: (params = {}) => {
          const { pagination = "none", ...otherParams } = params;

          const queryParams = new URLSearchParams();

          queryParams.append("pagination", pagination);

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = queryString
            ? `positions/manpower-options?${queryString}`
            : "positions/manpower-options";

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["mrfPositions"],
      }),

      getMrfEmployeeReplacement: build.query({
        query: (params = {}) => {
          const { position_id, requisition_type_id, ...otherParams } = params;

          const queryParams = new URLSearchParams();

          if (position_id) {
            queryParams.append("position_id", position_id.toString());
          }

          if (requisition_type_id) {
            queryParams.append(
              "requisition_type_id",
              requisition_type_id.toString(),
            );
          }

          Object.entries(otherParams).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = queryString
            ? `employees/replacement-options?${queryString}`
            : "employees/replacement-options";

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["mrfEmployees"],
      }),

      // Employees that can be replaced for a separation type, each with the position to fill.
      getMrfReplacementOptions: build.query({
        query: (requisitionTypeId) => ({
          url: "employees/mrf-replacement-options",
          params: {
            requisition_type_id: requisitionTypeId,
            pagination: "none",
          },
        }),
        providesTags: ["mrfEmployees"],
      }),

      // Fills the "Select Employee" dropdown for "Replacement due to Employee Movement".
      // Each item carries the moved employee, old position, new position, job level,
      // expected salary, move_status and the source_mrf_submission_id.
      getMrfMovementSources: build.query({
        query: (params = {}) => {
          const queryParams = new URLSearchParams();

          Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              queryParams.append(key, value.toString());
            }
          });

          const queryString = queryParams.toString();
          const url = queryString
            ? `mrf/movement-sources?${queryString}`
            : "mrf/movement-sources";

          return {
            url,
            method: "GET",
          };
        },
        providesTags: ["mrfMovementSources"],
      }),

      createMrfSubmission: build.mutation({
        query: (body) => ({
          url: "form-submissions",
          method: "POST",
          body,
        }),
        // A move can only have one MRF, so refresh the movement sources too
        invalidatesTags: ["mrfSubmissions", "mrfMovementSources"],
      }),

      createMrfEmployeeMovement: build.mutation({
        query: (body) => ({
          url: "form-submissions",
          method: "POST",
          body,
        }),
        invalidatesTags: ["mrfSubmissions", "mrfMovementSources"],
      }),

      updateMrfSubmission: build.mutation({
        query: ({ id, body, data }) => {
          if (body && body instanceof FormData) {
            return {
              url: `form-submissions/${id}`,
              method: "POST",
              body: body,
            };
          }

          const formData = new FormData();

          const payloadData = data || body || {};

          if (payloadData && typeof payloadData === "object") {
            Object.keys(payloadData).forEach((key) => {
              if (payloadData[key] !== undefined && payloadData[key] !== null) {
                if (Array.isArray(payloadData[key])) {
                  payloadData[key].forEach((item, index) => {
                    if (typeof item === "object" && item !== null) {
                      Object.keys(item).forEach((itemKey) => {
                        if (
                          item[itemKey] !== undefined &&
                          item[itemKey] !== null
                        ) {
                          formData.append(
                            `${key}[${index}][${itemKey}]`,
                            item[itemKey],
                          );
                        }
                      });
                    } else {
                      formData.append(`${key}[${index}]`, item);
                    }
                  });
                } else if (
                  typeof payloadData[key] === "object" &&
                  !(payloadData[key] instanceof File)
                ) {
                  formData.append(key, JSON.stringify(payloadData[key]));
                } else {
                  formData.append(key, payloadData[key]);
                }
              }
            });

            formData.append("_method", "PATCH");
          }

          return {
            url: `form-submissions/${id}`,
            method: "POST",
            body: formData,
          };
        },
        invalidatesTags: (result, error, { id }) => [
          { type: "mrfSubmissions", id },
          "mrfSubmissions",
        ],
      }),

      resubmitMrfSubmission: build.mutation({
        query: (payload) => {
          const { id, ...restData } = payload;

          const formData = new FormData();

          Object.keys(restData).forEach((key) => {
            if (restData[key] !== undefined && restData[key] !== null) {
              if (Array.isArray(restData[key])) {
                restData[key].forEach((item, index) => {
                  if (typeof item === "object" && item !== null) {
                    Object.keys(item).forEach((itemKey) => {
                      if (
                        item[itemKey] !== undefined &&
                        item[itemKey] !== null
                      ) {
                        formData.append(
                          `${key}[${index}][${itemKey}]`,
                          item[itemKey],
                        );
                      }
                    });
                  } else {
                    formData.append(`${key}[${index}]`, item);
                  }
                });
              } else if (
                typeof restData[key] === "object" &&
                !(restData[key] instanceof File)
              ) {
                formData.append(key, JSON.stringify(restData[key]));
              } else {
                formData.append(key, restData[key]);
              }
            }
          });

          return {
            url: `form-submissions/${id}/resubmit`,
            method: "POST",
            body: formData,
          };
        },
        invalidatesTags: ["mrfSubmissions"],
      }),
      getMrfAttachmentById: build.query({
        query: ({ submissionId, attachmentId }) => ({
          url: `mrf-submissions/${submissionId}/attachments/${attachmentId}/attachment`,
          method: "GET",
          responseHandler: (response) => response.blob(),
        }),
        providesTags: (result, error, { submissionId, attachmentId }) => [
          { type: "mrfSubmissions", id: `${submissionId}-${attachmentId}` },
        ],
      }),
      cancelMrfSubmission: build.mutation({
        query: ({ submissionId, reason }) => ({
          url: `form-submissions/${submissionId}/cancel`,
          method: "POST",
          body: { reason },
        }),
        // Cancelling frees the move up again
        invalidatesTags: (result, error, { submissionId }) => [
          { type: "mrfSubmissions", id: submissionId },
          "mrfSubmissions",
          "mrfMovementSources",
        ],
      }),
    }),
  });

export const {
  useGetMrfSubmissionsQuery,
  useLazyGetMrfSubmissionsQuery,
  useGetAllMrfSubmissionsQuery,
  useGetPendingMoveMrfsQuery,
  useLazyGetAllMrfSubmissionsQuery,
  useGetSingleMrfSubmissionQuery,
  useLazyGetSingleMrfSubmissionQuery,
  useGetMrfSubmissionAttachmentQuery,
  useLazyGetMrfSubmissionAttachmentQuery,
  useGetMrfPositionsQuery,
  useLazyGetMrfPositionsQuery,
  useGetMrfEmployeeReplacementQuery,
  useLazyGetMrfEmployeeReplacementQuery,
  useGetMrfReplacementOptionsQuery,
  useGetMrfMovementSourcesQuery,
  useLazyGetMrfMovementSourcesQuery,
  useCreateMrfSubmissionMutation,
  useCreateMrfEmployeeMovementMutation,
  useUpdateMrfSubmissionMutation,
  useResubmitMrfSubmissionMutation,
  useCancelMrfSubmissionMutation,
  useGetMrfAttachmentByIdQuery,
  useLazyGetMrfAttachmentByIdQuery,
} = mrfApi;

export default mrfApi;
