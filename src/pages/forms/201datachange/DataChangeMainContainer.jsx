import React, { useState, useCallback, useEffect, useMemo } from "react";
import {
  Box,
  Badge,
  Typography,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Fade,
  Tooltip,
  CircularProgress,
  IconButton,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import SearchIcon from "@mui/icons-material/Search";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AddIcon from "@mui/icons-material/Add";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import {
  styles,
  StyledTabs,
  StyledTab,
} from "../manpowerform/FormSubmissionStyles";
import {
  useCreateDataChangeSubmissionMutation,
  useUpdateDataChangeSubmissionMutation,
  useResubmitDataChangeSubmissionMutation,
} from "../../../features/api/forms/datachangeApi";
import { useShowDashboardQuery } from "../../../features/api/usermanagement/dashboardApi";
import { useCancelFormSubmissionMutation } from "../../../features/api/approvalsetting/formSubmissionApi";
import { format } from "date-fns";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import useDebounce from "../../../hooks/useDebounce";

import DataChangeForapproval from "./DataChangeForapproval";
import DataChangeAwaitingResubmission from "./DataChangeAwaitingResubmission";
import DataChangeRejected from "./DataChangeRejected";
import DataChangeCompleted from "./DataChangeCompleted";
import DataChangeCancelled from "./DataChangeCancelled";
import DataChangeModal from "../../../components/modal/form/DataChange/DataChangeModal";
import DataChangeForMDAProcessing from "./DataChangeForMDAProcessing";
import DataChangeMDAInProgress from "./DataChangeMDAInProgress";
import ExportButton from "./ExportButton";
import DateFilterDialog from "../../zzzreusable/DateFilterDialog";

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`datachange-tabpanel-${index}`}
      aria-labelledby={`datachange-tab-${index}`}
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

