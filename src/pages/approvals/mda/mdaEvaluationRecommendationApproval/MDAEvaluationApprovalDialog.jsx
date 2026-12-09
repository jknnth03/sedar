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
import * as styles from "../daMDAApproval/DAMDAApprovalDialogStyles";
import {
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DecisionFooter,
  DecisionSection,
  DetailHeader,
  DetailLoading,
  Fact,
  FactGrid,
  GroupLabel,
  Section,
  getFactColumns,
} from "../../../../reusable-components/detail/DetailParts";

const MDAEvaluationApprovalDialog = ({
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

  const formatCurrency = (amount) => {
    if (!amount) return "";
    return `₱${parseFloat(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const submission = approval?.submission || {};
  const formDetails = submission.form_details || {};
  const fromPosition = formDetails.from || {};
  const toPosition = formDetails.to || {};
  const status = approval?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="MDA evaluation"
          title={
            [formDetails.reference_number, formDetails.employee_name]
              .filter(Boolean)
              .join(" · ") || "MDA evaluation"
          }
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : submission.requested_by}
          meta={
            isLoadingData
              ? []
              : [fromPosition.department, formatDate(submission.created_at)]
          }
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoadingData ? (
            <DetailLoading />
          ) : (
            <>
              <GroupLabel first>Employee</GroupLabel>
              <FactGrid
                facts={[
                  { label: "MOVEMENT TYPE", value: formDetails.movement_type },
                  {
                    label: "EMPLOYEE NUMBER",
                    value: formDetails.employee_number,
                  },
                  {
                    label: "EFFECTIVE DATE",
                    value: formatDate(formDetails.effective_date),
                  },
                  {
                    label: "BIRTH DATE",
                    value: formatDate(formDetails.birth_date),
                  },
                  { label: "GENDER", value: formDetails.gender },
                  { label: "NATIONALITY", value: formDetails.nationality },
                ]}>
                <Fact label="BIRTH PLACE" value={formDetails.birth_place} />
                <Fact
                  label="ADDRESS"
                  value={formDetails.address}
                  sx={{ gridColumn: "2 / -1" }}
                />
              </FactGrid>

              <GroupLabel>Government IDs</GroupLabel>
              <FactGrid
                columns={getFactColumns(4)}
                facts={[
                  { label: "SSS NUMBER", value: formDetails.sss_number },
                  {
                    label: "PHILHEALTH NUMBER",
                    value: formDetails.philhealth_number,
                  },
                  {
                    label: "PAG-IBIG NUMBER",
                    value: formDetails.pag_ibig_number,
                  },
                  { label: "TIN NUMBER", value: formDetails.tin_number },
                ]}
              />

              <Section title="Changes">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: fromPosition.position,
                      to: toPosition.position,
                    },
                    {
                      label: "Department",
                      from: fromPosition.department,
                      to: toPosition.department,
                    },
                    {
                      label: "Sub unit",
                      from: fromPosition.sub_unit,
                      to: toPosition.sub_unit,
                    },
                    {
                      label: "Job level",
                      from: fromPosition.job_level,
                      to: toPosition.job_level,
                    },
                    {
                      label: "Job rate",
                      from: formatCurrency(fromPosition.job_rate),
                      to: formatCurrency(toPosition.job_rate),
                    },
                    {
                      label: "Allowance",
                      from: formatCurrency(fromPosition.allowance),
                      to: formatCurrency(toPosition.allowance),
                    },
                  ]}
                />
              </Section>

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
              ? "Are you sure you want to approve this MDA Evaluation request?"
              : "Are you sure you want to reject this MDA Evaluation request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["MDA Evaluation", formDetails.reference_number].filter(Boolean).join(" - ")}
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

export default MDAEvaluationApprovalDialog;
