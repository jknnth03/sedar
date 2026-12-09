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
import VisibilityIcon from "@mui/icons-material/Visibility";
import { styles } from "../manpowerform/FormSubmissionStyles";
import ConfirmationDialog from "../../../styles/ConfirmationDialog";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";
import ActivityHistoryDialog from "../../../reusable-components/activity-history/ActivityHistoryDialog";
import BatchChip from "./BatchChip";

const DataChangeMDATable = ({
  submissionsList,
  isLoadingState,
  error,
  handleRowClick,
  handleMenuOpen,
  handleMenuClose,
  menuAnchor,
  searchQuery,
  statusFilter,
  onCancel,
}) => {
  const theme = useTheme();
  const [historyDialogOpen, setHistoryDialogOpen] = React.useState(false);
  const [selectedDataChangeHistory, setSelectedDataChangeHistory] =
    React.useState(null);
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [selectedSubmissionForCancel, setSelectedSubmissionForCancel] =
    React.useState(null);
  const [cancelRemarks, setCancelRemarks] = React.useState("");

  const getMovementTypeLabel = (movementType) => {
    return movementType || "-";
  };

  const getMdaReferenceNumber = (submission) => {
    return (
      submission.mda_reference_number ||
      submission.mda_reference ||
      submission.reference_number ||
      "-"
    );
  };

  const renderEmployee = (employeeName, employeeCode) => {
    if (!employeeName) return "-";
    return (
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "1rem" }}>
          {employeeName}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontSize: "0.875rem" }}>
          {employeeCode || ""}
        </Typography>
      </Box>
    );
  };

  const renderStatusChip = (submission) => {
    const statusConfig = {
      "pending mda creation": {
        color: "#f57c00",
        bgColor: "#fff8e1",
        label: "PENDING MDA CREATION",
      },
      "mda in progress": {
        color: "#1976d2",
        bgColor: "#e3f2fd",
        label: "MDA IN PROGRESS",
      },
      "mda completed": {
        color: "#2e7d32",
        bgColor: "#e8f5e8",
        label: "MDA COMPLETED",
      },
      "mda cancelled": {
        color: "#d32f2f",
        bgColor: "#ffebee",
        label: "MDA CANCELLED",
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
      completed: {
        color: "#2e7d32",
        bgColor: "#e8f5e8",
        label: "COMPLETED",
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
      "in progress": {
        color: "#1976d2",
        bgColor: "#e3f2fd",
        label: "IN PROGRESS",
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
    setSelectedDataChangeHistory(submission);
    setHistoryDialogOpen(true);
  };

  const handleHistoryDialogClose = () => {
    setHistoryDialogOpen(false);
    setSelectedDataChangeHistory(null);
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
    if (submission?.actions?.can_cancel === true) {
      return true;
    }

    const status = submission.status?.toLowerCase();
    return status === "mda in progress";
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

  const getNoDataMessage = () => {
    if (statusFilter) {
      const statusLabels = {
        "PENDING MDA CREATION": "pending MDA creation",
        "MDA IN PROGRESS": "MDA in progress",
        "MDA COMPLETED": "MDA completed",
        "MDA CANCELLED": "MDA cancelled",
      };
      const statusLabel =
        statusLabels[statusFilter] || statusFilter.toLowerCase();
      return searchQuery
        ? `No ${statusLabel} submissions found for "${searchQuery}"`
        : `No ${statusLabel} submissions found`;
    }
    return searchQuery
      ? `No results found for "${searchQuery}"`
      : "No MDA submissions found";
  };

  const totalColumns = 7;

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
              <TableCell sx={styles.columnStyles.referenceNumber}>
                MDA REFERENCE NO.
              </TableCell>
              <TableCell sx={styles.columnStyles.formName}>
                MOVEMENT TYPE
              </TableCell>
              <TableCell sx={styles.columnStyles.position}>EMPLOYEE</TableCell>
              <TableCell sx={styles.columnStyles.status}>STATUS</TableCell>
              <TableCell align="center" sx={styles.columnStyles.history}>
                HISTORY
              </TableCell>
              <TableCell align="center" sx={styles.columnStyles.actions}>
                ACTIONS
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody
            sx={{
              height: submissionsList.length === 0 ? "100%" : "auto",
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
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                      <Skeleton animation="wave" height={20} width="60%" />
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
                    <TableCell align="center">
                      <Skeleton
                        animation="wave"
                        variant="circular"
                        width={32}
                        height={32}
                        sx={{ margin: "0 auto" }}
                      />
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
              submissionsList.map((submission) => (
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
                    {submission.reference_number || "-"}
                    {submission.batch_reference && (
                      <div>
                        <BatchChip reference={submission.batch_reference} />
                      </div>
                    )}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.referenceNumber,
                      ...styles.cellContentStyles,
                      ...styles.referenceNumberCell,
                    }}>
                    {getMdaReferenceNumber(submission)}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.formName,
                      ...styles.cellContentStyles,
                    }}>
                    {getMovementTypeLabel(submission.movement_type)}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.position,
                      ...styles.cellContentStyles,
                    }}>
                    {renderEmployee(
                      submission.employee_name,
                      submission.employee_code,
                    )}
                  </TableCell>
                  <TableCell sx={styles.columnStyles.status}>
                    {renderStatusChip(submission)}
                  </TableCell>
                  <TableCell align="center" sx={styles.columnStyles.history}>
                    {renderActivityLog(submission)}
                  </TableCell>
                  <TableCell align="center" sx={styles.columnStyles.actions}>
                    <Tooltip title="Actions">
                      <IconButton
                        onClick={(e) => handleMenuOpen(e, submission)}
                        size="small"
                        sx={styles.actionIconButton(theme)}>
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Menu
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
                      <MenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowClick(submission);
                          handleMenuClose(submission.id);
                        }}
                        sx={styles.viewMenuItem}>
                        <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
                        View Details
                      </MenuItem>
                      <MenuItem
                        onClick={(e) => {
                          handleCancelClick(e, submission);
                        }}
                        disabled={!canCancelSubmission(submission)}
                        sx={
                          canCancelSubmission(submission)
                            ? styles.cancelMenuItem
                            : styles.cancelMenuItemDisabled
                        }>
                        <CancelIcon fontSize="small" sx={{ mr: 1 }} />
                        Cancel MDA
                      </MenuItem>
                    </Menu>
                  </TableCell>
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
      <ActivityHistoryDialog
        open={historyDialogOpen}
        onClose={handleHistoryDialogClose}
        data={selectedDataChangeHistory}
        type="datachange"
        title="Activity Logs"
      />
      <ConfirmationDialog
        open={showCancelDialog}
        onClose={handleCancelDialogClose}
        action="cancel"
        itemId={selectedSubmissionForCancel?.id}
        itemName={selectedSubmissionForCancel?.reference_number || "N/A"}
        module="Data Change Request"
        showRemarks={true}
        remarks={cancelRemarks}
        onRemarksChange={setCancelRemarks}
        remarksRequired={true}
        remarksLabel="Cancellation Remarks *"
        remarksPlaceholder="Please provide a reason for cancellation (minimum 10 characters)"
        onSuccess={handleCancelSuccess}
      />
    </>
  );
};

export default DataChangeMDATable;