const CustomSearchBar = ({
  searchQuery,
  setSearchQuery,
  dateFilters,
  onFilterClick,
  isLoading = false,
}) => {
  const isVerySmall = useMediaQuery("(max-width:369px)");
  const hasActiveFilters = dateFilters.startDate || dateFilters.endDate;

  const getFilterLabel = () => {
    if (dateFilters.startDate && dateFilters.endDate) {
      return `${format(dateFilters.startDate, "MMM dd")} - ${format(
        dateFilters.endDate,
        "MMM dd"
      )}`;
    }
    if (dateFilters.startDate) {
      return `From ${format(dateFilters.startDate, "MMM dd, yyyy")}`;
    }
    if (dateFilters.endDate) {
      return `Until ${format(dateFilters.endDate, "MMM dd, yyyy")}`;
    }
    return "FILTER";
  };

  const iconColor = hasActiveFilters
    ? "rgba(0, 133, 49, 1)"
    : "rgb(33, 61, 112)";

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <ExportButton isLoading={isLoading} />

      {isVerySmall ? (
        <IconButton
          onClick={onFilterClick}
          disabled={isLoading}
          size="small"
          sx={{
            width: "36px",
            height: "36px",
            border: `1px solid ${
              hasActiveFilters ? "rgba(0, 133, 49, 1)" : "#ccc"
            }`,
            borderRadius: "8px",
            backgroundColor: hasActiveFilters
              ? "rgba(0, 133, 49, 0.04)"
              : "var(--bg-paper)",
            color: iconColor,
            position: "relative",
            transition: "all 0.2s ease-in-out",
            "&:hover": {
              backgroundColor: hasActiveFilters
                ? "rgba(0, 133, 49, 0.08)"
                : "var(--bg-subtle)",
              borderColor: hasActiveFilters
                ? "rgba(0, 133, 49, 1)"
                : "var(--accent-on-bg)",
            },
          }}>
          <CalendarTodayIcon sx={{ fontSize: "1.125rem" }} />
          {hasActiveFilters && (
            <Box
              sx={{
                position: "absolute",
                top: "-6px",
                right: "-6px",
                backgroundColor: "rgba(0, 133, 49, 1)",
                color: "white",
                borderRadius: "50%",
                width: "16px",
                height: "16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.625rem",
                fontWeight: 600,
              }}>
              1
            </Box>
          )}
        </IconButton>
      ) : (
        <Tooltip title="Click here to filter by date range" arrow>
          <FormControlLabel
            control={
              <Checkbox
                checked={hasActiveFilters}
                onChange={onFilterClick}
                disabled={isLoading}
                icon={<CalendarTodayIcon sx={{ color: iconColor }} />}
                checkedIcon={<CalendarTodayIcon sx={{ color: iconColor }} />}
                size="small"
              />
            }
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <span>{getFilterLabel()}</span>
              </Box>
            }
            sx={{
              margin: 0,
              border: `1px solid ${hasActiveFilters ? "#4caf50" : "#ccc"}`,
              borderRadius: "8px",
              paddingLeft: "8px",
              paddingRight: "12px",
              height: "36px",
              backgroundColor: hasActiveFilters
                ? "rgba(76, 175, 80, 0.04)"
                : "var(--bg-paper)",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                backgroundColor: hasActiveFilters
                  ? "rgba(76, 175, 80, 0.08)"
                  : "var(--bg-subtle)",
                borderColor: hasActiveFilters ? "#4caf50" : "var(--accent-on-bg)",
              },
              "& .MuiFormControlLabel-label": {
                fontSize: "0.75rem",
                fontWeight: 600,
                color: hasActiveFilters ? "#4caf50" : "var(--accent-on-bg)",
                letterSpacing: "0.5px",
              },
            }}
          />
        </Tooltip>
      )}

      <TextField
        placeholder={isVerySmall ? "Search..." : "Search 201 data change..."}
        value={searchQuery}
        onChange={handleSearchChange}
        size="small"
        InputProps={{
          startAdornment: (
            <SearchIcon
              sx={{
                color: isLoading ? "#ccc" : "var(--text-muted)",
                marginRight: 1,
                fontSize: "1.25rem",
              }}
            />
          ),
          endAdornment: isLoading && (
            <CircularProgress size={16} sx={{ marginLeft: 1 }} />
          ),
          sx: {
            height: "36px",
            width: "320px",
            backgroundColor: "var(--bg-paper)",
            transition: "all 0.2s ease-in-out",
            "& .MuiOutlinedInput-root": {
              height: "36px",
              "& fieldset": {
                borderColor: "var(--border-color)",
                transition: "border-color 0.2s ease-in-out",
              },
              "&:hover fieldset": {
                borderColor: "var(--accent-on-bg)",
              },
              "&.Mui-focused fieldset": {
                borderColor: "var(--accent-on-bg)",
                borderWidth: "2px",
              },
              "&.Mui-disabled": {
                backgroundColor: "var(--bg-subtle)",
              },
            },
          },
        }}
        sx={{
          "& .MuiInputBase-input": {
            fontSize: "0.875rem",
            "&::placeholder": {
              opacity: 0.7,
            },
          },
        }}
      />
    </Box>
  );
};

