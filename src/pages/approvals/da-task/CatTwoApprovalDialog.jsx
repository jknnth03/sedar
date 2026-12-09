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
import { useGetCatTwoScoreQuery } from "../../../features/api/da-task/catTwoApi";
import CatRatingsTable from "./CatRatingsTable";
import CatScoreTable from "./CatScoreTable";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import {
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DecisionFooter,
  DetailHeader,
  DetailLoading,
  FactGrid,
  NavyOutlinedButton,
  Section,
} from "../../../reusable-components/detail/DetailParts";

const CatTwoApprovalDialog = ({
  open,
  onClose,
  approval,
  onApprove,
  onReturn,
  onCreatePdpTwo,
  isLoading = false,
  isLoadingData = false,
  isCreatingPdpTwo = false,
}) => {
  const [correctionRemarks, setCorrectionRemarks] = useState("");
  const [actionType, setActionType] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [correctionRemarksError, setCorrectionRemarksError] = useState(false);
  const [pdpConfirmOpen, setPdpConfirmOpen] = useState(false);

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
      const trimmedRemarks = correctionRemarks.trim();
      if (!trimmedRemarks) {
        setCorrectionRemarksError(true);
        return;
      }
      const returnData = { correction_remarks: trimmedRemarks };
      setConfirmOpen(false);
      await onReturn(returnData);
      handleReset();
    }
  };

  const handleCreatePdpTwo = () => {
    setPdpConfirmOpen(true);
  };

  const handlePdpConfirm = async () => {
    setPdpConfirmOpen(false);
    await onCreatePdpTwo();
  };

  const handleClose = () => {
    onClose();
    handleReset();
  };

  const handleReset = () => {
    setCorrectionRemarks("");
    setCorrectionRemarksError(false);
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

  // Calculated from the saved answers each time, so it is never an old score.
  const { currentData: scoreData } = useGetCatTwoScoreQuery(approval?.id, {
    skip: !open || !approval?.id,
    refetchOnMountOrArgChange: true,
  });
  const score = scoreData?.result;

  const status = approval?.status || "";
  const isProcessed = status === "FINAL_COMPLETE";
  const isFailed = approval?.is_failed === true;
  const canCreatePdpTwo = approval?.actions?.can_create_pdp2 === true;
  const pdpTwoAlreadyCreated = isFailed && !canCreatePdpTwo;

  const template = approval?.template || {};
  const ratingScale = template.rating_scale || [];
  const sections = template.sections || [];

  const employeeName =
    approval?.employee?.employee_name || approval?.employee_name;

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Competency assessment · CAT 2"
          title={["CAT 2", employeeName].filter(Boolean).join(" · ")}
          status={isLoadingData ? "" : status.replace(/_/g, " ")}
          meta={
            isLoadingData
              ? []
              : [approval?.employee?.department || approval?.department]
          }
          onClose={handleClose}
          closeDisabled={isLoading || isCreatingPdpTwo}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoadingData ? (
            <DetailLoading />
          ) : (
            <>
              <FactGrid
                facts={[
                  {
                    label: "SUPERIOR",
                    value: approval?.superior?.name || approval?.superior_name,
                  },
                  {
                    label: "DATE ASSESSED",
                    value: formatDate(approval?.date_assessed),
                  },
                  // Concern 18 (B38): the DA's CAT 1 total, read-only.
                  ...(approval?.cat1_summary
                    ? [
                        {
                          label: "CAT 1 TOTAL",
                          value:
                            approval.cat1_summary.total_score_percentage != null
                              ? `${approval.cat1_summary.total_score_percentage}%`
                              : null,
                        },
                      ]
                    : []),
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

              {score?.sections?.length > 0 && (
                <Section title="Score">
                  <CatScoreTable score={score} />
                </Section>
              )}

              <Section
                title={["Ratings", template?.name].filter(Boolean).join(" · ")}>
                {sections.length > 0 ? (
                  <CatRatingsTable
                    sections={sections}
                    ratingScale={ratingScale}
                    showCatOne={Boolean(approval?.cat1_summary)}
                  />
                ) : (
                  <Typography sx={{ fontSize: "14px", color: "#9ca3af" }}>
                    No assessment details
                  </Typography>
                )}
              </Section>

              {isProcessed && pdpTwoAlreadyCreated && (
                <Typography
                  sx={{ fontSize: "14px", color: "#4b5563", mt: 2.5 }}>
                  PDP II has been created.
                </Typography>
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

        {/* A side path, so outlined navy (STYLE.md, Reject vs Return). */}
        {!isLoadingData && isProcessed && canCreatePdpTwo && (
          <Box sx={DETAIL_FOOTER_SX}>
            <NavyOutlinedButton
              onClick={handleCreatePdpTwo}
              disabled={isCreatingPdpTwo}
              sx={{ width: "auto", px: 2.5 }}
              startIcon={
                isCreatingPdpTwo ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <AddCircleOutlineIcon />
                )
              }>
              {isCreatingPdpTwo ? "Creating..." : "Create PDP II"}
            </NavyOutlinedButton>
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
              ? "Are you sure you want to approve this Category 2 request?"
              : "Are you sure you want to return this Category 2 request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "13px", mb: 3 }}>
            {["Category 2", approval?.developmental_assignment?.reference_number ||
              approval?.employee_name].filter(Boolean).join(" - ")}
          </Typography>

          {confirmAction === "return" && (
            <TextField
              label="Reason for Return"
              placeholder="Please provide correction remarks for returning this request..."
              value={correctionRemarks}
              onChange={(e) => {
                setCorrectionRemarks(e.target.value);
                if (correctionRemarksError) setCorrectionRemarksError(false);
              }}
              multiline
              rows={3}
              fullWidth
              required
              error={correctionRemarksError}
              helperText={
                correctionRemarksError ? "Correction remarks is required" : ""
              }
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

      <Dialog
        open={pdpConfirmOpen}
        onClose={() => setPdpConfirmOpen(false)}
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
            Confirm Create PDP II
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ textAlign: "center", px: 3 }}>
          <Typography
            variant="body1"
            gutterBottom
            sx={{ fontSize: "0.875rem", mb: 2 }}>
            Are you sure you want to create PDP II for this Category 2 request?
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "0.8125rem", mb: 1 }}>
            {approval?.developmental_assignment?.reference_number || "N/A"} ·{" "}
            {approval?.employee_name || "N/A"}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ justifyContent: "center", pb: 3, px: 3 }}>
          <Box display="flex" gap={2}>
            <Button
              onClick={() => setPdpConfirmOpen(false)}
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
              disabled={isCreatingPdpTwo}>
              Cancel
            </Button>
            <Button
              onClick={handlePdpConfirm}
              variant="contained"
              sx={{
                borderRadius: 2,
                minWidth: 80,
                height: "40px",
                backgroundColor: "var(--palette-primary)",
                "&:hover": { backgroundColor: "rgb(25, 48, 90)" },
              }}
              disabled={isCreatingPdpTwo}>
              {isCreatingPdpTwo ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                "CONFIRM"
              )}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CatTwoApprovalDialog;
