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
  Menu,
  MenuItem,
  Chip,
  Tooltip,
  Skeleton,
  useTheme,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import RestoreIcon from "@mui/icons-material/Restore";
import CancelIcon from "@mui/icons-material/Cancel";
import { styles } from "../manpowerform/FormSubmissionStyles";
import { getChipColors } from "../../../reusable-components/detail/DetailParts";
import ConfirmationDialog from "../../../styles/ConfirmationDialog";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";
import ActivityHistoryDialog from "../../../reusable-components/activity-history/ActivityHistoryDialog";

const MrfTable = ({
  submissionsList,
  isLoadingState,
  error,
  handleRowClick,
  handleMenuOpen,
  handleMenuClose,
  menuAnchor,
  searchQuery,
  statusFilter,
  hideActions = false,
  onCancel,
  onUpdate,
  onResubmit,
  refetch,
}) => {
  const theme = useTheme();
  const [historyDialogOpen, setHistoryDialogOpen] = React.useState(false);
  const [selectedMrfHistory, setSelectedMrfHistory] = React.useState(null);
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [selectedSubmissionForCancel, setSelectedSubmissionForCancel] =
    React.useState(null);
  const [cancelRemarks, setCancelRemarks] = React.useState("");

  // Title only; the job level line ("S1") under it was removed.
  const renderPosition = (positionTitle) => {
    if (!positionTitle) return "-";
    return (
      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "16px" }}>
        {positionTitle}
      </Typography>
    );
  };

  const renderStatusChip = (submission) => {
    const sortedActivityLog = [...(submission.activity_log || [])].sort(
      (a, b) => a.sort_index - b.sort_index,
    );

    const latestActivity = sortedActivityLog.find((activity) => {
      const eventType = activity.event_type?.toLowerCase() || "";
      return eventType !== "upcoming" && eventType !== "data updated";
    });

    const status = latestActivity?.event_type?.toLowerCase() || "unknown";

    const statusConfig = {
      pending: {
        color: "#f57c00",
        bgColor: "#fff8e1",
        label: "FOR APPROVAL",
      },
      rejected: {
        color: "#d32f2f",
        bgColor: "#ffebee",
        label: "REJECTED",
      },
      approved: {
        color: "#1976d2",
        bgColor: "#e3f2fd",
        label: "FOR RECEIVING",
      },
      returned: {
        color: "#d32f2f",
        bgColor: "#ffebee",
        label: "RETURNED",
      },
      received: {
        color: "#2e7d32",
        bgColor: "#e8f5e8",
        label: "RECEIVED",
      },
      cancelled: {
        color: "var(--text-muted)",
        bgColor: "#f5f5f5",
        label: "CANCELLED",
      },
      resubmitted: {
        color: "#f57c00",
        bgColor: "#fff8e1",
        label: "FOR APPROVAL",
      },
      submitted: {
        color: "#f57c00",
        bgColor: "#fff8e1",
        label: "FOR APPROVAL",
      },
      "for receiving": {
        color: "#ff9800",
        bgColor: "#fff3e0",
        label: "FOR RECEIVING",
      },
    };

    const found = statusConfig[status] || {
      label: status?.toUpperCase() || "UNKNOWN",
    };
    // Colours from the shared chip map, so the row matches its window (F86).
    const config = { ...found, ...getChipColors(found.label) };

    return (
      <Chip label={config.label} size="small" sx={styles.statusChip(config)} />
    );
  };

  const handleViewActivityClick = (e, submission) => {
    e.stopPropagation();
    setSelectedMrfHistory(submission);
    setHistoryDialogOpen(true);
  };

  const handleHistoryDialogClose = () => {
    setHistoryDialogOpen(false);
    setSelectedMrfHistory(null);
  };

  const handleCancelClick = (e, submission) => {
    e.stopPropagation();
    handleMenuClose(submission.id);
    setSelectedSubmissionForCancel(submission);
    setCancelRemarks("");
    setShowCancelDialog(true);
  };

  const handleCancelDialogClose = () => {
    setShowCancelDialog(false);
    setSelectedSubmissionForCancel(null);
    setCancelRemarks("");
  };

  const handleCancelSuccess = () => {
    handleCancelDialogClose();
    if (onCancel) {
      onCancel();
    }
  };

  const canCancelSubmission = (submission) => {
    const status = submission?.status?.toUpperCase() || "";
    if (status === "RECEIVED" || status === "CANCELLED") {
      return false;
    }
    return submission?.actions?.can_cancel === true;
  };

  const canUpdateSubmission = (submission) => {
    const status = submission?.status?.toUpperCase() || "";
    if (
      status === "RECEIVED" ||
      status === "CANCELLED" ||
      status === "RETURNED"
    ) {
      return false;
    }
    return true;
  };

  const canResubmitSubmission = (submission) => {
    const status = submission?.status?.toUpperCase() || "";
    if (status === "RECEIVED" || status === "CANCELLED") {
      return false;
    }
    return submission?.actions?.can_resubmit === true;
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

  const filteredSubmissions = React.useMemo(() => {
    if (!statusFilter) return submissionsList;
    return submissionsList.filter(
      (submission) =>
        submission.status?.toUpperCase() === statusFilter.toUpperCase(),
    );
  }, [submissionsList, statusFilter]);

  const getNoDataMessage = () => {
    if (statusFilter) {
      const statusLabels = {
        PENDING: "pending",
        APPROVED: "approved",
        REJECTED: "rejected",
        RECEIVED: "received",
        CANCELLED: "cancelled",
        RETURNED: "returned",
      };
      const statusLabel =
        statusLabels[statusFilter] || statusFilter.toLowerCase();
      return searchQuery
        ? `No ${statusLabel} submissions found for "${searchQuery}"`
        : `No ${statusLabel} submissions found`;
    }
    return searchQuery
      ? `No submissions found for "${searchQuery}"`
      : "No submissions found";
  };

  const shouldShowActionsColumn =
    !hideActions &&
    filteredSubmissions.some(
      (submission) =>
        canCancelSubmission(submission) ||
        canUpdateSubmission(submission) ||
        canResubmitSubmission(submission),
    );
  const totalColumns = shouldShowActionsColumn ? 7 : 6;

  return (
    <>
      <TableContainer sx={styles.tableContainerStyles}>
        <Table
          stickyHeader
          sx={{
            minWidth: 1200,
            height: isLoadingState || filteredSubmissions.length === 0 ? "100%" : "auto",
          }}>
          <TableHead>
            <TableRow>
              <TableCell sx={styles.columnStyles.referenceNumber}>
                REFERENCE NO.
              </TableCell>
              <TableCell sx={styles.columnStyles.position}>POSITION</TableCell>
              <TableCell sx={styles.columnStyles.formName}>
                REQUISITION TYPE
              </TableCell>
              <TableCell sx={styles.columnStyles.formName}>
                EMPLOYEE TO BE REPLACED
              </TableCell>
              <TableCell sx={styles.columnStyles.status}>STATUS</TableCell>
              <TableCell align="center" sx={styles.columnStyles.history}>
                HISTORY
              </TableCell>
              {shouldShowActionsColumn && (
                <TableCell align="center" sx={styles.columnStyles.actions}>
                  ACTIONS
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody
            sx={{
              height: isLoadingState || filteredSubmissions.length === 0 ? "100%" : "auto",
            }}>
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
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        height={24}
                        width={120}
                        sx={{ borderRadius: "12px" }}
                      />
                    </TableCell>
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
            ) : filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((submission) => (
                <TableRow
                  key={submission.id}
                  onClick={() => handleRowClick(submission)}
                  sx={styles.tableRowHover(theme)}>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.referenceNumber,
                      ...styles.cellContentStyles,
                      ...styles.referenceNumberCell,
                    }}>
                    {submission.reference_number}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.position,
                      ...styles.cellContentStyles,
                    }}>
                    {renderPosition(submission.position_title)}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.formName,
                      ...styles.cellContentStyles,
                    }}>
                    {submission.requisition_type || "-"}
                  </TableCell>
                  {/* Null on additional manpower (no one is replaced). */}
                  <TableCell
                    sx={{
                      ...styles.columnStyles.formName,
                      ...styles.cellContentStyles,
                    }}>
                    {submission.employee_to_be_replaced?.full_name || (
                      <span style={{ color: "#9ca3af" }}>—</span>
                    )}
                  </TableCell>
                  <TableCell sx={styles.columnStyles.status}>
                    {renderStatusChip(submission)}
                  </TableCell>
                  <TableCell align="center" sx={styles.columnStyles.history}>
                    {renderActivityLog(submission)}
                  </TableCell>
                  {shouldShowActionsColumn && (
                    <TableCell align="center" sx={styles.columnStyles.actions}>
                      {(canCancelSubmission(submission) ||
                        canUpdateSubmission(submission) ||
                        canResubmitSubmission(submission)) && (
                        <>
                          <Tooltip title="Actions">
                            <IconButton
                              onClick={(e) => handleMenuOpen(e, submission)}
                              size="small"
                              sx={styles.actionIconButton(theme)}>
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Menu
                            // Keep clicks (incl. click-away) from reaching the row, which opens the record.
                            onClick={(e) => e.stopPropagation()}
                            anchorEl={menuAnchor[submission.id]}
                            open={Boolean(menuAnchor[submission.id])}
                            onClose={() => handleMenuClose(submission.id)}
                            transformOrigin={{
                              horizontal: "right",
                              vertical: "top",
                            }}
                            anchorOrigin={{
                              horizontal: "right",
                              vertical: "bottom",
                            }}
                            PaperProps={{
                              sx: styles.actionMenu(theme),
                            }}
                            sx={{
                              zIndex: 10000,
                            }}>
                            {canCancelSubmission(submission) && (
                              <MenuItem
                                onClick={(e) =>
                                  handleCancelClick(e, submission)
                                }
                                sx={styles.cancelMenuItem}>
                                <CancelIcon fontSize="small" sx={{ mr: 1 }} />
                                Cancel Request
                              </MenuItem>
                            )}
                          </Menu>
                        </>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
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

      <ConfirmationDialog
        open={showCancelDialog}
        onClose={handleCancelDialogClose}
        action="cancel"
        itemId={selectedSubmissionForCancel?.id}
        itemName={`${selectedSubmissionForCancel?.reference_number || "N/A"}`}
        module="Manpower Requisition Form"
        showRemarks={true}
        remarks={cancelRemarks}
        onRemarksChange={setCancelRemarks}
        remarksRequired={true}
        remarksLabel="Cancellation Remarks *"
        remarksPlaceholder="Please provide a reason for cancellation (minimum 10 characters)"
        onSuccess={handleCancelSuccess}
      />

      <ActivityHistoryDialog
        open={historyDialogOpen}
        onClose={handleHistoryDialogClose}
        data={selectedMrfHistory}
        type="mrf"
        title="Activity Logs"
      />
    </>
  );
};

export default MrfTable;
