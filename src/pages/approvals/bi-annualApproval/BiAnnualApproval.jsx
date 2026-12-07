import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  CircularProgress,
  TableRow,
  Box,
  TextField,
  useTheme,
  alpha,
  Chip,
  useMediaQuery,
  Checkbox,
  FormControlLabel,
  IconButton,
  Badge,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import "../../../pages/GeneralStyle.scss";
import {
  useGetMyBiAnnualApprovalsQuery,
  useGetBiAnnualApprovalByIdQuery,
  useApproveBiAnnualSubmissionMutation,
  useRejectBiAnnualSubmissionMutation,
} from "../../../features/api/approving/biAnnualApproval.js";
import { useShowDashboardQuery } from "../../../features/api/usermanagement/dashboardApi";
import { CONSTANT } from "../../../config/router/index.jsx";
import dayjs from "dayjs";
import { createSubmissionApprovalStyles } from "../mrfApproval/SubmissionApprovalStyles.jsx";
import BiAnnualApprovalDialog from "./BiAnnualApprovalDialog.jsx";
import NoDataFound from "../../NoDataFound";
import {
  styles,
  StyledTabs,
  StyledTab,
} from "../../forms/manpowerform/FormSubmissionStyles";

import { TableSkeletonRows } from "../../../components/skeletons/LoadingSkeletons";
const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`biannual-approval-tabpanel-${index}`}
      aria-labelledby={`biannual-approval-tab-${index}`}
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

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const CustomSearchBar = ({
  searchQuery,
  setSearchQuery,
  isLoading = false,
}) => {
  const isVerySmall = useMediaQuery("(max-width:369px)");

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: isVerySmall ? 1 : 1.5,
      }}>
      <TextField
        placeholder={
          isVerySmall ? "Search..." : "Search Performance Approvals..."
        }
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        disabled={isLoading}
        size="small"
        InputProps={{
          startAdornment: (
            <SearchIcon
              sx={{
                color: isLoading ? "#ccc" : "var(--text-muted)",
                marginRight: 1,
                fontSize: isVerySmall ? "1.125rem" : "1.25rem",
              }}
            />
          ),
          endAdornment: isLoading && (
            <CircularProgress size={16} sx={{ marginLeft: 1 }} />
          ),
          sx: {
            height: "36px",
            width: isVerySmall ? "100%" : "380px",
            minWidth: isVerySmall ? "180px" : "280px",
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
          flex: isVerySmall ? 1 : "0 0 auto",
          "& .MuiInputBase-input": {
            fontSize: isVerySmall ? "0.8125rem" : "0.875rem",
            "&::placeholder": {
              opacity: 0.7,
            },
          },
        }}
      />
    </Box>
  );
};

