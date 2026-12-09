import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Box,
  Divider,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HelpIcon from "@mui/icons-material/Help";
import dayjs from "dayjs";
import MrfReadView, {
  toMrfView,
} from "../../../reusable-components/detail/MrfReadView";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  Fact,
  SectionLabel,
} from "../../../reusable-components/detail/DetailParts";

const ADDITIONAL_REQUISITION_NAME = "ADDITIONAL MANPOWER";

const getPersonName = (person) => {
  if (!person) return "";
  if (typeof person === "string") return person;
  return person.full_name || person.name || person.employee_name || "";
};

const resolveEmployeeToBeReplaced = (submissionData) => {
  const formDetails = submissionData?.form_details || {};
  const requisitionName = String(
    formDetails.requisition_type?.name || "",
  ).toUpperCase();

  if (requisitionName === ADDITIONAL_REQUISITION_NAME) return "";

  const candidates = [
    formDetails.replacement_info,
    formDetails.replacement,
    submissionData?.replacement_info,
    submissionData?.replacement,
  ].filter(Boolean);

  for (const candidate of candidates) {
    const name =
      getPersonName(candidate.details?.employee) ||
      getPersonName(candidate.employee) ||
      getPersonName(candidate.employee_to_be_replaced) ||
      getPersonName(candidate);
    if (name) return name;
  }

  return (
    getPersonName(formDetails.employee_to_be_replaced) ||
    getPersonName(formDetails.employee_to_be_replaced_id) ||
    ""
  );
};

