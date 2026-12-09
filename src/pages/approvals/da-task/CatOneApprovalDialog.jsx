import { useState } from "react";
import {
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
import CatRatingsTable from "./CatRatingsTable";
import {
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DecisionFooter,
  DetailHeader,
  DetailLoading,
  FactGrid,
  Section,
  formatDateRange,
} from "../../../reusable-components/detail/DetailParts";

const CatOneApprovalDialog = ({
  open,
  onClose,
  approval,
  onApprove,
  onReturn,
  isLoading = false,
  isLoadingData = false,
}) => {
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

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
      setConfirmOpen(false);
      await onApprove();
      handleReset();
    } else if (confirmAction === "return") {
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        setReasonError(true);
        return;
      }
      setConfirmOpen(false);
      await onReturn({ reason: trimmedReason });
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

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const status = approval?.status || "";
  const isProcessed = status === "KICKOFF_COMPLETE";

  const template = approval?.template || {};
  const ratingScale = template.rating_scale || [];
  const sections = template.sections || [];
  const da = approval?.developmental_assignment || {};

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Competency assessment · CAT 1"
          title={["CAT 1", approval?.employee_name].filter(Boolean).join(" · ")}
          status={isLoadingData ? "" : status.replace(/_/g, " ")}
          meta={isLoadingData ? [] : [approval?.department]}
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoadingData ? (
            <DetailLoading />
          ) : (
            <>
              <FactGrid
                facts={[
                  { label: "DA REFERENCE NO.", value: da?.reference_number },
                  { label: "DA STATUS", value: da?.status },
                  {
                    label: "DA PERIOD",
                    value: formatDateRange(da?.start_date, da?.end_date),
                  },
                  { label: "SUPERIOR", value: approval?.superior_name },
                  {
                    label: "DATE ASSESSED",
                    value: formatDate(approval?.date_assessed),
                  },
                ]}
              />

              <Section title="Assignment">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: approval?.from_position_title,
                      to: approval?.to_position_title,
                    },
                  ]}
                />
              </Section>

              {sections.length > 0 && (
                <Section
                  title={["Ratings", template?.name]
                    .filter(Boolean)
                    .join(" · ")}>
                  <CatRatingsTable
                    sections={sections}
                    ratingScale={ratingScale}
                  />
                </Section>
              )}
            </>
          )}
        </Box>

        {!isLoadingData && !isProcessed && (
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
              ? "Are you sure you want to approve this CAT 1 request?"
              : "Are you sure you want to return this CAT 1 request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "13px", mb: 3 }}>
            {["CAT 1", approval?.developmental_assignment?.reference_number ||
              approval?.employee_name].filter(Boolean).join(" - ")}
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

export default CatOneApprovalDialog;
