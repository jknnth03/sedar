import { useState, useRef } from "react";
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
import * as styles from "../../mda/daMDAApproval/DAMDAApprovalDialogStyles";
import {
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DataTable,
  DecisionFooter,
  DecisionSection,
  DetailHeader,
  DetailLoading,
  Fact,
  FactGrid,
  Section,
  formatDateRange,
  getFactColumns,
} from "../../../../reusable-components/detail/DetailParts";

const EvaluationRecommendationApprovalDialog = ({
  open,
  onClose,
  approval,
  onApprove = () => {},
  onReject = () => {},
  isLoading = false,
  isLoadingData = false,
}) => {
  const [comments, setComments] = useState("");
  const [actionType, setActionType] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const reasonRef = useRef(null);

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
      const reasonValue = reasonRef.current?.value.trim() || "";
      onReject({ reason: reasonValue, comments });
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
    if (reasonRef.current) {
      reasonRef.current.value = "";
    }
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
  const objectives = formDetails?.objectives || [];
  const recommendation = formDetails?.recommendation || {};
  const status = approval?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";

  const probationPeriod = [
    formatDateRange(
      formDetails.probation_start_date,
      formDetails.probation_end_date,
    ),
    recommendation.extension_end_date
      ? `extended to ${formatDate(recommendation.extension_end_date)}`
      : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Evaluation recommendation"
          title={
            [formDetails.reference_number, formDetails.employee_name]
              .filter(Boolean)
              .join(" · ") || "Evaluation recommendation"
          }
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : approval?.requested_by}
          meta={
            isLoadingData
              ? []
              : [formDetails.department, formatDate(approval?.created_at)]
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
                  { label: "POSITION", value: formDetails.position_title },
                  { label: "PROBATION PERIOD", value: probationPeriod },
                  { label: "SUB UNIT", value: formDetails.sub_unit },
                ]}
              />

              {objectives.length > 0 && (
                <Section
                  title={`Performance objectives (${objectives.length})`}>
                  <DataTable
                    rows={objectives}
                    columns={[
                      {
                        key: "objective_name",
                        label: "Objective",
                        isKey: true,
                      },
                      { key: "deliverable", label: "Deliverable" },
                      // B49: the position KPI's columns 1-3 (hidden if empty).
                      { key: "column_1", label: "1" },
                      { key: "column_2", label: "2" },
                      { key: "column_3", label: "3" },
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

              {(recommendation.final_recommendation ||
                recommendation.recommendation_remarks) && (
                <Section title="Recommendation">
                  <FactGrid
                    columns={getFactColumns(4)}
                    facts={[
                      {
                        label: "FINAL RECOMMENDATION",
                        value: recommendation.final_recommendation,
                        emphasize: true,
                      },
                    ]}>
                    <Fact
                      label="REMARKS"
                      value={recommendation.recommendation_remarks}
                      sx={{ gridColumn: { xs: "1 / -1", md: "2 / -1" } }}
                    />
                  </FactGrid>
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
              ? "Are you sure you want to approve this Evaluation Recommendation request?"
              : "Are you sure you want to reject this Evaluation Recommendation request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["Evaluation Recommendation", formDetails.reference_number].filter(Boolean).join(" - ")}
          </Typography>

          {confirmAction === "reject" && (
            <TextField
              inputRef={reasonRef}
              label="Reason for Rejection"
              placeholder="Please provide a reason for rejecting this request..."
              defaultValue=""
              multiline
              rows={3}
              fullWidth
              required
              variant="outlined"
              sx={styles.textFieldStyles}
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
              disabled={isLoading}>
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

export default EvaluationRecommendationApprovalDialog;