const SubmissionDetailsDialog = ({
  open,
  onClose,
  submission,
  onApprove,
  onReject,
  isLoading = false,
  styles,
}) => {
  const [comments, setComments] = useState("");
  const [reason, setReason] = useState("");
  const [actionType, setActionType] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const handleApprove = () => {
    setActionType("approve");
    setConfirmAction("approve");
    setConfirmOpen(true);
  };

  const handleReject = () => {
    setActionType("reject");
    setConfirmAction("reject");
    setConfirmOpen(true);
  };

  const handleActionConfirm = () => {
    if (confirmAction === "approve") {
      onApprove({ comments });
    } else if (confirmAction === "reject") {
      onReject({ reason: reason.trim(), comments });
    }
    setConfirmOpen(false);
    handleReset();
  };

  const handleClose = () => {
    onClose();
    handleReset();
  };

  const handleReset = () => {
    setComments("");
    setReason("");
    setActionType(null);
    setConfirmAction(null);
  };

  const getConfirmationTitle = () =>
    confirmAction === "approve" ? "Confirm Approval" : "Confirm Rejection";

  const getConfirmationMessage = () =>
    confirmAction === "approve"
      ? "Are you sure you want to approve this request?"
      : "Are you sure you want to reject this request?";

  const getSubmissionDisplayName = () => {
    if (!submission) return "Unknown";
    const submissionData = submission.submission || submission;
    return (
      submissionData.form_details?.position?.title?.name ||
      "Manpower Requisition"
    );
  };

  // The MRF's reference (MRF-0009), like the receiving confirm; the record id
  // only when an old MRF has none.
  const getSubmissionReference = () => {
    if (!submission) return "";
    const submissionData = submission.submission || submission;
    return (
      submissionData.form_details?.reference_number || submissionData.id || ""
    );
  };

  const getConfirmButtonText = () =>
    confirmAction === "approve" ? "APPROVE" : "REJECT";

  const canConfirmReject = confirmAction === "reject" ? reason.trim() : true;

  if (!submission) return null;

  const submissionData = submission.submission || submission;
  const status = submission?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";

  const formDetails = submissionData?.form_details || {};
  const position = formDetails.position?.title?.name || "";
  const referenceNumber = formDetails.reference_number || "";
  const requestedBy = submissionData?.requested_by || "";
  const departmentName =
    formDetails.position?.charging?.department_name ||
    formDetails.position?.department_name ||
    "";
  const submittedOn = submissionData?.created_at
    ? dayjs(submissionData.created_at).format("MMM D, YYYY")
    : "";
  const actionedOn = submission?.actioned_at
    ? dayjs(submission.actioned_at).format("MMM D, YYYY · h:mm A")
    : "";

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Manpower Requisition Form"
          title={
            [referenceNumber, position].filter(Boolean).join(" · ") ||
            "Manpower Requisition"
          }
          status={status === "pending" ? "FOR APPROVAL" : status}
          requestedBy={requestedBy}
          meta={[departmentName, submittedOn]}
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        {/* Style B: one column, top to bottom (STYLE.md section 3). */}
        <Box sx={DETAIL_BODY_SX}>
          {/* Same facts, files and KPIs as the requester's view (F86). */}
          <MrfReadView mrf={toMrfView(submissionData)} />

          {/* Decided requests show what was decided; no comment box while
              pending (the reject reason is asked in its confirm). */}
          {isProcessed && (
            <>
              <Divider sx={{ my: 2.5 }} />
              <SectionLabel>Your decision</SectionLabel>
              <Box sx={{ maxWidth: 520 }}>
                <Typography sx={{ fontSize: "14px", color: "#4b5563" }}>
                  You {status} this request
                  {actionedOn ? ` on ${actionedOn}` : ""}.
                </Typography>
                {submission.reason && (
                  <Box sx={{ mt: 1.5 }}>
                    <Fact label="REASON" value={submission.reason} />
                  </Box>
                )}
                {submission.comments && (
                  <Box sx={{ mt: 1.5 }}>
                    <Fact label="COMMENTS" value={submission.comments} />
                  </Box>
                )}
              </Box>
            </>
          )}
        </Box>

        {!isProcessed && (
          <Box sx={DETAIL_FOOTER_SX}>
            <Button
              onClick={handleReject}
              variant="outlined"
              sx={{
                borderColor: "#dc3545",
                color: "#dc3545",
                width: 150,
                height: "40px",
                fontSize: "14px",
                fontWeight: 600,
                borderRadius: 1,
                "&:hover": {
                  borderColor: "#c82333",
                  backgroundColor: "rgba(220, 53, 69, 0.04)",
                },
              }}
              disabled={isLoading}
              startIcon={
                isLoading && actionType === "reject" ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CancelIcon />
                )
              }>
              {isLoading && actionType === "reject"
                ? "Processing..."
                : "Reject"}
            </Button>
            <Button
              onClick={handleApprove}
              variant="contained"
              sx={{
                backgroundColor: "#28a745",
                color: "white",
                width: 150,
                height: "40px",
                fontSize: "14px",
                fontWeight: 600,
                borderRadius: 1,
                boxShadow: "none",
                "&:hover": { backgroundColor: "#218838" },
              }}
              disabled={isLoading}
              startIcon={
                isLoading && actionType === "approve" ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CheckCircleIcon />
                )
              }>
              {isLoading && actionType === "approve"
                ? "Processing..."
                : "Approve"}
            </Button>
          </Box>
        )}
      </Dialog>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          },
        }}>
        <DialogTitle sx={{ textAlign: "center", pt: 3 }}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            mb={2}>
            <HelpIcon sx={{ fontSize: "3.75rem", color: "#ff4400" }} />
          </Box>
          <Typography
            variant="h6"
            fontWeight="bold"
            textAlign="center"
            sx={{ color: "var(--accent-on-bg)", fontSize: "1.125rem" }}>
            {getConfirmationTitle()}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ textAlign: "center", px: 3 }}>
          <Typography
            variant="body1"
            gutterBottom
            sx={{ fontSize: "0.875rem", mb: 2 }}>
            {getConfirmationMessage()}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "13px", mb: 3 }}>
            {[getSubmissionDisplayName(), getSubmissionReference()]
              .filter(Boolean)
              .join(" - ")}
          </Typography>
          {confirmAction === "reject" && (
            <TextField
              label="Reason for Rejection"
              placeholder="Please provide a reason for rejecting this form..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              multiline
              rows={3}
              fullWidth
              variant="outlined"
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 3, px: 3 }}>
          <Box display="flex" gap={2}>
            <Button
              onClick={() => setConfirmOpen(false)}
              variant="outlined"
              sx={{
                borderRadius: 2,
                minWidth: 80,
                height: "40px",
                borderColor: "#d1d5db",
                color: "#4b5563",
                "&:hover": {
                  borderColor: "#9ca3af",
                  backgroundColor: "rgba(107, 114, 128, 0.04)",
                },
              }}
              disabled={isLoading}>
              Cancel
            </Button>
            <Button
              onClick={handleActionConfirm}
              variant="contained"
              sx={{
                borderRadius: 2,
                minWidth: 80,
                height: "40px",
                backgroundColor:
                  confirmAction === "approve" ? "#28a745" : "#dc3545",
                "&:hover": {
                  backgroundColor:
                    confirmAction === "approve" ? "#218838" : "#c82333",
                },
              }}
              disabled={
                isLoading || (confirmAction === "reject" && !canConfirmReject)
              }>
              {isLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                getConfirmButtonText()
              )}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SubmissionDetailsDialog;
