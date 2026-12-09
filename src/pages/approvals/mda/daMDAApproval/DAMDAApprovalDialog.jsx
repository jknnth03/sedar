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
import * as styles from "./DAMDAApprovalDialogStyles";
import { useGetAllJobLevelsQuery } from "../../../../features/api/forms/mdaApi";
import { useGetAllShowSchedulesQuery } from "../../../../features/api/extras/schedulesApi";
import { getScheduleLabel } from "../../../forms/mda/mdaform/MdaScheduleFields";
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
  Section,
  getFactColumns,
} from "../../../../reusable-components/detail/DetailParts";

const DAMDAApprovalDialog = ({
  open,
  onClose,
  approval,
  onApprove,
  onReject,
  isLoading = false,
  isLoadingData = false,
}) => {
  const [comments, setComments] = useState("");
  const [actionType, setActionType] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [reason, setReason] = useState("");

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
    if (amount === null || amount === undefined || amount === "") return "";
    const number = parseFloat(amount);
    if (Number.isNaN(number)) return "";
    return `₱${number.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const submission = approval?.submission || {};
  const formDetails = submission.form_details || {};
  const status = approval?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";

  const fromDetails = formDetails.from || {};
  const toDetails = formDetails.to || {};

  // B71: from / to send job_level_id and schedule_id; look up the job level's
  // rate and the full schedule label (same as the requester's window, F168).
  const { data: jobLevelsData } = useGetAllJobLevelsQuery(undefined, {
    skip: !open,
  });
  const { data: schedulesData } = useGetAllShowSchedulesQuery(undefined, {
    skip: !open,
  });
  const toList = (data) =>
    Array.isArray(data?.result?.data)
      ? data.result.data
      : Array.isArray(data?.result)
        ? data.result
        : Array.isArray(data)
          ? data
          : [];
  const jobLevels = toList(jobLevelsData);
  const schedules = toList(schedulesData);
  const levelRate = (jobLevelId) =>
    jobLevels.find((level) => level.id === jobLevelId)?.job_rate;
  const scheduleLabel = (details) => {
    const schedule = schedules.find((item) => item.id === details.schedule_id);
    return schedule ? getScheduleLabel(schedule) : details.schedule;
  };
  const fromSchedule = scheduleLabel(fromDetails);
  const toSchedule = scheduleLabel(toDetails);

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Manpower data authority · Developmental assignment"
          title={
            [formDetails.reference_number, formDetails.employee_name]
              .filter(Boolean)
              .join(" · ") || "DA MDA"
          }
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : submission.requested_by}
          meta={
            isLoadingData
              ? []
              : [fromDetails.department, formatDate(submission.created_at)]
          }
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoadingData ? (
            <DetailLoading />
          ) : (
            <>
              {/* Same layout as the requester's MDA (DA) window (F168). */}
              <FactGrid
                columns={getFactColumns(4)}
                facts={[
                  {
                    label: "EMPLOYEE",
                    value: formDetails.employee_name,
                    caption: formDetails.employee_number,
                  },
                  { label: "MOVEMENT TYPE", value: formDetails.movement_type },
                  {
                    label: "EFFECTIVE DATE",
                    value: formatDate(formDetails.effective_date),
                  },
                  {
                    label: "BIRTH DATE",
                    value: formatDate(formDetails.birth_date),
                  },
                  { label: "GENDER", value: formDetails.gender },
                  { label: "CIVIL STATUS", value: formDetails.civil_status },
                  { label: "NATIONALITY", value: formDetails.nationality },
                  { label: "BIRTH PLACE", value: formDetails.birth_place },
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
                ]}>
                <Fact
                  label="ADDRESS"
                  value={formDetails.address}
                  sx={{ gridColumn: "1 / -1" }}
                />
              </FactGrid>

              <Section title="Changes">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: fromDetails.position,
                      to: toDetails.position,
                    },
                    {
                      label: "Department",
                      from: fromDetails.department,
                      to: toDetails.department,
                    },
                    {
                      label: "Sub unit",
                      from: fromDetails.sub_unit,
                      to: toDetails.sub_unit,
                    },
                    {
                      label: "Job level",
                      from: fromDetails.job_level,
                      to: toDetails.job_level,
                    },
                    (fromSchedule || toSchedule) && {
                      label: "Schedule",
                      from: fromSchedule,
                      to: toSchedule,
                    },
                    {
                      label: "Job rate",
                      from: formatCurrency(levelRate(fromDetails.job_level_id)),
                      to: formatCurrency(levelRate(toDetails.job_level_id)),
                    },
                    {
                      label: "Salary rate",
                      from: formatCurrency(fromDetails.salary_rate),
                      to: formatCurrency(toDetails.salary_rate),
                    },
                    {
                      label: "Allowance",
                      from: formatCurrency(fromDetails.allowance),
                      to: formatCurrency(toDetails.allowance),
                    },
                    {
                      label: "DA allowance",
                      from: formatCurrency(fromDetails.da_allowance),
                      to: formatCurrency(toDetails.da_allowance),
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
              ? "Are you sure you want to approve this DA MDA request?"
              : "Are you sure you want to reject this DA MDA request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["DA MDA", formDetails.reference_number].filter(Boolean).join(" - ")}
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

export default DAMDAApprovalDialog;
