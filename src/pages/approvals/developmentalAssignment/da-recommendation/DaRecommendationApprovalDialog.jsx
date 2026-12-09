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
import * as styles from "../../dataChangeApproval/DataChangeApprovalStyles";
import {
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DataTable,
  DecisionFooter,
  DecisionSection,
  DetailHeader,
  DetailLoading,
  FactGrid,
  Section,
  formatDateRange,
} from "../../../../reusable-components/detail/DetailParts";

const DaRecommendationApprovalDialog = ({
  open,
  onClose,
  approval,
  onApprove,
  onReject,
  isLoading = false,
  isLoadingData = false,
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
      onApprove({ comments, submissionId: approval?.id });
    } else if (confirmAction === "reject") {
      onReject({ reason: reason.trim(), comments, submissionId: approval?.id });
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

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formDetails = approval?.form_details || {};
  const fromPosition = formDetails?.from_position || {};
  const toPosition = formDetails?.to_position || {};
  const status = approval?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";

  if (!approval && !isLoadingData) {
    return null;
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="DA recommendation"
          title={
            [formDetails.reference_number, formDetails.employee_name]
              .filter(Boolean)
              .join(" · ") || "DA recommendation"
          }
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : approval?.requested_by}
          meta={
            isLoadingData
              ? []
              : [
                  fromPosition.department,
                  formatDate(approval?.created_at),
                  approval?.updated_at &&
                  formatDate(approval.updated_at) !==
                    formatDate(approval.created_at)
                    ? `Updated ${formatDate(approval.updated_at)}`
                    : "",
                ]
          }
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
                  {
                    label: "EMPLOYEE NUMBER",
                    value: formDetails.employee_number,
                  },
                  { label: "SUB UNIT", value: fromPosition.sub_unit },
                  { label: "CHARGING", value: toPosition.charging_name },
                  {
                    label: "DA PERIOD",
                    value: formatDateRange(
                      formDetails.start_date,
                      formDetails.end_date,
                    ),
                  },
                ]}
              />

              <Section title="Recommendation">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: fromPosition.position_title,
                      to: toPosition.position_title,
                    },
                  ]}
                />
              </Section>

              {(formDetails.objectives || []).length > 0 && (
                <Section
                  title={`KPIs (${(formDetails.objectives || []).length})`}>
                  <DataTable
                    rows={formDetails.objectives}
                    columns={[
                      {
                        key: "objective_name",
                        label: "Objective",
                        isKey: true,
                      },
                      { key: "deliverable", label: "Deliverable" },
                      {
                        key: "distribution_percentage",
                        label: "Distribution %",
                        align: "right",
                      },
                      {
                        key: "target_percentage",
                        label: "Target %",
                        align: "right",
                      },
                      {
                        key: "actual_performance",
                        label: "Actual",
                        align: "right",
                        always: true,
                      },
                      { key: "remarks", label: "Remarks" },
                    ]}
                  />
                </Section>
              )}

              <DecisionSection
                isProcessed={isProcessed}
                status={status}
                comments={comments}
                onCommentsChange={setComments}
                disabled={isLoading}
              />
            </>
          )}
        </Box>

        {!isLoadingData && !isProcessed && (
          <DecisionFooter
            onReject={handleReject}
            onApprove={handleApprove}
            isLoading={isLoading}
            actionType={actionType}
          />
        )}
      </Dialog>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: styles.dialogPaperStyles }}>
        <DialogTitle sx={styles.confirmDialogTitleStyles}>
          <Box sx={styles.confirmIconBoxStyles}>
            <HelpIcon sx={styles.confirmIconStyles} />
          </Box>
          <Typography
            variant="h6"
            fontWeight="bold"
            textAlign="center"
            sx={styles.confirmTitleStyles}>
            {confirmAction === "approve"
              ? "Confirm Approval"
              : "Confirm Rejection"}
          </Typography>
        </DialogTitle>

        <DialogContent sx={styles.confirmContentStyles}>
          <Typography
            variant="body1"
            gutterBottom
            sx={styles.confirmMessageStyles}>
            {confirmAction === "approve"
              ? "Are you sure you want to approve this DA recommendation request?"
              : "Are you sure you want to reject this DA recommendation request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["DA Recommendation", formDetails.reference_number].filter(Boolean).join(" - ")}
          </Typography>

          {confirmAction === "reject" && (
            <TextField
              label="Reason for Rejection"
              placeholder="Please provide a reason for rejecting this request..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              multiline
              rows={3}
              fullWidth
              required
              variant="outlined"
              sx={styles.confirmTextFieldStyles}
            />
          )}
        </DialogContent>

        <DialogActions sx={styles.confirmActionsStyles}>
          <Box sx={styles.confirmButtonBoxStyles}>
            <Button
              onClick={() => setConfirmOpen(false)}
              variant="outlined"
              sx={styles.cancelButtonStyles}
              disabled={isLoading}>
              Cancel
            </Button>
            <Button
              onClick={handleActionConfirm}
              variant="contained"
              sx={styles.confirmActionButtonStyles(confirmAction)}
              disabled={
                isLoading || (confirmAction === "reject" && !reason.trim())
              }>
              {isLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : confirmAction === "approve" ? (
                "APPROVE"
              ) : (
                "REJECT"
              )}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DaRecommendationApprovalDialog;