const BiAnnualApprovalTable = ({
  approvalStatus,
  searchQuery,
  isMobile,
  isVerySmall,
  onRowClick,
  renderStatusChip,
}) => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const debounceValue = useDebounce(searchQuery, 500);

  const queryParams = useMemo(() => {
    const params = {
      page,
      per_page: rowsPerPage,
      status: "active",
      approval_status: approvalStatus,
      pagination: 1,
    };

    if (debounceValue && debounceValue.trim() !== "") {
      params.search = debounceValue.trim();
    }

    return params;
  }, [debounceValue, page, rowsPerPage, approvalStatus]);

  const {
    data: biAnnualApprovalsData,
    isLoading: queryLoading,
    isFetching,
    error,
  } = useGetMyBiAnnualApprovalsQuery(queryParams, {
    refetchOnMountOrArgChange: true,
    skip: false,
  });

  const biAnnualApprovalsList = useMemo(
    () => biAnnualApprovalsData?.result?.data || [],
    [biAnnualApprovalsData],
  );

  const handlePageChange = useCallback((event, newPage) => {
    setPage(newPage + 1);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  }, []);

  const isLoadingState = queryLoading || isFetching;

  return (
    <Box
      sx={{
        flex: 1,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--bg-paper)",
      }}>
      <TableContainer
        sx={{
          flex: 1,
          overflow: "auto",
          "& .MuiTableCell-head": {
            backgroundColor: "var(--bg-paper)",
            fontWeight: 700,
            fontSize: isVerySmall ? "0.875rem" : isMobile ? "1rem" : "1.125rem",
            color: "var(--accent-on-bg)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            borderBottom: "none",
            position: "sticky",
            top: 0,
            zIndex: 10,
            height: isMobile ? "44px" : "48px",
            padding: isMobile ? "6px 12px" : "8px 16px",
          },
          "& .MuiTableCell-body": {
            fontSize: isVerySmall ? "0.75rem" : isMobile ? "0.875rem" : "1rem",
            color: "var(--text-primary)",
            borderBottom: "1px solid var(--border-color)",
            padding: isMobile ? "6px 12px" : "8px 16px",
            height: isMobile ? "48px" : "52px",
          },
          "& .MuiTableRow-root": {
            transition: "background-color 0.2s ease-in-out",
            "&:hover": {
              backgroundColor: "var(--bg-subtle)",
            },
          },
        }}>
        <Table
          stickyHeader
          sx={{
            height: biAnnualApprovalsList.length === 0 ? "100%" : "auto",
          }}>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  width: isVerySmall ? "120px" : isMobile ? "150px" : "180px",
                  minWidth: isVerySmall
                    ? "120px"
                    : isMobile
                      ? "150px"
                      : "180px",
                }}>
                {isVerySmall ? "REF #" : "REFERENCE NO."}
              </TableCell>
              <TableCell
                sx={{
                  width: isVerySmall ? "150px" : isMobile ? "200px" : "250px",
                  minWidth: isVerySmall
                    ? "150px"
                    : isMobile
                      ? "200px"
                      : "250px",
                }}>
                EMPLOYEE NAME
              </TableCell>
              <TableCell
                sx={{
                  width: isVerySmall ? "150px" : isMobile ? "180px" : "220px",
                  minWidth: isVerySmall
                    ? "150px"
                    : isMobile
                      ? "180px"
                      : "220px",
                }}>
                JOB BAND
              </TableCell>
              <TableCell
                sx={{
                  width: isVerySmall ? "150px" : isMobile ? "180px" : "220px",
                  minWidth: isVerySmall
                    ? "150px"
                    : isMobile
                      ? "180px"
                      : "220px",
                }}>
                SUBMITTED BY
              </TableCell>
              <TableCell
                sx={{
                  width: isVerySmall ? "120px" : isMobile ? "160px" : "200px",
                  minWidth: isVerySmall
                    ? "120px"
                    : isMobile
                      ? "160px"
                      : "200px",
                }}>
                {isVerySmall ? "DATE" : "DATE SUBMITTED"}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody
            sx={{
              height: biAnnualApprovalsList.length === 0 ? "100%" : "auto",
            }}>
            {isLoadingState ? (
              <TableSkeletonRows columns={5} />
            ) : error ? (
              <TableRow sx={{ height: "100%" }}>
                <TableCell
                  colSpan={5}
                  align="center"
                  sx={{ py: 4, height: "100%", verticalAlign: "middle" }}>
                  <Typography
                    color="error"
                    sx={{ fontSize: isVerySmall ? "0.75rem" : "0.875rem" }}>
                    Error loading data: {error.message || "Unknown error"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : biAnnualApprovalsList.length > 0 ? (
              biAnnualApprovalsList.map((approval) => {
                return (
                  <TableRow
                    key={approval.id}
                    onClick={() => onRowClick(approval)}
                    sx={{
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "var(--bg-subtle)",
                      },
                    }}>
                    <TableCell
                      sx={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontWeight: 600,
                      }}>
                      {approval.reference_number || "-"}
                    </TableCell>
                    <TableCell
                      sx={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}>
                      {approval.employee_name || "-"}
                    </TableCell>
                    <TableCell
                      sx={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}>
                      {approval.job_band || "-"}
                    </TableCell>
                    <TableCell
                      sx={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}>
                      {approval.submitted_by || "-"}
                    </TableCell>
                    <TableCell>
                      {approval.created_at
                        ? dayjs(approval.created_at).format(
                            isVerySmall ? "M/D/YY" : "MMM D, YYYY",
                          )
                        : "-"}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow
                sx={{
                  height: "100%",
                  pointerEvents: "none",
                  "&:hover": {
                    backgroundColor: "transparent !important",
                    cursor: "default !important",
                  },
                }}>
                <TableCell
                  colSpan={999}
                  rowSpan={999}
                  align="center"
                  sx={{
                    height: "100%",
                    verticalAlign: "middle",
                    border: "none",
                    borderBottom: "none",
                    padding: 0,
                    pointerEvents: "none",
                    "&:hover": {
                      backgroundColor: "transparent !important",
                      cursor: "default !important",
                    },
                  }}>
                  <Box
                    sx={{
                      position: "fixed",
                      left: "56%",
                      top: "60%",
                      transform: "translate(-50%, -50%)",
                      zIndex: 1,
                    }}>
                    <NoDataFound message="" subMessage="" />
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          borderTop: "1px solid var(--border-color)",
          backgroundColor: "var(--bg-subtle)",
          flexShrink: 0,
          "& .MuiTablePagination-root": {
            color: "var(--text-muted)",
            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
              {
                fontSize: isMobile ? "0.75rem" : "0.875rem",
                fontWeight: 500,
              },
            "& .MuiTablePagination-select": {
              fontSize: isMobile ? "0.75rem" : "0.875rem",
            },
            "& .MuiIconButton-root": {
              color: "var(--accent-on-bg)",
              "&:hover": {
                backgroundColor: "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
              },
              "&.Mui-disabled": {
                color: "#ccc",
              },
            },
          },
        }}>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          component="div"
          count={biAnnualApprovalsData?.result?.total || 0}
          rowsPerPage={rowsPerPage}
          page={Math.max(0, page - 1)}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          sx={{
            "& .MuiTablePagination-toolbar": {
              paddingLeft: isMobile ? "16px" : "24px",
              paddingRight: isMobile ? "16px" : "24px",
              minHeight: isMobile ? "48px" : "52px",
            },
          }}
        />
      </Box>
    </Box>
  );
};

const BiAnnualApproval = () => {
  const theme = useTheme();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");

  const customStyles = useMemo(
    () =>
      createSubmissionApprovalStyles(theme, isMobile, isTablet, isVerySmall),
    [theme, isMobile, isTablet, isVerySmall],
  );

  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApprovalId, setSelectedApprovalId] = useState(null);
  const [detailsDialog, setDetailsDialog] = useState({
    open: false,
    submission: null,
  });

  const methods = useForm({
    defaultValues: {
      status: "active",
    },
  });

  const { data: dashboardData, refetch: refetchDashboard } =
    useShowDashboardQuery();

  const [approveBiAnnual, { isLoading: approveLoading }] =
    useApproveBiAnnualSubmissionMutation();
  const [rejectBiAnnual, { isLoading: rejectLoading }] =
    useRejectBiAnnualSubmissionMutation();

  const { data: selectedApprovalData, isLoading: selectedApprovalLoading } =
    useGetBiAnnualApprovalByIdQuery(selectedApprovalId, {
      skip: !selectedApprovalId,
    });

  const performanceCounts = useMemo(() => {
    const performance = dashboardData?.result?.approval?.performance || 0;

    return {
      forApproval: performance,
      approved: 0,
    };
  }, [dashboardData]);

  const handleTabChange = useCallback((event, newValue) => {
    setActiveTab(newValue);
    setSearchQuery("");
  }, []);

  const handleSearchChange = useCallback((newSearchQuery) => {
    setSearchQuery(newSearchQuery);
  }, []);

  const handleRowClick = useCallback((approval) => {
    setSelectedApprovalId(approval.id);
    setDetailsDialog({
      open: true,
      submission: approval,
    });
  }, []);

  const handleApprove = useCallback(
    async ({ comments, reason }) => {
      const { submission } = detailsDialog;
      try {
        const payload = {
          id: submission.id,
          comments,
          reason,
        };

        await approveBiAnnual(payload).unwrap();
        enqueueSnackbar("Performance evaluation approved successfully!", {
          variant: "success",
        });
        refetchDashboard();
        setDetailsDialog({ open: false, submission: null });
        setSelectedApprovalId(null);
      } catch (error) {
        enqueueSnackbar(
          error?.data?.message || "Failed to approve performance evaluation",
          { variant: "error" },
        );
      }
    },
    [detailsDialog, approveBiAnnual, enqueueSnackbar, refetchDashboard],
  );

  const handleReject = useCallback(
    async ({ comments, reason }) => {
      const { submission } = detailsDialog;
      try {
        const payload = {
          id: submission.id,
          comments,
          reason,
        };

        await rejectBiAnnual(payload).unwrap();
        enqueueSnackbar("Performance evaluation returned successfully!", {
          variant: "success",
        });
        refetchDashboard();
        setDetailsDialog({ open: false, submission: null });
        setSelectedApprovalId(null);
      } catch (error) {
        enqueueSnackbar(
          error?.data?.message || "Failed to return performance evaluation",
          { variant: "error" },
        );
      }
    },
    [detailsDialog, rejectBiAnnual, enqueueSnackbar, refetchDashboard],
  );

  const handleDetailsDialogClose = useCallback(() => {
    setDetailsDialog({ open: false, submission: null });
    setSelectedApprovalId(null);
  }, []);

  const renderStatusChip = useCallback(
    (approvalStatus) => {
      const status = approvalStatus === "approved" ? "approved" : "pending";
      return (
        <Chip
          label={status.toUpperCase()}
          size="small"
          sx={customStyles.statusChip(status)}
        />
      );
    },
    [customStyles],
  );

  const tabsData = [
    {
      label: "FOR APPROVAL",
      approvalStatus: "pending",
      badgeCount: performanceCounts.forApproval,
    },
    {
      label: "APPROVED",
      approvalStatus: "approved",
      badgeCount: performanceCounts.approved,
    },
  ];

  const a11yProps = (index) => ({
    id: `biannual-approval-tab-${index}`,
    "aria-controls": `biannual-approval-tabpanel-${index}`,
  });

  return (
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
                ? "ANNUAL PERFORMACNCE APPROVALS"
                : "ANNUAL PERFORMANCE EVALUATION APPROVALS"}
            </Typography>
          </Box>

          <CustomSearchBar
            searchQuery={searchQuery}
            setSearchQuery={handleSearchChange}
            isLoading={false}
          />
        </Box>

        <Box sx={styles.tabsSection}>
          <StyledTabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="Annual Performance Evaluation Approval tabs"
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
              <BiAnnualApprovalTable
                approvalStatus={tab.approvalStatus}
                searchQuery={searchQuery}
                isMobile={isMobile}
                isVerySmall={isVerySmall}
                onRowClick={handleRowClick}
                renderStatusChip={renderStatusChip}
              />
            </TabPanel>
          ))}
        </Box>

        <BiAnnualApprovalDialog
          open={detailsDialog.open}
          onClose={handleDetailsDialogClose}
          approval={selectedApprovalData?.result || detailsDialog.submission}
          onApprove={handleApprove}
          onReject={handleReject}
          isLoading={approveLoading || rejectLoading}
          isLoadingData={selectedApprovalLoading}
          styles={customStyles}
        />
      </Box>
    </FormProvider>
  );
};

export default BiAnnualApproval;
