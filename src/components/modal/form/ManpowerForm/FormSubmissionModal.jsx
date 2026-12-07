import { useEffect, useState } from "react";
import { useForm, FormProvider, useFormContext } from "react-hook-form";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  IconButton,
  Box,
  CircularProgress,
  Tooltip,
  Skeleton,
} from "@mui/material";
import {
  Close as CloseIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Assignment as AssignmentIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import EditOffIcon from "@mui/icons-material/EditOff";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { yupResolver } from "@hookform/resolvers/yup";
import dayjs from "dayjs";
import {
  createFormSubmissionSchema,
  formSubmissionDefaultValues,
} from "../../../../schema/approver/formSubmissionSchema";
import FormSubmissionFields from "./FormSubmissionFields";
import { modalStyles } from "./FormSubmissionFieldStyles";
import {
  shouldEnableEditButton,
  shouldEnableResubmitButton,
  shouldShowResubmitButton,
  buildCreatePayload,
  buildEditPayload,
  getPickedRow,
  safeRenderText,
} from "./formSubmissionUtils";

const FormContent = ({
  onSave,
  onResubmit,
  selectedEntry,
  isLoading,
  mode,
  onClose,
  onModeChange,
  backendErrors = {},
}) => {
  const {
    watch,
    trigger,
    setError,
    getValues,
    reset,
  } = useFormContext();

  const [currentMode, setCurrentMode] = useState(mode);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setCurrentMode(mode);
  }, [mode, selectedEntry]);

  useEffect(() => {
    if (currentMode === "create") {
      reset(formSubmissionDefaultValues);
    }
  }, [currentMode, reset]);

  useEffect(() => {
    if (backendErrors && Object.keys(backendErrors).length > 0) {
      Object.entries(backendErrors).forEach(([field, messages]) => {
        if (Array.isArray(messages) && messages.length > 0) {
          setError(field, { type: "server", message: messages[0] });
        }
      });
    }
  }, [backendErrors, setError]);

  const hasBackendError =
    backendErrors && Object.keys(backendErrors).length > 0;

  const handleModeChange = (newMode) => {
    setCurrentMode(newMode);
    if (onModeChange) onModeChange(newMode);
  };

  const handleClose = () => {
    setCurrentMode("create");
    reset(formSubmissionDefaultValues);
    onClose();
  };

  const getModalTitle = () => {
    switch (currentMode) {
      case "create":
        return "CREATE MANPOWER FORM";
      case "view":
        return "VIEW MANPOWER FORM";
      case "edit":
        return "EDIT MANPOWER FORM";
      default:
        return "MANPOWER FORM";
    }
  };

  const isReadOnly = currentMode === "view";
  const isCreateMode = currentMode === "create";
  const isEditMode = currentMode === "edit";
  const isViewMode = currentMode === "view";

  const handleResubmit = async () => {
    if (!onResubmit || !selectedEntry?.id) return;
    setIsUpdating(true);
    try {
      // The backend resubmits the MRF as it is saved.
      await onResubmit({}, "resubmit", selectedEntry.id);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveClick = async () => {
    const isValid = await trigger();
    if (!isValid || !onSave) return;
    setIsUpdating(true);
    try {
      const data = getValues();
      if (currentMode === "create") {
        await onSave(buildCreatePayload(data), currentMode);
      } else if (currentMode === "edit" && selectedEntry?.id) {
        await onSave(buildEditPayload(data), currentMode, selectedEntry.id);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const isProcessing = isLoading || isUpdating;
  const isNotReady =
    isCreateMode && getPickedRow(watch())?.mrf_ready === false;

  return (
    <>
      <DialogTitle sx={modalStyles.dialogTitle}>
        <Box sx={modalStyles.titleContainer}>
          <AssignmentIcon sx={modalStyles.titleIcon} />
          <Typography variant="h6" component="div" sx={modalStyles.titleText}>
            {safeRenderText(getModalTitle())}
          </Typography>
          {isViewMode && shouldEnableEditButton(selectedEntry) && (
            <Tooltip title="EDIT FORM" arrow placement="top">
              <IconButton
                onClick={() => handleModeChange("edit")}
                disabled={isProcessing}
                size="small"
                sx={modalStyles.editButton(isProcessing)}>
                <EditIcon sx={modalStyles.editIcon(isProcessing)} />
              </IconButton>
            </Tooltip>
          )}
          {isEditMode && (
            <Tooltip title="CANCEL EDIT">
              <IconButton
                onClick={() => handleModeChange("view")}
                disabled={isProcessing}
                size="small"
                sx={modalStyles.cancelEditButton(isProcessing)}>
                <EditOffIcon sx={modalStyles.cancelEditIcon} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
        <Box sx={modalStyles.closeButtonContainer}>
          <IconButton onClick={handleClose} sx={modalStyles.closeButton}>
            <CloseIcon sx={modalStyles.closeIcon} />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={modalStyles.dialogContent}>
        {hasBackendError && (
          <Box sx={modalStyles.errorBanner}>
            <Typography
              variant="body2"
              color="error"
              sx={modalStyles.errorText}>
              Error: The manpower form attachment field must be a file of type:
              pdf, jpg, jpeg, png.
            </Typography>
          </Box>
        )}

        {!isCreateMode && selectedEntry && (
          <Box sx={modalStyles.metadataContainer}>
            {selectedEntry.updated_at && (
              <Typography variant="body2" color="text.secondary">
                Last Updated:{" "}
                {dayjs(selectedEntry.updated_at).format("MMM DD, YYYY HH:mm")}
              </Typography>
            )}
          </Box>
        )}

        {isLoading ||
        (!selectedEntry &&
          (currentMode === "view" || currentMode === "edit")) ? (
          <Box sx={{ p: 1 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 2,
                mb: 2,
              }}>
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 2,
                mb: 2,
              }}>
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={56} />
              <Skeleton variant="rounded" height={100} />
              <Skeleton variant="rounded" height={100} />
            </Box>
            <Skeleton variant="rounded" height={80} />
          </Box>
        ) : (
          <FormSubmissionFields
            mode={currentMode}
            selectedEntry={selectedEntry}
          />
        )}
      </DialogContent>

      <DialogActions sx={modalStyles.dialogActions}>
        {isViewMode && shouldShowResubmitButton(selectedEntry) && (
          <Button
            onClick={handleResubmit}
            variant="contained"
            disabled={
              !shouldEnableResubmitButton(selectedEntry) || isProcessing
            }
            startIcon={
              isProcessing ? <CircularProgress size={16} /> : <SendIcon />
            }
            sx={{
              backgroundColor:
                shouldEnableResubmitButton(selectedEntry) && !isProcessing
                  ? "var(--palette-primary)"
                  : "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
              "&:hover": {
                backgroundColor:
                  shouldEnableResubmitButton(selectedEntry) && !isProcessing
                    ? "var(--palette-primary-dark)"
                    : "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
              },
              "&:disabled": {
                backgroundColor: "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
                color: "rgba(255, 255, 255, 0.5)",
              },
              mr: 2,
            }}>
            {isProcessing ? "Resubmitting..." : "Resubmit"}
          </Button>
        )}

        {(isCreateMode || isEditMode) && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {isNotReady && (
              <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
                Fix the issues above first
              </Typography>
            )}
            <Button
              onClick={handleSaveClick}
              variant="contained"
              disabled={isProcessing || isNotReady}
              startIcon={
                isProcessing ? (
                  <CircularProgress size={16} />
                ) : isCreateMode ? (
                  <AddIcon />
                ) : (
                  <EditIcon />
                )
              }
              sx={modalStyles.saveButton}>
              {safeRenderText(
                isProcessing ? "Saving..." : isCreateMode ? "Create" : "Update",
              )}
            </Button>
          </Box>
        )}
      </DialogActions>
    </>
  );
};

const FormSubmissionModal = ({
  open = false,
  onClose,
  onSave,
  onResubmit,
  selectedEntry = null,
  isLoading = false,
  mode = "create",
  onModeChange,
  backendErrors = {},
}) => {
  const methods = useForm({
    defaultValues: formSubmissionDefaultValues,
    resolver: yupResolver(createFormSubmissionSchema(mode)),
    mode: "onChange",
  });

  useEffect(() => {
    if (!open) {
      methods.reset(formSubmissionDefaultValues);
    }
  }, [open, methods]);

  const handleClose = () => {
    methods.reset(formSubmissionDefaultValues);
    onClose();
  };

  const handleModeChange = (newMode) => {
    if (onModeChange) onModeChange(newMode);
  };

  const handleResubmit = (formData, mode, submissionId) => {
    if (onResubmit) onResubmit(formData, mode, submissionId);
  };

  useEffect(() => {
    methods.clearErrors();
  }, [mode, selectedEntry, methods]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: modalStyles.dialogPaper }}>
        <FormProvider {...methods}>
          <FormContent
            onSave={onSave}
            onResubmit={handleResubmit}
            selectedEntry={selectedEntry}
            isLoading={isLoading}
            mode={mode}
            onClose={handleClose}
            onModeChange={handleModeChange}
            backendErrors={backendErrors}
          />
        </FormProvider>
      </Dialog>
    </LocalizationProvider>
  );
};

FormSubmissionModal.displayName = "FormSubmissionModal";

export default FormSubmissionModal;
