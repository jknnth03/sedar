import { PreviewSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useState, useEffect } from "react";
import {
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
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import HelpIcon from "@mui/icons-material/Help";
import { useGetDataChangeAttachmentQuery } from "../../../features/api/forms/datachangeApi";
import * as styles from "./DataChangeApprovalStyles";
import { CompactFileRow } from "../../../reusable-components/detail/MrfJobProfile";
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
  FileGrid,
  Section,
} from "../../../reusable-components/detail/DetailParts";

// Older responses sent "N/A" for a missing movement type; now it is null (B28).
const clean = (value) => (value && value !== "N/A" ? value : "");

const scheduleLabel = (schedule) =>
  schedule?.label ||
  schedule?.name ||
  (typeof schedule === "string" ? schedule : "");

const DataChangeApprovalDialog = ({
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
  const [fileViewerOpen, setFileViewerOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState(null);
  const [attachmentParams, setAttachmentParams] = useState(null);

  const {
    data: attachmentData,
    isLoading: isLoadingAttachment,
    error: attachmentError,
  } = useGetDataChangeAttachmentQuery(
    attachmentParams || { submissionId: null, attachmentId: null },
    {
      skip: !fileViewerOpen || !attachmentParams,
    },
  );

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

  const handleFileViewerOpen = (attachmentId) => {
    const submissionData = approval?.submission || approval;
    const formSubmissionId = submissionData?.id;

    if (formSubmissionId && attachmentId) {
      setAttachmentParams({
        submissionId: formSubmissionId,
        attachmentId: attachmentId,
      });
      setFileViewerOpen(true);
    }
  };

  const handleFileViewerClose = () => {
    setFileViewerOpen(false);
    setFileUrl(null);
    setTimeout(() => {
      setAttachmentParams(null);
    }, 100);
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

  const getCurrentAttachmentFilename = () => {
    if (!attachmentParams) return "attachment.pdf";
    const submissionData = approval?.submission || approval;
    const attachments = submissionData?.form_details?.attachments || [];
    const currentAttachment = attachments.find(
      (att) => att.id === attachmentParams.attachmentId,
    );
    return currentAttachment?.original_filename || "attachment.pdf";
  };

  useEffect(() => {
    if (attachmentData && attachmentData instanceof Blob && fileViewerOpen) {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
      const url = URL.createObjectURL(attachmentData);
      setFileUrl(url);
    }
  }, [attachmentData, fileViewerOpen]);

  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  useEffect(() => {
    if (!fileViewerOpen && fileUrl) {
      const timeoutId = setTimeout(() => {
        URL.revokeObjectURL(fileUrl);
        setFileUrl(null);
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [fileViewerOpen, fileUrl]);

  const submission = approval?.submission || {};
  const formDetails = submission.form_details || {};
  // A missing position is null now (B28); older responses sent "N/A".
  const fromPosition =
    typeof formDetails.from_position === "object"
      ? formDetails.from_position || {}
      : {};
  const toPosition =
    typeof formDetails.to_position === "object"
      ? formDetails.to_position || {}
      : {};
  const attachments = formDetails?.attachments || [];
  const status = approval?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";
  const hasAttachments = attachments.length > 0;
  const mrfReference =
    formDetails.approved_mrf?.reference_number ||
    String(formDetails.approved_mrf?.submission_title || "").split(" | ")[0];

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="201 Data Change w/o DA"
          title={
            [formDetails.reference_number, formDetails.employee_name]
              .filter(Boolean)
              .join(" · ") || "Data change request"
          }
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : submission.requested_by}
          meta={
            isLoadingData
              ? []
              : [
                  formDetails.batch_reference &&
                    `Batch ${formDetails.batch_reference}`,
                  fromPosition.charging?.department_name,
                  formatDate(submission.created_at),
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
              {/* Same facts and table as the requester's window
                  (DataChangeReadView.jsx). */}
              <FactGrid
                facts={[
                  mrfReference && { label: "MRF", value: mrfReference },
                  {
                    label: "MOVEMENT TYPE",
                    value: clean(formDetails.movement_type),
                  },
                  {
                    label: "EMPLOYEE",
                    value: formDetails.employee_name,
                    caption: [
                      formDetails.employee_code,
                      formDetails.employment_status,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  },
                  {
                    label: "EFFECTIVE DATE",
                    value: formatDate(formDetails.effective_date),
                  },
                ]}>
                {formDetails.justification && (
                  <Fact
                    label="JUSTIFICATION"
                    value={formDetails.justification}
                    sx={{ gridColumn: "1 / -1" }}
                  />
                )}
              </FactGrid>

              <Section title="Changes">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: fromPosition.title?.name,
                      to: toPosition.title?.name,
                    },
                    {
                      label: "Department",
                      from: fromPosition.charging?.name,
                      to: toPosition.charging?.name,
                    },
                    // The data change's own schedules; shown once the
                    // approval response sends them.
                    (formDetails.from_schedule || formDetails.to_schedule) && {
                      label: "Schedule",
                      from: scheduleLabel(formDetails.from_schedule),
                      to: scheduleLabel(formDetails.to_schedule),
                    },
                    // Re-evaluation of existing job: the new job level.
                    formDetails.to_job_level && {
                      label: "Job level",
                      from: "",
                      to: formDetails.to_job_level.name,
                    },
                  ]}
                />
              </Section>

              <Section title="Files">
                <FileGrid>
                  {hasAttachments ? (
                    attachments.map((attachment) => (
                      <CompactFileRow
                        key={attachment.id}
                        plain
                        caption="Supporting document"
                        fileName={attachment.original_filename}
                        onView={() => handleFileViewerOpen(attachment.id)}
                      />
                    ))
                  ) : (
                    <CompactFileRow
                      plain
                      caption="Supporting document"
                      emptyText="No supporting documents attached"
                    />
                  )}
                </FileGrid>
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
              ? "Are you sure you want to approve this data change request?"
              : "Are you sure you want to reject this data change request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["Data Change", formDetails.reference_number || formDetails.employee_name].filter(Boolean).join(" - ")}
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

      <Dialog
        open={fileViewerOpen}
        onClose={handleFileViewerClose}
        maxWidth={false}
        fullWidth={false}
        PaperProps={{ sx: styles.fileViewerPaperStyles }}>
        <DialogTitle sx={styles.fileViewerTitleStyles}>
          <Typography variant="h6" sx={styles.fileViewerTitleTextStyles}>
            Attachment - {getCurrentAttachmentFilename()}
          </Typography>
          <IconButton
            aria-label="Close"
            onClick={handleFileViewerClose}
            size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={styles.fileViewerContentStyles}>
          {isLoadingAttachment ? (
            <Box sx={styles.loadingBoxStyles}>
              <PreviewSkeleton height={360} />
            </Box>
          ) : attachmentError ? (
            <Box sx={styles.loadingBoxStyles}>
              <Typography
                variant="h6"
                gutterBottom
                sx={styles.errorTitleStyles}>
                Error loading attachment
              </Typography>
              <Typography variant="body2" sx={styles.errorMessageStyles}>
                Unable to load the attachment. Please try again.
              </Typography>
            </Box>
          ) : fileUrl ? (
            <Box sx={styles.fileViewerBoxStyles}>
              <iframe
                src={fileUrl}
                width="100%"
                height="100%"
                style={styles.iframeStyles}
                title="File Attachment"
              />
            </Box>
          ) : (
            <Box sx={styles.noPreviewBoxStyles}>
              <Box textAlign="center">
                <AttachFileIcon sx={styles.noPreviewIconStyles} />
                <Typography
                  variant="h6"
                  color="text.secondary"
                  sx={styles.noPreviewTitleStyles}>
                  {getCurrentAttachmentFilename()}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={styles.noPreviewMessageStyles}>
                  File preview not available
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DataChangeApprovalDialog;
