import SearchBar from "../../../../reusable-components/table-search/TableSearch";
import { useState, useCallback, useMemo } from "react";
import { Box, Badge, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import { format } from "date-fns";
import { useRememberQueryParams } from "../../../../hooks/useRememberQueryParams";
import useDebounce from "../../../../hooks/useDebounce";
import DAForMDAProcessing from "./DAForMDAProcessing";
import MDARecommendationForApproval from "./MDARecommendationForApproval";
import MDARecommendationRejected from "./MDARecommendationRejected";
import MDARecommendationAwaitingResubmission from "./MDARecommendationAwaitingResubmission";
import MDARecommendationApproved from "./MDARecommendationApproved";
import MDARecommendationCancelled from "./MDARecommendationCancelled";
import { useCancelFormSubmissionMutation } from "../../../../features/api/forms/mdaRecommendationApi";
import { useShowDashboardQuery } from "../../../../features/api/usermanagement/dashboardApi";
import DateFilterDialog from "../../../../reusable-components/date-filter/DateFilterDialog";
import {
  StyledTab,
  StyledTabs,
  styles,
} from "../../manpowerform/formSubmissionStyles";

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`mdarecommendation-tabpanel-${index}`}
      aria-labelledby={`mdarecommendation-tab-${index}`}
      style={{
        height: "100%",
        overflow: "hidden",
        minWidth: 0,
        display: value === index ? "flex" : "none",
        flexDirection: "column",
      }}
      {...other}>
      {value === index && <Box sx={styles.tabPanel}>{children}</Box>}
    </div>
  );
};

const CustomSearchBar = (props) => (
  <SearchBar {...props} placeholder="Search Recommendation..." />
);

