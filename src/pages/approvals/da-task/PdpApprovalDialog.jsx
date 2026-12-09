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
  Box,
  CircularProgress,
} from "@mui/material";
import HelpIcon from "@mui/icons-material/Help";
import PdpView, { PdpOneTabs } from "../../developmental-assignment/pdp/PdpView";
import {
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DecisionFooter,
  DetailHeader,
  DetailLoading,
} from "../../../reusable-components/detail/DetailParts";
import { FormSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";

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
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Performance development plan"
          title={[label, approval?.employee_name].filter(Boolean).join(" · ")}
          status={approval?.status?.replace(/_/g, " ")}
          meta={
            approval
              ? [
                  approval.developmental_assignment?.reference_number,
                  approval.superior_name &&
                    `Superior: ${approval.superior_name}`,
                ]
              : []
          }
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        <Box sx={DETAIL_BODY_SX}>
          {approval ? (
            <PdpOneTabs task={approval}>
              <PdpView task={approval} />
            </PdpOneTabs>
          ) : hasError ? (
            <Alert severity="error">
              Failed to load {label} details. Please try again.
            </Alert>
          ) : (
            <DetailLoading />
          )}
        </Box>

        {canAct && (
          <DecisionFooter
            onReject={handleReturn}
            rejectLabel="Return"
            onApprove={handleApprove}
            isLoading={isLoading}
            actionType={actionType === "return" ? "reject" : actionType}
          />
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
              ? `Are you sure you want to approve this ${label} request?`
              : `Are you sure you want to return this ${label} request?`}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "13px", mb: 3 }}>
            {[label, approval?.developmental_assignment?.reference_number]
              .filter(Boolean)
              .join(" - ")}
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
