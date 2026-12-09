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
import * as styles from "../dataChangeApproval/DataChangeApprovalStyles";
import {
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DataTable,
  DecisionFooter,
  DecisionSection,
  DetailHeader,
  DetailLoading,
  FactGrid,
  Section,
  getFactColumns,
} from "../../../reusable-components/detail/DetailParts";

const BiAnnualApprovalDialog = ({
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
      onReject({
        reason: reason.trim(),
        comments,
        submissionId: approval?.id,
      });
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

  const approvalStatus = approval?.status?.toLowerCase() || "pending";
  const isProcessed =
    approvalStatus === "approved" || approvalStatus === "rejected";

  if (!approval && !isLoadingData) {
    return null;
  }

  const submission = approval?.submission || {};
  const formDetails = submission?.form_details || {};
  const kpis = formDetails?.kpis || [];
  const discussions = formDetails?.discussions || {};
  const competencyAssessment = formDetails?.competency_assessment || null;
  const competencyTemplate = competencyAssessment?.template || null;

  const toPercent = (value) =>
    value || value === 0 ? `${parseFloat(value).toFixed(2)}%` : "";
  const ratingScale = competencyTemplate?.rating_scale || [];
  const getRatingLabel = (ratingId) =>
    ratingScale.find((rating) => rating.id === ratingId)?.label || "";
  // One row per rated behaviour; the item heading shows on its first row.
  const getCompetencyRows = (section) =>
    (section.items || []).flatMap((item) =>
      (item.children || []).map((child, index) => ({
        id: child.id,
        item: index === 0 && item.is_header ? item.text : "",
        behaviour: child.text,
        rating: child.rating_id ? getRatingLabel(child.rating_id) : "",
        comments: child.comments,
      })),
    );

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Bi-annual performance evaluation"
          title={
            [formDetails?.reference_number, formDetails?.employee_name]
              .filter(Boolean)
              .join(" · ") || "Bi-annual performance evaluation"
          }
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : submission?.requested_by}
          meta={
            isLoadingData
              ? []
              : [formDetails?.department, formatDate(submission?.created_at)]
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
                    value: formDetails?.employee_number,
                  },
                  { label: "POSITION", value: formDetails?.position_title },
                  {
                    label: "EVALUATION YEAR",
                    value: formDetails?.evaluation_year,
                  },
                  { label: "SUB UNIT", value: formDetails?.sub_unit },
                ]}
              />

              <Section title={`KPIs${kpis.length ? ` (${kpis.length})` : ""}`}>
                {kpis.length > 0 ? (
                  <DataTable
                    rows={kpis}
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
                        render: (kpi) => toPercent(kpi.distribution_percentage),
                      },
                      {
                        key: "target_percentage",
                        label: "Target %",
                        align: "right",
                        render: (kpi) => toPercent(kpi.target_percentage),
                      },
                      {
                        key: "actual_performance",
                        label: "Actual",
                        align: "right",
                        always: true,
                      },
                      {
                        key: "score",
                        label: "Score",
                        align: "right",
                        always: true,
                        render: (kpi) =>
                          kpi.score ? parseFloat(kpi.score).toFixed(2) : "",
                      },
                    ]}
                  />
                ) : (
                  <Typography sx={{ fontSize: "14px", color: "#9ca3af" }}>
                    No KPIs
                  </Typography>
                )}
              </Section>

              {competencyTemplate &&
                (competencyTemplate.sections || []).map((section, index) => (
                  <Section
                    key={section.id}
                    title={
                      index === 0
                        ? `${competencyTemplate.name || "Competency assessment"} · ${section.title}`
                        : section.title
                    }>
                    <DataTable
                      rows={getCompetencyRows(section)}
                      columns={[
                        {
                          key: "item",
                          label: "Item",
                          isKey: true,
                          width: "22%",
                          emptyText: "",
                        },
                        { key: "behaviour", label: "Behaviour" },
                        {
                          key: "rating",
                          label: "Rating",
                          always: true,
                          width: "14%",
                        },
                        { key: "comments", label: "Comments" },
                      ]}
                    />
                  </Section>
                ))}

              <Section title="Performance discussions">
                <FactGrid
                  columns={getFactColumns(6)}
                  facts={[
                    {
                      label: "STRENGTHS",
                      value: discussions?.strengths_discussion,
                    },
                    {
                      label: "DEVELOPMENT AREAS",
                      value: discussions?.development_discussion,
                    },
                    {
                      label: "LEARNING NEEDS",
                      value: discussions?.learning_needs_discussion,
                    },
                  ]}
                />
              </Section>

              <DecisionSection
                isProcessed={isProcessed}
                status={approvalStatus}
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
              ? "Are you sure you want to approve this performance evaluation request?"
              : "Are you sure you want to reject this performance evaluation request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["Performance Evaluation", formDetails?.reference_number].filter(Boolean).join(" - ")}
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

export default BiAnnualApprovalDialog;