const MDARecommendation = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm();

  const { data: dashboardData } = useShowDashboardQuery();

  const [currentParams, setQueryParams] = useRememberQueryParams();

  const tabMap = {
    0: "DAForMDAProcessing",
    1: "ForApproval",
    2: "AwaitingResubmission",
    3: "Rejected",
    4: "Approved",
    5: "Cancelled",
  };

  const reverseTabMap = {
    DAForMDAProcessing: 0,
    ForApproval: 1,
    AwaitingResubmission: 2,
    Rejected: 3,
    Approved: 4,
    Cancelled: 5,
  };

  const [activeTab, setActiveTab] = useState(
    reverseTabMap[currentParams?.tab] ?? 0,
  );
  const [searchQuery, setSearchQuery] = useState(currentParams?.q ?? "");
  const [dateFilters, setDateFilters] = useState({
    startDate: null,
    endDate: null,
  });
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [cancelRecommendationSubmission] = useCancelFormSubmissionMutation();

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const apiDateFilters = useMemo(() => {
    return {
      start_date: dateFilters.startDate
        ? format(dateFilters.startDate, "yyyy-MM-dd")
        : undefined,
      end_date: dateFilters.endDate
        ? format(dateFilters.endDate, "yyyy-MM-dd")
        : undefined,
    };
  }, [dateFilters]);

  // Same numbers as the sidebar badge (NotificationBadge mdaDaRecommendationTotal).
  const mdaRecommendationDashboard =
    dashboardData?.result?.requisition?.mda?.da_recommendation || {};
  const mdaRecommendationCounts = {
    daForMDAProcessing: mdaRecommendationDashboard.pending_final_mda || 0,
    forApproval: 0,
    rejected: mdaRecommendationDashboard.rejected || 0,
    awaitingResubmission: mdaRecommendationDashboard.awaiting_resubmission || 0,
    approved: 0,
    cancelled: 0,
  };

  const handleTabChange = useCallback(
    (event, newValue) => {
      setActiveTab(newValue);
      setQueryParams(
        {
          tab: tabMap[newValue],
          q: searchQuery,
        },
        { retain: true },
      );
    },
    [setQueryParams, searchQuery, tabMap],
  );

  const handleSearchChange = useCallback(
    (newSearchQuery) => {
      setSearchQuery(newSearchQuery);
      setQueryParams(
        {
          tab: tabMap[activeTab],
          q: newSearchQuery,
        },
        { retain: true },
      );
    },
    [setQueryParams, activeTab, tabMap],
  );

  const handleFilterClick = useCallback(() => {
    setFilterDialogOpen(true);
  }, []);

  const handleDateFiltersChange = useCallback((newDateFilters) => {
    setDateFilters(newDateFilters);
  }, []);

  const handleCancel = useCallback(
    async (entryId, onSuccess) => {
      try {
        await cancelRecommendationSubmission(entryId).unwrap();

        enqueueSnackbar("MDA Recommendation cancelled successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });

        if (onSuccess && typeof onSuccess === "function") {
          onSuccess();
        }

        return true;
      } catch (error) {
        let errorMessage =
          "Failed to cancel MDA Recommendation. Please try again.";

        if (error?.data?.message) {
          errorMessage = error.data.message;
        } else if (error?.message) {
          errorMessage = error.message;
        }

        enqueueSnackbar(errorMessage, {
          variant: "error",
          autoHideDuration: 3000,
        });

        return false;
      }
    },
    [cancelRecommendationSubmission, enqueueSnackbar],
  );

  const tabsData = useMemo(
    () => [
      {
        label: "DA FOR MDA PROCESSING",
        component: (
          <DAForMDAProcessing
            key="da-for-mda-processing"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
          />
        ),
        badgeCount: mdaRecommendationCounts.daForMDAProcessing,
      },
      {
        label: "FOR APPROVAL",
        component: (
          <MDARecommendationForApproval
            key="for-approval"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
          />
        ),
        badgeCount: mdaRecommendationCounts.forApproval,
      },
      {
        label: "AWAITING RESUBMISSION",
        component: (
          <MDARecommendationAwaitingResubmission
            key="awaiting-resubmission"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
          />
        ),
        badgeCount: mdaRecommendationCounts.awaitingResubmission,
      },
      {
        label: "REJECTED",
        component: (
          <MDARecommendationRejected
            key="rejected"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
          />
        ),
        badgeCount: mdaRecommendationCounts.rejected,
      },
      {
        label: "APPROVED",
        component: (
          <MDARecommendationApproved
            key="approved"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
          />
        ),
        badgeCount: mdaRecommendationCounts.approved,
      },
      {
        label: "CANCELLED",
        component: (
          <MDARecommendationCancelled
            key="cancelled"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
          />
        ),
        badgeCount: mdaRecommendationCounts.cancelled,
      },
    ],
    [
      debouncedSearchQuery,
      apiDateFilters,
      setQueryParams,
      currentParams,
      handleCancel,
      mdaRecommendationCounts,
    ],
  );

  const a11yProps = (index) => {
    return {
      id: `mdarecommendation-tab-${index}`,
      "aria-controls": `mdarecommendation-tabpanel-${index}`,
    };
  };

  const isLoadingState = isLoading;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <FormProvider {...methods}>
        <Box sx={styles.mainContainer}>
          <Box
            sx={{
              ...styles.headerContainer,
              ...(isMobile && styles.headerContainerMobile),
              ...(isTablet && styles.headerContainerTablet),
            }}>
            <Box
              sx={{
                ...styles.headerTitle,
                ...(isMobile && styles.headerTitleMobile),
              }}>
              <Typography
                className="header"
                sx={{
                  ...styles.headerTitleText,
                  ...(isMobile && styles.headerTitleTextMobile),
                  ...(isVerySmall && styles.headerTitleTextVerySmall),
                  paddingRight: "14px",
                }}>
                {isVerySmall
                  ? "MDA (REC)"
                  : "MASTER DATA AUTHORITY (RECOMMENDATION)"}
              </Typography>
            </Box>

            <CustomSearchBar
              searchQuery={searchQuery}
              setSearchQuery={handleSearchChange}
              dateFilters={apiDateFilters}
              onFilterClick={handleFilterClick}
              isLoading={isLoadingState}
            />
          </Box>

          <Box sx={styles.tabsSection}>
            <StyledTabs
              value={activeTab}
              onChange={handleTabChange}
              aria-label="MDA Recommendation submissions tabs"
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                ...styles.tabsStyled,
                ...(isVerySmall && styles.tabsStyledVerySmall),
              }}>
              {tabsData.map((tab, index) => (
                <StyledTab
                  key={index}
                  label={
                    tab.badgeCount > 0 ? (
                      <Badge
                        badgeContent={tab.badgeCount}
                        color="error"
                        sx={{
                          ...styles.tabBadge,
                          ...(isVerySmall && styles.tabBadgeVerySmall),
                        }}>
                        {isVerySmall && tab.label.length > 12
                          ? tab.label
                              .replace("AWAITING ", "")
                              .replace("RESUBMISSION", "RESUB")
                              .replace("DA FOR MDA PROCESSING", "DA PROC")
                          : tab.label}
                      </Badge>
                    ) : isVerySmall && tab.label.length > 12 ? (
                      tab.label
                        .replace("AWAITING ", "")
                        .replace("RESUBMISSION", "RESUB")
                        .replace("DA FOR MDA PROCESSING", "DA PROC")
                    ) : (
                      tab.label
                    )
                  }
                  {...a11yProps(index)}
                />
              ))}
            </StyledTabs>
          </Box>

          <Box sx={styles.tabsContainer}>
            {tabsData.map((tab, index) => (
              <TabPanel key={index} value={activeTab} index={index}>
                {tab.component}
              </TabPanel>
            ))}
          </Box>

          <DateFilterDialog
            open={filterDialogOpen}
            onClose={() => setFilterDialogOpen(false)}
            dateFilters={dateFilters}
            onDateFiltersChange={handleDateFiltersChange}
            styles={styles}
          />
        </Box>
      </FormProvider>
    </LocalizationProvider>
  );
};

export default MDARecommendation;
