import { sedarApi } from "..";

const downloadFileHandler = async (response) => {
  if (!response.ok) {
    try {
      return await response.json();
    } catch (error) {
      return null;
    }
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const filename = match ? decodeURIComponent(match[1]) : "position-setup.xlsx";

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);

  return { filename };
};

const positionSetupApi = sedarApi
  .enhanceEndpoints({ addTagTypes: ["positionSetups", "positions"] })
  .injectEndpoints({
    endpoints: (build) => ({
      getPositionSetups: build.query({
        query: ({ page = 1, per_page = 10 } = {}) => ({
          url: `position-setups`,
          params: {
            pagination: 1,
            page,
            per_page,
          },
        }),
        providesTags: ["positionSetups"],
      }),
      getPositionSetup: build.query({
        query: ({ year, ...params }) => ({
          url: `position-setups/${year}`,
          params,
        }),
        providesTags: ["positionSetups"],
      }),
      getPositionSetupLogs: build.query({
        query: ({ year, page = 1 }) => ({
          url: `position-setups/${year}/logs`,
          params: { page },
        }),
        providesTags: ["positionSetups"],
      }),
      createPositionSetup: build.mutation({
        query: (formData) => ({
          url: `position-setups`,
          method: "POST",
          body: formData,
          formData: true,
        }),
        invalidatesTags: ["positionSetups", "positions"],
      }),
      importPositionSetup: build.mutation({
        query: ({ year, formData }) => ({
          url: `position-setups/${year}/import`,
          method: "POST",
          body: formData,
          formData: true,
        }),
        invalidatesTags: ["positionSetups"],
      }),
      updatePositionSetupItem: build.mutation({
        query: ({ year, id, body }) => ({
          url: `position-setups/${year}/items/${id}`,
          method: "PATCH",
          body,
        }),
        invalidatesTags: ["positionSetups"],
      }),
      finalizePositionSetup: build.mutation({
        query: (year) => ({
          url: `position-setups/${year}/finalize`,
          method: "POST",
        }),
        invalidatesTags: ["positionSetups"],
      }),
      unfinalizePositionSetup: build.mutation({
        query: (year) => ({
          url: `position-setups/${year}/unfinalize`,
          method: "POST",
        }),
        invalidatesTags: ["positionSetups"],
      }),
      applyPositionSetup: build.mutation({
        query: (year) => ({
          url: `position-setups/${year}/apply`,
          method: "POST",
        }),
        invalidatesTags: ["positionSetups", "positions"],
      }),
      deletePositionSetup: build.mutation({
        query: (year) => ({
          url: `position-setups/${year}`,
          method: "DELETE",
        }),
        invalidatesTags: ["positionSetups"],
      }),
      exportCurrentPositions: build.mutation({
        query: () => ({
          url: `position-setups/export`,
          method: "GET",
          responseHandler: downloadFileHandler,
          cache: "no-cache",
        }),
      }),
      exportPositionSetup: build.mutation({
        query: (year) => ({
          url: `position-setups/${year}/export`,
          method: "GET",
          responseHandler: downloadFileHandler,
          cache: "no-cache",
        }),
      }),
    }),
  });

export const {
  useGetPositionSetupsQuery,
  useLazyGetPositionSetupsQuery,
  useGetPositionSetupQuery,
  useLazyGetPositionSetupQuery,
  useGetPositionSetupLogsQuery,
  useCreatePositionSetupMutation,
  useImportPositionSetupMutation,
  useUpdatePositionSetupItemMutation,
  useFinalizePositionSetupMutation,
  useUnfinalizePositionSetupMutation,
  useApplyPositionSetupMutation,
  useDeletePositionSetupMutation,
  useExportCurrentPositionsMutation,
  useExportPositionSetupMutation,
} = positionSetupApi;
