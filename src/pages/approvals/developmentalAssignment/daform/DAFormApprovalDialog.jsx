import { PreviewSkeleton } from "../../../../reusable-components/skeletons/LoadingSkeletons";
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
import HelpIcon from "@mui/icons-material/Help";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import { useGetKpiAttachmentQuery } from "../../../../features/api/evaluation/kpiApi";
import * as styles from "./DAFormApprovalStyles";
import { CompactFileRow } from "../../../../reusable-components/detail/MrfJobProfile";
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
  FileGrid,
  Section,
  formatDateRange,
} from "../../../../reusable-components/detail/DetailParts";

const DAFormApprovalDialog = ({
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
  const [fetchAttachment, setFetchAttachment] = useState(false);
  const [fileUrl, setFileUrl] = useState(null);

  const formDetails = approval?.form_details || {};
  const fromPosition = formDetails.from_position || {};
  const toPosition = formDetails.to_position || {};
  const objectives = formDetails.objectives || [];
  const kpisAttachment = formDetails.kpis_attachment || {};
  const attachmentUrl = kpisAttachment.download_url || null;
  const attachmentFilename = kpisAttachment.filename || "KPI Attachment";
  const toPositionId = toPosition.id || null;
  const status = approval?.status?.toLowerCase() || "pending";
  const isProcessed = status === "approved" || status === "rejected";

  const {
    data: attachmentData,
    isLoading: attachmentLoading,
    error: attachmentFetchError,
  } = useGetKpiAttachmentQuery(toPositionId, {
    skip: !fetchAttachment || !toPositionId || !fileViewerOpen,
  });

  useEffect(() => {
    if (!fileViewerOpen) {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
        setFileUrl(null);
      }
      return;
    }
    if (attachmentLoading) return;
    if (attachmentFetchError) return;
    if (attachmentData instanceof Blob) {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      setFileUrl(URL.createObjectURL(attachmentData));
    }
  }, [fileViewerOpen, attachmentData, attachmentLoading, attachmentFetchError]);

  const handleViewFile = () => {
    if (!attachmentUrl) return;
    setFileUrl(null);
    setFetchAttachment(true);
    setFileViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setFileViewerOpen(false);
    setFetchAttachment(false);
    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
      setFileUrl(null);
    }
  };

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

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="DA Form"
          title={formDetails.employee_name || "Developmental assignment"}
          status={isLoadingData ? "" : approval?.status}
          requestedBy={isLoadingData ? "" : approval?.requested_by}
          meta={
            isLoadingData
              ? []
              : [fromPosition.department, formatDate(approval?.created_at)]
          }
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoadingData ? (
            <DetailLoading />
          ) : (
            <>
              {/* Same layout as the requester's DA window (DAFormModalFields). */}
              <FactGrid
                facts={[
                  {
                    label: "MRF",
                    value: formDetails.mrf_reference_number,
                  },
                  { label: "EMPLOYEE", value: formDetails.employee_name },
                  {
                    label: "DA PERIOD",
                    value: formatDateRange(
                      formDetails.start_date,
                      formDetails.end_date,
                    ),
                  },
                ]}
              />

              <Section title="Changes">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: fromPosition.position_title,
                      to: toPosition.position_title,
                    },
                    {
                      label: "Department",
                      from: fromPosition.department,
                      to: toPosition.department,
                    },
                  ]}
                />
              </Section>

              <Section title="Files">
                <FileGrid>
                  <CompactFileRow
                    plain
                    caption="KPI attachment"
                    fileName={attachmentUrl ? attachmentFilename : ""}
                    emptyText="No KPI attachment"
                    onView={handleViewFile}
                  />
                </FileGrid>
              </Section>

              {objectives.length > 0 && (
                <Section title={`KPIs (${objectives.length})`}>
                  <DataTable
                    rows={objectives}
                    columns={[
                      {
                        key: "objective_name",
                        label: "Objective",
                        isKey: true,
                      },
                      { key: "deliverable", label: "Deliverable" },
                      // B31: the position KPI's columns 1-3; hidden if empty.
                      ...[1, 2, 3].map((column) => ({
                        key: `column_${column}`,
                        label: String(column),
                      })),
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
                      },
                      { key: "remarks", label: "Remarks" },
                    ]}
                  />
                  <Typography
                    sx={{
                      mt: 1,
                      fontSize: "13px",
                      textAlign: "right",
                      color: "#6b7280",
                    }}>
                    Total distribution:{" "}
                    {objectives.reduce(
                      (sum, kpi) =>
                        sum + (Number(kpi.distribution_percentage) || 0),
                      0,
                    )}
                    %
                  </Typography>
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
              ? "Are you sure you want to approve this DA Form request?"
              : "Are you sure you want to reject this DA Form request?"}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={styles.confirmIdStyles}>
            {["DA Form", formDetails.reference_number].filter(Boolean).join(" - ")}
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
        onClose={handleCloseViewer}
        maxWidth={false}
        PaperProps={{
          sx: {
            width: "77vw",
            height: "92vh",
            maxWidth: "80vw",
            maxHeight: "92vh",
            borderRadius: 2,
          },
        }}>
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid",
            borderColor: "divider",
            py: 1.5,
            backgroundColor: "var(--bg-subtle)",
          }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem" }}>
            {attachmentFilename}
          </Typography>
          <IconButton
            aria-label="Close"
            size="small"
            onClick={handleCloseViewer}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, height: "100%", overflow: "hidden" }}>
          {attachmentLoading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              flexDirection="column"
              gap={2}>
              <PreviewSkeleton height={360} />
            </Box>
          ) : attachmentFetchError ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              flexDirection="column"
              gap={1}>
              <Typography variant="h6" color="error">
                Error loading attachment
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Unable to load the file. Please try again.
              </Typography>
            </Box>
          ) : fileUrl ? (
            <iframe
              src={fileUrl}
              width="100%"
              height="100%"
              style={{ border: "none" }}
              title="KPI Attachment"
            />
          ) : (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              flexDirection="column"
              gap={1}>
              <AttachFileIcon
                sx={{ fontSize: "4rem", color: "text.secondary" }}
              />
              <Typography variant="h6" color="text.secondary">
                {attachmentFilename}
              </Typography>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DAFormApprovalDialog;
