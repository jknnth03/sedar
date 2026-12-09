import { useState } from "react";
import { TextField } from "@mui/material";
import ConfirmDialog from "../reusable-components/confirm-dialog/ConfirmDialog";
import { useCancelFormSubmissionMutation } from "../features/api/approvalsetting/formSubmissionApi";
import { useSnackbar } from "notistack";

const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  isLoading = false,
  action = "",
  itemName = "",
  itemId = null,
  module = "Manpower Requisition Form",
  showRemarks = false,
  remarks = "",
  onRemarksChange = () => {},
  remarksRequired = false,
  remarksLabel = "Remarks (Optional)",
  remarksPlaceholder = "Add any additional remarks...",
  remarksMinLength = 0,
  onSuccess = () => {},
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const [cancelFormSubmission, { isLoading: isCancelling }] =
    useCancelFormSubmissionMutation();
  const [remarksError, setRemarksError] = useState("");

  const getActionConfig = () => {
    switch (action) {
      case "approve":
        return { text: "Approve", tone: "success" };
      case "reject":
        return { text: "Reject", tone: "danger" };
      case "update":
        return { text: "Update", tone: "primary" };
      case "resubmit":
        return { text: "Resubmit", tone: "primary" };
      case "cancel":
        return { text: "Cancel", tone: "danger" };
      case "delete":
        return { text: "Delete", tone: "danger" };
      case "archive":
        return { text: "Archive", tone: "danger" };
      case "restore":
        return { text: "Restore", tone: "restore" };
      case "submit":
        return { text: "Submit", tone: "primary" };
      case "draft":
        return { text: "Save as Draft", tone: "primary" };
      case "create":
        return { text: "Create", tone: "primary" };
      case "apply":
        return { text: "Apply", tone: "primary" };
      case "complete":
        return { text: "Complete", tone: "primary" };
      case "finalize":
        return { text: "Finalize", tone: "primary" };
      case "unfinalize":
        return { text: "Unfinalize", tone: "warning" };
      case "return":
        return { text: "Return", tone: "warning" };
      case "receive":
        return { text: "Receive", tone: "success" };
      default:
        return { text: "proceed with", tone: "warning" };
    }
  };

  const actionConfig = getActionConfig();
  const isCancel = action === "cancel";
  const reasonLabel = isCancel ? "Reason for Cancellation" : remarksLabel;
  const reasonPlaceholder = isCancel
    ? "Please provide a reason for cancelling this form..."
    : remarksPlaceholder;
  const hasRemarksError =
    remarksRequired && (!remarks || remarks.trim().length < remarksMinLength);

  const handleRemarksChange = (value) => {
    if (onRemarksChange) {
      onRemarksChange(value);
    }
    if (remarksError) {
      setRemarksError("");
    }
  };

  const handleClose = () => {
    if (!isLoading && !isCancelling) {
      setRemarksError("");
      onClose();
    }
  };

  const handleConfirm = async () => {
    if (
      remarksRequired &&
      (!remarks || remarks.trim().length < remarksMinLength)
    ) {
      setRemarksError(
        remarksMinLength > 0
          ? `Remarks must be at least ${remarksMinLength} characters`
          : "Remarks are required",
      );
      return;
    }

    try {
      if (action === "cancel" && itemId) {
        await cancelFormSubmission({
          id: itemId,
          reason: remarks.trim(),
        }).unwrap();

        enqueueSnackbar("Request cancelled successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });

        if (onSuccess && typeof onSuccess === "function") {
          await onSuccess();
        }

        handleClose();
      } else if (onConfirm && typeof onConfirm === "function") {
        await onConfirm();
      } else if (onSuccess && typeof onSuccess === "function") {
        await onSuccess();
      }
    } catch (error) {
      const errorMessage =
        error?.data?.message || "Failed to process request. Please try again.";
      enqueueSnackbar(errorMessage, {
        variant: "error",
        autoHideDuration: 2000,
      });
    }
  };

  const isProcessing = isLoading || isCancelling;

  return (
    <ConfirmDialog
      open={open}
      onClose={handleClose}
      onConfirm={handleConfirm}
      tone={actionConfig.tone}
      title={action ? `Confirm ${actionConfig.text}` : "Confirmation"}
      message={
        <>
          Are you sure you want to <b>{actionConfig.text.toLowerCase()}</b> this{" "}
          {module}?
        </>
      }
      detail={itemName || undefined}
      loading={isProcessing}
      confirmDisabled={hasRemarksError}>
      {showRemarks && (
        <TextField
          fullWidth
          multiline
          rows={3}
          label={reasonLabel}
          placeholder={reasonPlaceholder}
          value={remarks}
          onChange={(e) => handleRemarksChange(e.target.value)}
          required={remarksRequired}
          error={!!remarksError || hasRemarksError}
          helperText={
            remarksError ||
            (hasRemarksError && remarksMinLength > 0
              ? `Remarks must be at least ${remarksMinLength} characters`
              : hasRemarksError
                ? "Remarks are required"
                : `${remarks.length} characters`)
          }
          disabled={isProcessing}
        />
      )}
    </ConfirmDialog>
  );
};

export default ConfirmationDialog;
