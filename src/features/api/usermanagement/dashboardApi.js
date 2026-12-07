import { sedarApi } from "..";

export const dashboardApi = sedarApi
  .enhanceEndpoints({
    addTagTypes: ["Dashboard", "Notifications"], // ← UPDATED: Added Notifications tag
  })
  .injectEndpoints({
    endpoints: (build) => ({
      showDashboard: build.query({
        query: () => ({
          url: "dashboard/summary-counts",
          method: "GET",
        }),
        providesTags: ["Dashboard", "Notifications"], // ← UPDATED: Added both tags
      }),

      // Company numbers: HR roles and Admin only (403 for everyone else).
      getHomeCounts: build.query({
        query: () => ({
          url: "dashboard/home-counts",
          method: "GET",
        }),
        providesTags: ["Dashboard"],
      }),
    }),
  });

export const { useShowDashboardQuery, useGetHomeCountsQuery } = dashboardApi;

// ← ALSO export as default for backward compatibility
export default dashboardApi;
