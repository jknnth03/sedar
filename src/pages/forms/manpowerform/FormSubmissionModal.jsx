import { useEffect, useState } from "react";
import { useForm, FormProvider, useFormContext } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  Button,
  Typography,
  Box,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import {
  Edit as EditIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  createFormSubmissionSchema,
  formSubmissionDefaultValues,
} from "../../../schema/approver/formSubmissionSchema";
import FormSubmissionFields from "./FormSubmissionFields";
import { modalStyles } from "./FormSubmissionFieldStyles";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  FormFooter,
  NAVY,
} from "../../../reusable-components/detail/DetailParts";
import MrfReadView, { toMrfView } from "../../../reusable-components/detail/MrfReadView";
import {
  shouldEnableEditButton,
  shouldEnableResubmitButton,
  shouldShowResubmitButton,
  buildCreatePayload,
  buildEditPayload,
  getMrfIssues,
  getPickedRow,
  isAdditionalManpower,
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
  const { watch, trigger, setError, getValues, reset } = useFormContext();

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

  const mrf = toMrfView(selectedEntry);
  const subject = [mrf?.referenceNumber, mrf?.positionTitle]
    .filter(Boolean)
    .join(" · ");
  const getModalTitle = () => {
    if (currentMode === "create") return "New manpower requisition";
    if (currentMode === "edit")
      return ["Edit", subject].filter(Boolean).join(" · ");
    return subject || "Manpower Requisition";
  };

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
  const canEdit = isViewMode && shouldEnableEditButton(selectedEntry);
  const form = watch();
  const isNotReady =
    isCreateMode &&
    getMrfIssues(
      getPickedRow(form),
      isAdditionalManpower(form.requisition_type_id),
    ).length > 0;

  return (
    <>
      <DetailHeader
        formType="Manpower Requisition Form"
        title={safeRenderText(getModalTitle())}
        status={isCreateMode || !mrf ? "" : mrf.status}
        extraStatus={!isCreateMode && mrf?.isCancelled ? "CANCELLED" : ""}
        requestedBy={isCreateMode ? "" : mrf?.requestedBy}
        meta={
          isCreateMode || !mrf
            ? []
            : [mrf.department, mrf.submittedOn, mrf.updatedOn]
        }
        onClose={handleClose}
        closeDisabled={isProcessing}
      />

      {isViewMode && (
        <Box sx={DETAIL_BODY_SX}>
          {isLoading || !mrf ? (
            <Box
              sx={{
                minHeight: 300,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}>
              <CircularProgress size={40} />
            </Box>
          ) : (
            <MrfReadView mrf={mrf} />
          )}
        </Box>
      )}

      {isViewMode && (canEdit || shouldShowResubmitButton(selectedEntry)) && (
        <Box sx={DETAIL_FOOTER_SX}>
          {canEdit && (
            <Button
              onClick={() => handleModeChange("edit")}
              variant="outlined"
              disabled={isProcessing}
              startIcon={<EditIcon />}
              sx={{
                width: 150,
                height: "40px",
                fontSize: "14px",
                fontWeight: 600,
                borderRadius: 1,
                color: "var(--accent-on-bg)",
                borderColor: NAVY,
              }}>
              Edit
            </Button>
          )}
          {shouldShowResubmitButton(selectedEntry) && (
            <Button
              onClick={handleResubmit}
              variant="contained"
              disabled={
                !shouldEnableResubmitButton(selectedEntry) || isProcessing
              }
              startIcon={
                isProcessing ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <SendIcon />
                )
              }
              sx={{
                width: 150,
                height: "40px",
                fontSize: "14px",
                fontWeight: 600,
                borderRadius: 1,
                boxShadow: "none",
                backgroundColor: NAVY,
                "&:hover": { backgroundColor: "rgb(25, 45, 84)" },
              }}>
              {isProcessing ? "Resubmitting..." : "Resubmit"}
            </Button>
          )}
        </Box>
      )}

      {!isViewMode && (
        <DialogContent sx={modalStyles.dialogContent}>
          {hasBackendError && (
            <Box sx={modalStyles.errorBanner}>
              <Typography
                variant="body2"
                color="error"
                sx={modalStyles.errorText}>
                Error: The manpower form attachment field must be a file of
                type: pdf, jpg, jpeg, png.
              </Typography>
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
      )}

      {!isViewMode && (
        <FormFooter
          reasonText={isNotReady ? "Fix the issues above first" : ""}
          onCancel={isEditMode ? () => handleModeChange("view") : handleClose}
          onSubmit={handleSaveClick}
          submitLabel={isCreateMode ? "Submit" : "Save"}
          submitIcon={isCreateMode ? <SendIcon /> : <EditIcon />}
          isSubmitting={isProcessing}
          submitDisabled={isNotReady}
        />
      )}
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
        fullWidth
        maxWidth={mode === "view" ? "lg" : "md"}
        PaperProps={{
          sx: mode === "view" ? DETAIL_PAPER_SX : modalStyles.dialogPaper,
        }}>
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
