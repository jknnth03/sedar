import SearchBar from "../../../reusable-components/table-search/TableSearch";
import { useState, useCallback, useEffect, useMemo } from "react";
import {
  Box,
  Badge,
  Typography,
  TextField,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import {
  styles,
  StyledTabs,
  StyledTab,
} from "../../forms/manpowerform/FormSubmissionStyles";
import { parseISO, isWithinInterval } from "date-fns";
import useDebounce from "../../../hooks/useDebounce";
import MrfForReceiving from "./MrfForReceiving";
import MrfReceived from "./MrfReceived";
import {
  useReceiveSubmissionMutation,
  useReturnSubmissionMutation,
} from "../../../features/api/receiving/receivingApi";
import { useShowDashboardQuery } from "../../../features/api/usermanagement/dashboardApi";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import DateFilterDialog from "../../../reusable-components/date-filter/DateFilterDialog";

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`mrf-receiving-tabpanel-${index}`}
      aria-labelledby={`mrf-receiving-tab-${index}`}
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

const filterDataBySearch = (data, searchQuery) => {
  if (!searchQuery.trim()) return data;

  const query = searchQuery.toLowerCase();
  return data.filter(
    (item) =>
      item.reference_number?.toLowerCase().includes(query) ||
      item.employee_name?.toLowerCase().includes(query) ||
      item.employee_code?.toLowerCase().includes(query) ||
      item.action_type?.toLowerCase().includes(query),
  );
};

const CustomSearchBar = (props) => (
  <SearchBar {...props} placeholder="Search MRF..." />
);

const MrfReceiving = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm();

  const [currentParams, setQueryParams] = useRememberQueryParams();

  const tabMap = {
    0: "ForReceiving",
    1: "Received",
  };

  const reverseTabMap = {
    ForReceiving: 0,
    Received: 1,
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

  const { data: dashboardData, refetch: refetchDashboard } =
    useShowDashboardQuery();
  const [receiveSubmission] = useReceiveSubmissionMutation();
  const [returnSubmission] = useReturnSubmissionMutation();

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const mrfCounts = useMemo(() => {
    const receiving = dashboardData?.result?.receiving?.manpower || 0;
    const received = 0;

    return {
      forReceiving: receiving,
      received: received,
    };
  }, [dashboardData]);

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

  const handleReceiveSubmission = useCallback(
    async (submissionId, comments, hireData, onSuccess) => {
      let resolvedHireData = hireData;
      let resolvedOnSuccess = onSuccess;
      if (typeof hireData === "function") {
        resolvedHireData = undefined;
        resolvedOnSuccess = hireData;
      }

      try {
        const payload = {
          id: submissionId,
          comments: comments || "",
          reason: "",
          ...(resolvedHireData || {}),
        };

        await receiveSubmission(payload).unwrap();

        enqueueSnackbar("Submission received successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });

        refetchDashboard();

        if (resolvedOnSuccess && typeof resolvedOnSuccess === "function") {
          resolvedOnSuccess();
        }

        return true;
      } catch (error) {
        console.error("[MrfReceiving] receiveSubmission error:", error);

        let errorMessage = "Failed to receive submission. Please try again.";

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
    [receiveSubmission, enqueueSnackbar, refetchDashboard],
  );

  const handleReturnSubmission = useCallback(
    async (submissionId, comments, onSuccess) => {
      try {
        await returnSubmission({
          id: submissionId,
          comments: comments || "",
          reason: "",
        }).unwrap();

        enqueueSnackbar("Submission returned successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });

        refetchDashboard();

        if (onSuccess && typeof onSuccess === "function") {
          onSuccess();
        }

        return true;
      } catch (error) {
        let errorMessage = "Failed to return submission. Please try again.";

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
    [returnSubmission, enqueueSnackbar, refetchDashboard],
  );

  const tabsData = [
    {
      label: "FOR RECEIVING",
      component: (
        <MrfForReceiving
          searchQuery={debouncedSearchQuery}
          dateFilters={dateFilters}
          filterDataBySearch={filterDataBySearch}
          setQueryParams={setQueryParams}
          currentParams={currentParams}
          onReceiveSubmission={handleReceiveSubmission}
          onReturnSubmission={handleReturnSubmission}
        />
      ),
      badgeCount: mrfCounts.forReceiving,
    },
    {
      label: "RECEIVED",
      component: (
        <MrfReceived
          searchQuery={debouncedSearchQuery}
          dateFilters={dateFilters}
          filterDataBySearch={filterDataBySearch}
          setQueryParams={setQueryParams}
          currentParams={currentParams}
        />
      ),
      badgeCount: mrfCounts.received,
    },
  ];

  const a11yProps = (index) => {
    return {
      id: `mrf-receiving-tab-${index}`,
      "aria-controls": `mrf-receiving-tabpanel-${index}`,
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
                {isVerySmall ? "MRF REC" : "MRF RECEIVING"}
              </Typography>
            </Box>

            <CustomSearchBar
              searchQuery={searchQuery}
              setSearchQuery={handleSearchChange}
              dateFilters={dateFilters}
              onFilterClick={handleFilterClick}
              isLoading={isLoadingState}
            />
          </Box>

          <Box sx={styles.tabsSection}>
            <StyledTabs
              value={activeTab}
              onChange={handleTabChange}
              aria-label="MRF Receiving tabs"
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
                        {tab.label}
                      </Badge>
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
          />
        </Box>
      </FormProvider>
    </LocalizationProvider>
  );
};

export default MrfReceiving;
