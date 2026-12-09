import { FormSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useState } from "react";
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  TextField,
  Button,
  IconButton,
  Box,
  CircularProgress,
} from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CloseIcon from "@mui/icons-material/Close";
import HelpIcon from "@mui/icons-material/Help";
import { PdpSummary } from "../../developmental-assignment/pdp/PdpContent";
import PdpView from "../../developmental-assignment/pdp/PdpView";
import {
  StyledDialog,
  StyledDialogActions,
  StyledDialogContent,
  StyledDialogTitle,
} from "../../developmental-assignment/pdp/PdpModalStyles";


// Used by the PDP and PDP 2 approvals. `approval` is empty until its details are loaded.
const PdpApprovalDialog = ({
  open,
  onClose,
  approval,
  onApprove,
  onReturn,
  isLoading = false,
  hasError = false,
  label = "PDP",
}) => {
  const [reason, setReason] = useState("");
  const [actionType, setActionType] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [reasonError, setReasonError] = useState(false);

  const handleApprove = () => {
    setActionType("approve");
    setConfirmAction("approve");
    setConfirmOpen(true);
  };

  const handleReturn = () => {
    setActionType("return");
    setConfirmAction("return");
    setConfirmOpen(true);
  };

  const handleActionConfirm = async () => {
    if (confirmAction === "approve") {
      const approveData = {};
      setConfirmOpen(false);
      await onApprove(approveData);
      handleReset();
    } else if (confirmAction === "return") {
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        setReasonError(true);
        return;
      }
      const returnData = { reason: trimmedReason };
      setConfirmOpen(false);
      await onReturn(returnData);
      handleReset();
    }
  };

  const handleClose = () => {
    onClose();
    handleReset();
  };

  const handleReset = () => {
    setReason("");
    setReasonError(false);
    setActionType(null);
    setConfirmAction(null);
  };

  const canAct = approval?.status === "FOR_APPROVAL";

  return (
    <>
      <StyledDialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
        <StyledDialogTitle component="div">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <AssignmentIcon sx={{ color: "var(--accent-on-bg)" }} />
            <Typography variant="h6" component="h2">
              VIEW {label} REQUEST
            </Typography>
          </Box>
          <IconButton aria-label="Close" onClick={handleClose}>
            <CloseIcon sx={{ fontSize: "1.125rem" }} />
          </IconButton>
        </StyledDialogTitle>

        {approval && (
          <PdpSummary task={approval} superior={approval.superior_name} />
        )}

        <StyledDialogContent>
          {approval ? (
            <PdpView task={approval} />
          ) : hasError ? (
            <Alert severity="error">
              Failed to load {label} details. Please try again.
            </Alert>
          ) : (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <FormSkeleton fields={6} />
            </Box>
          )}
        </StyledDialogContent>

        {canAct && (
          <StyledDialogActions sx={{ gap: 1 }}>
            <Button
              onClick={handleReturn}
              variant="contained"
              sx={{
                backgroundColor: "#dc3545",
                color: "white",
                minWidth: "100px",
                height: "40px",
                fontSize: "0.875rem",
                fontWeight: 600,
                textTransform: "uppercase",
                borderRadius: 1,
                "&:hover": { backgroundColor: "#c82333" },
              }}
              disabled={isLoading}
              startIcon={
                isLoading && actionType === "return" ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CancelIcon />
                )
              }>
              {isLoading && actionType === "return"
                ? "Processing..."
                : "RETURN"}
            </Button>
            <Button
              onClick={handleApprove}
              variant="contained"
              sx={{
                backgroundColor: "#28a745",
                color: "white",
                minWidth: "100px",
                height: "40px",
                fontSize: "0.875rem",
                fontWeight: 600,
                textTransform: "uppercase",
                borderRadius: 1,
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
                : "APPROVE"}
            </Button>
          </StyledDialogActions>
        )}
      </StyledDialog>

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
            {confirmAction === "approve"
              ? "Confirm Approval"
              : "Confirm Return"}
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ textAlign: "center", px: 3 }}>
          <Typography
            variant="body1"
            gutterBottom
            sx={{ fontSize: "0.875rem", mb: 2 }}>
            {confirmAction === "approve"
              ? `Are you sure you want to Approve this ${label} request?`
              : `Are you sure you want to Return this ${label} request?`}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "0.8125rem", mb: 3 }}>
            {label} Request ID: {approval?.id || "N/A"}
          </Typography>

          {confirmAction === "return" && (
            <TextField
              label="Reason for Return"
              placeholder="Please provide a reason for returning this request..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError(false);
              }}
              multiline
              rows={3}
              fullWidth
              required
              error={reasonError}
              helperText={reasonError ? "Reason is required" : ""}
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
                borderColor: "#dc3545",
                color: "#dc3545",
                "&:hover": {
                  borderColor: "#c82333",
                  backgroundColor: "rgba(220, 53, 69, 0.04)",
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
              disabled={isLoading}>
              {isLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : confirmAction === "approve" ? (
                "APPROVE"
              ) : (
                "RETURN"
              )}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PdpApprovalDialog;
