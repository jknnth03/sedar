import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  IconButton,
  Tooltip,
  Paper,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import RefreshIcon from "@mui/icons-material/Refresh";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import PrintIcon from "@mui/icons-material/Print";
import ReceiptIcon from "@mui/icons-material/Receipt";
import AssignmentIcon from "@mui/icons-material/Assignment";
import TimelineIcon from "@mui/icons-material/Timeline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import FulfilledIcon from "@mui/icons-material/CheckCircle";
import ReopenedIcon from "@mui/icons-material/LockOpen";
import dayjs from "dayjs";

const ActivityHistoryDialog = ({
  open,
  onClose,
  data,
  type = "default",
  title = "Activity Logs",
}) => {
  const getHeaderFields = () => {
    switch (type) {
      case "mrf":
        return [
          { label: "Position Title", value: data?.position_title },
          { label: "Job Level", value: data?.job_level },
          { label: "Reference Number", value: data?.reference_number },
          { label: "Requisition Type", value: data?.requisition_type },
        ];
      case "datachange":
        return [
          { label: "Full Name", value: data?.employee_name },
          {
            label: "Employee #",
            value: data?.employee_number || data?.employee_code,
          },
          { label: "Reference Number", value: data?.reference_number },
        ];
      case "biannual":
        return [
          { label: "Employee Name", value: data?.employee_name },
          { label: "Employee #", value: data?.employee_code },
          { label: "Reference Number", value: data?.reference_number },
          { label: "Position", value: data?.position_name, fullWidth: true },
        ];
      default:
        return [{ label: "Reference Number", value: data?.reference_number }];
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: "#f57c00",
      "in progress": "#4CAF50",
      requested: "#4CAF50",
      approved: "#4CAF50",
      rejected: "#f44336",
      cancelled: "#ff6b35",
      completed: "#4CAF50",
      upcoming: "#e0e0e0",
      submitted: "#4CAF50",
      printed: "#4CAF50",
      "item received": "#4CAF50",
      received: "#4CAF50",
      resubmitted: "#ff9800",
      returned: "#f44336",
      "data updated": "#2196f3",
      "awaiting resubmission": "#4c00ffff",
      "for approval": "#1976d2",
      "awaiting approval": "#9c27b0",
      "for receiving": "#ff9800",
      "pending mda creation": "#f57c00",
      "for mda processing": "#1976d2",
      "mda for approval": "#9c27b0",
      fulfilled: "#4CAF50",
      // B39: an MRF back to open after a DA employee wasn't made permanent.
      reopened: "#1976d2",
    };
    return statusColors[status?.toLowerCase()] || "#f57c00";
  };

  const getStatusIcon = (activity) => {
    const eventType = (
      activity?.event_type ||
      activity?.status ||
      activity?.action ||
      "PENDING"
    ).toLowerCase();
    let IconComponent;
    switch (eventType) {
      case "rejected":
        IconComponent = CloseIcon;
        break;
      case "approved":
      case "completed":
      case "received":
        IconComponent = CheckIcon;
        break;
      case "submitted":
      case "resubmitted":
        IconComponent = SendIcon;
        break;
      case "returned":
        IconComponent = RefreshIcon;
        break;
      case "printed":
        IconComponent = PrintIcon;
        break;
      case "item received":
        IconComponent = ReceiptIcon;
        break;
      case "fulfilled":
        IconComponent = FulfilledIcon;
        break;
      case "reopened":
        IconComponent = ReopenedIcon;
        break;
      case "pending":
      case "in progress":
      case "awaiting resubmission":
      case "awaiting approval":
      case "for approval":
      case "for receiving":
      case "upcoming":
      case "pending mda creation":
      case "for mda processing":
      case "mda for approval":
        IconComponent = HourglassEmptyIcon;
        break;
      case "cancelled":
        IconComponent = CancelIcon;
        break;
      case "data updated":
        IconComponent = EditIcon;
        break;
      default:
        IconComponent = AssignmentIcon;
        break;
    }
    return IconComponent;
  };

  const TimelineStep = ({ activity, index, isLast, isCompleted }) => {
    const IconComponent = getStatusIcon(activity);
    const statusColor = getStatusColor(
      activity?.event_type || activity?.status || activity?.action,
    );

    const isRejectedOrReturned =
      (
        activity?.event_type ||
        activity?.status ||
        activity?.action ||
        ""
      ).toLowerCase() === "rejected" ||
      (
        activity?.event_type ||
        activity?.status ||
        activity?.action ||
        ""
      ).toLowerCase() === "returned";

    return (
      <Box
        sx={{
          position: "relative",
          display: "flex",
          alignItems: "flex-start",
        }}>
        {!isLast && (
          <Box
            sx={{
              position: "absolute",
              left: "15px",
              top: "32px",
              width: "2px",
              height: "40px",
              backgroundColor: isCompleted
                ? isRejectedOrReturned
                  ? "#d32f2f"
                  : statusColor
                : "var(--bg-subtle)",
              zIndex: 1,
            }}
          />
        )}

        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            backgroundColor: isCompleted
              ? isRejectedOrReturned
                ? "#d32f2f"
                : statusColor
              : "var(--bg-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "1rem",
            fontWeight: "bold",
            zIndex: 2,
            position: "relative",
          }}>
          <IconComponent fontSize="small" />
        </Box>

        <Paper
          elevation={1}
          sx={{
            ml: 3,
            flex: 1,
            p: 2.5,
            backgroundColor: "var(--bg-paper)",
            borderRadius: 2,
            border: "1px solid var(--border-color)",
            transition: "all 0.2s ease-in-out",
            "&:hover": { boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
          }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: isRejectedOrReturned
                    ? "#d32f2f"
                    : "var(--accent-on-bg)",
                  fontSize: "1rem",
                  textTransform: "uppercase",
                  mb: 1,
                }}>
                {activity?.event_type ||
                  activity?.status ||
                  activity?.action ||
                  "PENDING"}
              </Typography>

              {activity?.description && (
                <Typography
                  variant="body2"
                  sx={{ color: "var(--text-muted)", mb: 1 }}>
                  {activity.description}
                </Typography>
              )}

              <Typography
                variant="body2"
                sx={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>
                {activity?.timestamp
                  ? dayjs(activity.timestamp).format("MMM D, YYYY • h:mm A")
                  : (
                        activity?.event_type ||
                        activity?.status ||
                        activity?.action
                      )?.toLowerCase() === "upcoming"
                    ? "Pending"
                    : ""}
              </Typography>

              {activity?.aging && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mt: 1.5,
                    padding: "6px 12px",
                    borderRadius: 1,
                    width: "fit-content",
                  }}>
                  <AccessTimeIcon
                    sx={{ fontSize: "1rem", color: "#d32f2f", mr: 1 }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#d32f2f",
                      fontSize: "0.8125rem",
                      fontWeight: 500,
                    }}>
                    Aging: {activity.aging}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ textAlign: "right" }}>
              <Typography
                variant="body1"
                sx={{ color: "var(--text-muted)", fontSize: "1rem" }}>
                {activity?.actor?.full_name ||
                  activity?.actor?.username ||
                  "Unknown"}
              </Typography>

              {activity?.actor?.title && (
                <Typography
                  variant="caption"
                  sx={{
                    color: "var(--accent-on-bg)",
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    mt: 0.5,
                  }}>
                  {activity.actor.title}
                </Typography>
              )}
            </Box>
          </Box>
        </Paper>
      </Box>
    );
  };

  if (!data || !data.activity_log || !Array.isArray(data.activity_log)) {
    return null;
  }

  const sortedActivityLog = [...data.activity_log].sort(
    (a, b) => a.sort_index - b.sort_index,
  );

  const headerFields = getHeaderFields();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3, minHeight: "600px", maxHeight: "90vh" },
      }}>
      <DialogContent
        sx={{
          px: 4,
          py: 4,
          backgroundColor: "var(--bg-paper)",
          position: "relative",
        }}>
        <Tooltip title="Close">
          <IconButton
            aria-label="Close"
            onClick={onClose}
            sx={{
              position: "absolute",
              right: 16,
              top: 16,
              color: "var(--accent-on-bg)",
              "&:hover": { backgroundColor: "var(--bg-subtle)" },
            }}>
            <CloseIcon />
          </IconButton>
        </Tooltip>

        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: "var(--accent-on-bg)",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              mb: 3,
              display: "flex",
              alignItems: "center",
              fontSize: "1.125rem",
            }}>
            <Box
              sx={{
                width: 4,
                height: 24,
                backgroundColor: "#FF4500",
                borderRadius: 1,
                mr: 2,
              }}
            />
            {title}
            <TimelineIcon
              sx={{ color: "#FF4500", fontSize: "1.5rem", ml: 0.5 }}
            />
          </Typography>

          <Box
            sx={{
              mb: 4,
              display: "flex",
              flexWrap: "wrap",
              pl: 3,
            }}>
            {headerFields.map((field, index) => (
              <Box
                key={index}
                sx={{
                  flex: field.fullWidth ? "1 1 100%" : "1 1 auto",
                  mr: field.fullWidth ? 0 : 3,
                  mb: field.fullWidth ? 3 : 0,
                  minWidth: field.fullWidth ? "100%" : "0",
                }}>
                <Typography
                  variant="h6"
                  sx={{
                    color: "var(--accent-on-bg)",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.3px",
                    mb: 1,
                    fontSize: "0.875rem",
                  }}>
                  {field.label}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: "var(--text-muted)", fontSize: "1rem" }}>
                  {field.value || "N/A"}
                </Typography>
              </Box>
            ))}
          </Box>

          {data?.submission_title && (
            <Box sx={{ pl: 3, mb: 3 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: "var(--accent-on-bg)",
                  textTransform: "uppercase",
                  letterSpacing: "0.3px",
                  mb: 1,
                  fontSize: "0.875rem",
                }}>
                Submission Title
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "var(--text-muted)", fontSize: "1rem" }}>
                {data.submission_title}
              </Typography>
            </Box>
          )}

          <Box sx={{ pl: 2 }}>
            {sortedActivityLog.map((activity, index) => (
              <Box
                key={activity.id || index}
                sx={{
                  mb: index === sortedActivityLog.length - 1 ? 0 : 2,
                }}>
                <TimelineStep
                  activity={activity}
                  index={index}
                  isLast={index === sortedActivityLog.length - 1}
                  isCompleted={true}
                />
              </Box>
            ))}
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ActivityHistoryDialog;
