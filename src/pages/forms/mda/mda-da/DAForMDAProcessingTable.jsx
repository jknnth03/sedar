import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  IconButton,
  Chip,
  Tooltip,
  Skeleton,
  useTheme,
  Menu,
  MenuItem,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import dayjs from "dayjs";
import { styles } from "../../manpowerform/FormSubmissionStyles";
import NoDataFound from "../../../../reusable-components/nodatafound/NoDataFound";
import ActivityHistoryDialog from "../../../../reusable-components/activity-history/ActivityHistoryDialog";

const DAForMDAProcessingTable = ({
  submissionsList = [],
  isLoadingState,
  error,
  handleRowClick,
  handleMenuOpen,
  handleMenuClose,
  handleEditSubmission,
  menuAnchor = {},
  searchQuery,
  selectedFilters = [],
  showArchived = false,
  hideStatusColumn = false,
  forMDAProcessing = false,
  onCreateMDA,
  onCancel,
}) => {
  const theme = useTheme();
  const [historyDialogOpen, setHistoryDialogOpen] = React.useState(false);
  const [selectedMdaHistory, setSelectedMdaHistory] = React.useState(null);

  const renderEmployee = (submission) => {
    if (!submission?.employee_name) return "-";
    return (
      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "16px" }}>
        {submission.employee_name}
      </Typography>
    );
  };

  const renderStatusChip = (submission) => {
    const statusConfig = {
      "pending mda creation": {
        color: "#f57c00",
        bgColor: "#fff8e1",
        label: "PENDING MDA CREATION",
      },
      pending: {
        color: "#f57c00",
        bgColor: "#fff8e1",
        label: "PENDING",
      },
      approved: {
        color: "#2e7d32",
        bgColor: "#e8f5e8",
        label: "APPROVED",
      },
      received: {
        color: "#2e7d32",
        bgColor: "#e8f5e8",
        label: "RECEIVED",
      },
      rejected: {
        color: "#d32f2f",
        bgColor: "#ffebee",
        label: "REJECTED",
      },
      cancelled: {
        color: "var(--text-muted)",
        bgColor: "#f5f5f5",
        label: "CANCELLED",
      },
      returned: {
        color: "#d32f2f",
        bgColor: "#ffebee",
        label: "RETURNED",
      },
    };

    const status = submission.status?.toLowerCase();
    const config = statusConfig[status] || {
      color: "var(--text-muted)",
      bgColor: "#f5f5f5",
      label: status?.toUpperCase() || "UNKNOWN",
    };

    return (
      <Chip label={config.label} size="small" sx={styles.statusChip(config)} />
    );
  };

  const handleViewActivityClick = (e, submission) => {
    e.stopPropagation();
    setSelectedMdaHistory(submission);
    setHistoryDialogOpen(true);
  };

  const handleHistoryDialogClose = () => {
    setHistoryDialogOpen(false);
    setSelectedMdaHistory(null);
  };

  const renderActivityLog = (submission) => {
    return (
      <Tooltip title="View History" arrow>
        <IconButton
          onClick={(e) => handleViewActivityClick(e, submission)}
          size="small"
          sx={styles.historyIconButton(theme)}>
          <RestoreIcon sx={{ fontSize: "1.25rem" }} />
        </IconButton>
      </Tooltip>
    );
  };

  const shouldShowActionsForSubmission = (submission) => {
    const status = submission?.status?.toLowerCase();
    return status !== "pending mda creation";
  };

  const shouldShowActionsColumn = React.useMemo(() => {
    if (!forMDAProcessing) return false;
    return submissionsList.some((submission) =>
      shouldShowActionsForSubmission(submission),
    );
  }, [forMDAProcessing, submissionsList]);

  const renderActionMenu = (submission) => {
    if (!forMDAProcessing || !handleMenuOpen || !handleMenuClose) return null;
    if (!shouldShowActionsForSubmission(submission)) return null;

    return (
      <>
        <IconButton onClick={(e) => handleMenuOpen(e, submission)} size="small">
          <MoreVertIcon />
        </IconButton>
        <Menu
          anchorEl={menuAnchor?.[submission.id]}
          open={Boolean(menuAnchor?.[submission.id])}
          onClose={() => handleMenuClose(submission.id)}>
          <MenuItem
            onClick={() => {
              handleMenuClose(submission.id);
              if (onCreateMDA) onCreateMDA(submission);
            }}>
            Create MDA
          </MenuItem>
          {handleEditSubmission && (
            <MenuItem
              onClick={() => {
                handleMenuClose(submission.id);
                handleEditSubmission(submission);
              }}>
              Edit Submission
            </MenuItem>
          )}
        </Menu>
      </>
    );
  };

  const getNoDataMessage = () => {
    if (searchQuery) {
      return `No results for "${searchQuery}"`;
    }
    return "";
  };

  const totalColumns =
    (hideStatusColumn ? 0 : 1) + (shouldShowActionsColumn ? 1 : 0) + 6;

  return (
    <>
      <TableContainer sx={styles.tableContainerStyles}>
        <Table
          stickyHeader
          sx={{
            minWidth: 1200,
            height: submissionsList.length === 0 ? "100%" : "auto",
          }}>
          <TableHead>
            <TableRow>
              <TableCell sx={styles.columnStyles.referenceNumber}>
                REFERENCE NO.
              </TableCell>
              <TableCell sx={styles.columnStyles.position}>EMPLOYEE</TableCell>
              <TableCell sx={styles.columnStyles.formName}>
                FROM POSITION → TO POSITION
              </TableCell>
              <TableCell sx={styles.columnStyles.formName}>DA PERIOD</TableCell>
              {!hideStatusColumn && (
                <TableCell sx={styles.columnStyles.status}>STATUS</TableCell>
              )}
              <TableCell align="center" sx={styles.columnStyles.history}>
                HISTORY
              </TableCell>
              {shouldShowActionsColumn && (
                <TableCell align="center" sx={styles.columnStyles.actions}>
                  ACTIONS
                </TableCell>
              )}
              <TableCell sx={styles.columnStyles.dateCreated}>
                DATE SUBMITTED
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody
            sx={{ height: submissionsList.length === 0 ? "100%" : "auto" }}>
            {isLoadingState ? (
              <>
                {[...Array(5)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                      <Skeleton animation="wave" height={20} width="60%" />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    {!hideStatusColumn && (
                      <TableCell>
                        <Skeleton
                          animation="wave"
                          height={24}
                          width={120}
                          sx={{ borderRadius: "12px" }}
                        />
                      </TableCell>
                    )}
                    <TableCell align="center">
                      <Skeleton
                        animation="wave"
                        variant="circular"
                        width={32}
                        height={32}
                        sx={{ margin: "0 auto" }}
                      />
                    </TableCell>
                    {shouldShowActionsColumn && (
                      <TableCell align="center">
                        <Skeleton
                          animation="wave"
                          variant="circular"
                          width={32}
                          height={32}
                          sx={{ margin: "0 auto" }}
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : error ? (
              <TableRow>
                <TableCell
                  colSpan={totalColumns}
                  align="center"
                  sx={styles.errorCell}>
                  <Typography color="error">
                    Error loading data: {error.message || "Unknown error"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : submissionsList.length > 0 ? (
              submissionsList.map((submission) => {
                return (
                  <TableRow
                    key={submission.id}
                    onClick={() => {
                      if (handleRowClick) handleRowClick(submission);
                    }}
                    sx={styles.tableRowHover(theme)}>
                    <TableCell
                      sx={{
                        ...styles.columnStyles.referenceNumber,
                        ...styles.cellContentStyles,
                        ...styles.referenceNumberCell,
                      }}>
                      {submission.reference_number || "-"}
                    </TableCell>
                    <TableCell
                      sx={{
                        ...styles.columnStyles.position,
                        ...styles.cellContentStyles,
                      }}>
                      {renderEmployee(submission)}
                    </TableCell>
                    <TableCell
                      sx={{
                        ...styles.columnStyles.formName,
                        ...styles.cellContentStyles,
                      }}>
                      {`${submission.from_position?.title || "-"} → ${
                        submission.to_position?.title || "-"
                      }`}
                    </TableCell>
                    <TableCell
                      sx={{
                        ...styles.columnStyles.formName,
                        ...styles.cellContentStyles,
                      }}>
                      {submission.start_date && submission.end_date
                        ? `${dayjs(submission.start_date).format("MMM D, YYYY")} – ${dayjs(submission.end_date).format("MMM D, YYYY")}`
                        : "-"}
                    </TableCell>
                    {!hideStatusColumn && (
                      <TableCell sx={styles.columnStyles.status}>
                        {renderStatusChip(submission)}
                      </TableCell>
                    )}
                    <TableCell align="center" sx={styles.columnStyles.history}>
                      {renderActivityLog(submission)}
                    </TableCell>
                    {shouldShowActionsColumn && (
                      <TableCell
                        align="center"
                        sx={styles.columnStyles.actions}>
                        {renderActionMenu(submission)}
                      </TableCell>
                    )}
                    <TableCell
                      sx={{
                        ...styles.columnStyles.dateCreated,
                        ...styles.cellContentStyles,
                      }}>
                      {submission.created_at
                        ? dayjs(submission.created_at).format("MMM D, YYYY")
                        : "-"}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow
                sx={{
                  height: 0,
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
                    height: 0,
                    padding: 0,
                    border: "none",
                    borderBottom: "none",
                    pointerEvents: "none",
                    position: "relative",
                    "&:hover": {
                      backgroundColor: "transparent !important",
                      cursor: "default !important",
                    },
                  }}>
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                    <NoDataFound message="" subMessage={getNoDataMessage()} />
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ActivityHistoryDialog
        open={historyDialogOpen}
        onClose={handleHistoryDialogClose}
        data={selectedMdaHistory}
        type="datachange"
        title="MDA ACTIVITY LOGS"
      />
    </>
  );
};

export default DAForMDAProcessingTable;