const DataChangeMainContainer = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm();

  const { data: dashboardData } = useShowDashboardQuery();

  const [currentParams, setQueryParams] = useRememberQueryParams();

  const tabMap = {
    0: "ForApproval",
    1: "AwaitingResubmission",
    2: "Rejected",
    3: "Cancelled",
    4: "ForMDAProcessing",
    5: "MDAInProgress",
    6: "Completed",
  };

  const reverseTabMap = {
    ForApproval: 0,
    AwaitingResubmission: 1,
    Rejected: 2,
    Cancelled: 3,
    ForMDAProcessing: 4,
    MDAInProgress: 5,
    Completed: 6,
  };

  const [activeTab, setActiveTab] = useState(
    reverseTabMap[currentParams?.tab] ?? 0
  );
  const [searchQuery, setSearchQuery] = useState(currentParams?.q ?? "");
  const [dateFilters, setDateFilters] = useState({
    startDate: null,
    endDate: null,
  });
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const [createDataChangeSubmission] = useCreateDataChangeSubmissionMutation();
  const [updateDataChangeSubmission] = useUpdateDataChangeSubmissionMutation();
  const [cancelDataChangeSubmission] = useCancelFormSubmissionMutation();
  const [resubmitDataChangeSubmission] =
    useResubmitDataChangeSubmissionMutation();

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

  const dataChangeCounts = {
    forApproval: dashboardData?.result?.approval?.data_change?.form || 0,
    awaitingResubmission:
      dashboardData?.result?.requisition?.data_change?.awaiting_resubmission ||
      0,
    rejected: dashboardData?.result?.requisition?.data_change?.rejected || 0,
    cancelled: 0,
    forMDAProcessing:
      dashboardData?.result?.requisition?.mda?.data_change
        ?.pending_mda_creation || 0,
    mdaInProgress: dashboardData?.result?.approval?.data_change?.mda || 0,
    completed: 0,
  };

  const handleTabChange = useCallback(
    (event, newValue) => {
      setActiveTab(newValue);
      setQueryParams(
        {
          tab: tabMap[newValue],
          q: searchQuery,
        },
        { retain: true }
      );
    },
    [setQueryParams, searchQuery]
  );

  const handleSearchChange = useCallback(
    (newSearchQuery) => {
      setSearchQuery(newSearchQuery);
      setQueryParams(
        {
          tab: tabMap[activeTab],
          q: newSearchQuery,
        },
        { retain: true }
      );
    },
    [setQueryParams, activeTab]
  );

  const handleFilterClick = useCallback(() => {
    setFilterDialogOpen(true);
  }, []);

  const handleDateFiltersChange = useCallback((newDateFilters) => {
    setDateFilters(newDateFilters);
  }, []);

  const handleAddNew = useCallback(() => {
    setSelectedEntry(null);
    setModalMode("create");
    methods.reset();
    setModalOpen(true);
  }, [methods]);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedEntry(null);
    setModalMode("create");
    setModalLoading(false);
    methods.reset();
  }, [methods]);

  const handleModeChange = useCallback((newMode) => {
    setModalMode(newMode);
  }, []);

  const handleRowClick = useCallback((entry) => {
    setSelectedEntry({ result: entry });
    setModalMode("view");
    setModalOpen(true);
  }, []);

  const handleCancel = useCallback(
    async (entryId, cancellationReason) => {
      if (!entryId) {
        enqueueSnackbar("Invalid submission ID", {
          variant: "error",
          autoHideDuration: 3000,
        });
        return false;
      }

      if (!cancellationReason || cancellationReason.trim().length < 10) {
        enqueueSnackbar("Cancellation reason must be at least 10 characters", {
          variant: "error",
          autoHideDuration: 3000,
        });
        return false;
      }

      try {
        await cancelDataChangeSubmission({
          submissionId: entryId,
          reason: cancellationReason.trim(),
        }).unwrap();

        enqueueSnackbar("Data change cancelled successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });

        return true;
      } catch (error) {
        console.error("Error in handleCancel:", error);

        let errorMessage = "Failed to cancel data change. Please try again.";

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
    [cancelDataChangeSubmission, enqueueSnackbar]
  );

  const handleResubmit = useCallback(
    async (entryId) => {
      try {
        await resubmitDataChangeSubmission(entryId).unwrap();

        enqueueSnackbar("Data change resubmitted successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });

        handleCloseModal();
        return true;
      } catch (error) {
        let errorMessage = "Failed to resubmit data change. Please try again.";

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
    [resubmitDataChangeSubmission, enqueueSnackbar, handleCloseModal]
  );

  const handleSave = useCallback(
    async (formData, mode, entryId) => {
      setModalLoading(true);

      try {
        let result;

        if (mode === "edit") {
          if (!entryId) {
            throw new Error("Entry ID is required for updating");
          }

          result = await updateDataChangeSubmission({
            id: entryId,
            data: formData,
          }).unwrap();

          enqueueSnackbar("Data change updated successfully!", {
            variant: "success",
            autoHideDuration: 2000,
          });
        } else {
          result = await createDataChangeSubmission(formData).unwrap();

          enqueueSnackbar("Data change created successfully!", {
            variant: "success",
            autoHideDuration: 2000,
          });
        }

        handleCloseModal();
      } catch (error) {
        console.error("Error in handleSave:", error);

        let errorMessage =
          mode === "edit"
            ? "Failed to update data change. Please try again."
            : "Failed to create data change. Please try again.";

        if (error?.data?.message) {
          errorMessage = error.data.message;
        } else if (error?.message) {
          errorMessage = error.message;
        }

        enqueueSnackbar(errorMessage, {
          variant: "error",
          autoHideDuration: 3000,
        });
      } finally {
        setModalLoading(false);
      }
    },
    [
      createDataChangeSubmission,
      updateDataChangeSubmission,
      enqueueSnackbar,
      handleCloseModal,
    ]
  );

  const tabsData = useMemo(
    () => [
      {
        label: "FOR APPROVAL",
        component: (
          <DataChangeForapproval
            key="for-approval"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.forApproval,
      },
      {
        label: "AWAITING RESUBMISSION",
        component: (
          <DataChangeAwaitingResubmission
            key="awaiting-resubmission"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.awaitingResubmission,
      },
      {
        label: "REJECTED",
        component: (
          <DataChangeRejected
            key="rejected"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.rejected,
      },
      {
        label: "CANCELLED",
        component: (
          <DataChangeCancelled
            key="cancelled"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.cancelled,
      },
      {
        label: "FOR MDA PROCESSING",
        component: (
          <DataChangeForMDAProcessing
            key="for-mda-processing"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.forMDAProcessing,
      },
      {
        label: "MDA IN PROGRESS",
        component: (
          <DataChangeMDAInProgress
            key="mda-in-progress"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.mdaInProgress,
      },
      {
        label: "COMPLETED",
        component: (
          <DataChangeCompleted
            key="completed"
            searchQuery={debouncedSearchQuery}
            dateFilters={apiDateFilters}
            setQueryParams={setQueryParams}
            currentParams={currentParams}
            onCancel={handleCancel}
            onRowClick={handleRowClick}
          />
        ),
        badgeCount: dataChangeCounts.completed,
      },
    ],
    [
      debouncedSearchQuery,
      apiDateFilters,
      setQueryParams,
      currentParams,
      handleCancel,
      handleRowClick,
      dataChangeCounts,
    ]
  );

  const a11yProps = (index) => {
    return {
      id: `datachange-tab-${index}`,
      "aria-controls": `datachange-tabpanel-${index}`,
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
                {isVerySmall ? "DATA CHANGE" : "201 DATA CHANGE"}
              </Typography>

              <Fade in={!isLoading}>
                <Box>
                  {isVerySmall ? (
                    <IconButton
                      onClick={handleAddNew}
                      disabled={isLoading}
                      sx={styles.createIconButton}>
                      <AddIcon sx={{ fontSize: "1.125rem" }} />
                    </IconButton>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleAddNew}
                      startIcon={<AddIcon />}
                      disabled={isLoading}
                      sx={styles.createButtonFull(isMobile)}>
                      {isMobile ? "CREATE" : "CREATE"}
                    </Button>
                  )}
                </Box>
              </Fade>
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
              aria-label="201 data change tabs"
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
                              .replace("FOR MDA PROCESSING", "MDA PROC")
                              .replace("MDA IN PROGRESS", "MDA PROG")
                          : tab.label}
                      </Badge>
                    ) : isVerySmall && tab.label.length > 12 ? (
                      tab.label
                        .replace("AWAITING ", "")
                        .replace("RESUBMISSION", "RESUB")
                        .replace("FOR MDA PROCESSING", "MDA PROC")
                        .replace("MDA IN PROGRESS", "MDA PROG")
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

          <DataChangeModal
            key={`${modalMode}-${selectedEntry?.result?.id || "new"}`}
            open={modalOpen}
            onClose={handleCloseModal}
            onSave={handleSave}
            selectedEntry={selectedEntry}
            isLoading={modalLoading}
            mode={modalMode}
            onModeChange={handleModeChange}
            onCancel={handleCancel}
            onResubmit={handleResubmit}
          />
        </Box>
      </FormProvider>
    </LocalizationProvider>
  );
};

export default DataChangeMainContainer;
