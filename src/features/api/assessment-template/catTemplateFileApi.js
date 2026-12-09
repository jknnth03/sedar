import { sedarApi } from "..";
import { makeDownloadHandler, fileTimestamp } from "../../../utils/downloadFile";

// B40: CAT 1 / CAT 2 templates as one Excel file.
const catTemplateFileApi = sedarApi
  .enhanceEndpoints({
    addTagTypes: ["catOneTemplate", "catTwoTemplate", "positions"],
  })
  .injectEndpoints({
    endpoints: (build) => ({
      exportCatTemplates: build.mutation({
        // B45: { position_id } or { title_id, band_group } = one title's
        // template only; no params = the whole file.
        query: (params = {}) => ({
          url: "assessment-templates/cat-export",
          params: Object.fromEntries(
            Object.entries(params || {}).filter(
              ([, value]) => value !== undefined && value !== null && value !== "",
            ),
          ),
          method: "GET",
          responseHandler: makeDownloadHandler(
            () => `cat-templates_${fileTimestamp()}.xlsx`,
          ),
          cache: "no-cache",
        }),
      }),
      importCatTemplates: build.mutation({
        query: (formData) => ({
          url: "assessment-templates/cat-import",
          method: "POST",
          body: formData,
          formData: true,
        }),
        // The import rebuilds both template lists and the positions' CAT links.
        invalidatesTags: (result) =>
          result ? ["catOneTemplate", "catTwoTemplate", "positions"] : [],
      }),
    }),
  });

export const { useExportCatTemplatesMutation, useImportCatTemplatesMutation } =
  catTemplateFileApi;
