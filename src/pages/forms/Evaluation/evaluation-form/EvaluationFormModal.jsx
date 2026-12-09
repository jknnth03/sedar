import { FormSkeleton } from "../../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState, useRef } from "react";
import { useFormContext } from "react-hook-form";
import { Dialog, Button, Box, CircularProgress, Alert } from "@mui/material";
import { Edit as EditIcon, Send as SendIcon } from "@mui/icons-material";
import {
  DetailHeader,
  DETAIL_PAPER_SX,
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  FormFooter,
  NavyOutlinedButton,
  NAVY,
} from "../../../../reusable-components/detail/DetailParts";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import EvaluationFormModalFields, {
  getMonthLabel,
} from "./EvaluationFormModalFields";
import {
  getCreateModeInitialValues,
  getViewEditModeFormData,
} from "./EvaluationFieldsGetValues";

const EvaluationFormModal = ({
  open = false,
  onClose,
  onSave,
  onResubmit,
  selectedEntry = null,
  isLoading = false,
  mode = "create",
  submissionId = null,
  saveError = null,
}) => {
  const { reset, handleSubmit, watch } = useFormContext();
  const [currentMode, setCurrentMode] = useState(mode);
  const [originalMode, setOriginalMode] = useState(mode);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [isFormReady, setIsFormReady] = useState(false);

  const prevOpenRef = useRef(open);
  const prevModeRef = useRef(mode);

  // Re-render this form whenever any field changes (and read the values).
  const formValues = watch();

  useEffect(() => {
    if (open && selectedEntry) {
      setEditingEntryId(selectedEntry.id || selectedEntry.result?.id);
    }
  }, [open, selectedEntry]);

  const shouldEnableEditButton = () => {
    const status = selectedEntry?.status || selectedEntry?.result?.status;
    if (status === "APPROVED" || status === "CANCELLED") return false;
    const actions =
      selectedEntry?.actions ||
      selectedEntry?.result?.actions ||
      selectedEntry?.result?.submittable?.actions;
    return actions?.can_update === true;
  };

  const shouldEnableResubmitButton = () => {
    const status = selectedEntry?.status || selectedEntry?.result?.status;
    if (status === "APPROVED" || status === "CANCELLED") return false;
    const actions =
      selectedEntry?.actions ||
      selectedEntry?.result?.actions ||
      selectedEntry?.result?.submittable?.actions;
    return actions?.can_resubmit === true;
  };

  useEffect(() => {
    if (!open) {
      setHasInitialized(false);
      setIsFormReady(false);
      prevOpenRef.current = false;
      return;
    }

    if (hasInitialized && prevOpenRef.current === open) return;

    const initializeForm = async () => {
      if (mode === "create") {
        setCurrentMode(mode);
        setOriginalMode(mode);
        const initialValues = getCreateModeInitialValues();
        reset(initialValues);
        setHasInitialized(true);
        setIsFormReady(true);
        prevOpenRef.current = true;
        prevModeRef.current = mode;
        return;
      }

      if ((mode === "view" || mode === "edit") && selectedEntry) {
        setCurrentMode(mode);
        setOriginalMode(mode);
        const formData = getViewEditModeFormData(selectedEntry);

        reset(formData);
        setTimeout(() => {
          setHasInitialized(true);
          setIsFormReady(true);
          prevOpenRef.current = true;
          prevModeRef.current = mode;
        }, 50);
      }
    };

    initializeForm();
  }, [open, mode, hasInitialized, selectedEntry, reset]);

  useEffect(() => {
    if (
      open &&
      currentMode === "edit" &&
      originalMode === "view" &&
      selectedEntry &&
      prevModeRef.current !== currentMode
    ) {
      const formData = getViewEditModeFormData(selectedEntry);
      reset(formData);
      prevModeRef.current = currentMode;
    }
  }, [currentMode, open, originalMode, selectedEntry, reset]);

  const handleCancelEdit = () => {
    setCurrentMode(originalMode);
    if (selectedEntry) {
      const formData = getViewEditModeFormData(selectedEntry);
      reset(formData);
    }
  };

  const onSubmit = async (data) => {
    // The footer says why Submit is disabled (no employee / no KPIs).
    if (currentMode === "create" && submitBlockedReason) return;

    const formattedData = {
      form_id: 8,
      employee_id: data.employee_id,
      evaluation_date: data.evaluation_date
        ? dayjs(data.evaluation_date).format("YYYY-MM-DD")
        : null,
      evaluator_id: data.evaluator_id,
      performance_rating: data.performance_rating,
      comments: data.comments,
      recommendation: data.recommendation,
      // Concern 16: the backend fills the probation dates (B36).
      kpis: data.objectives || [],
    };

    if (onSave) {
      const entryId =
        currentMode === "edit"
          ? editingEntryId ||
            selectedEntry?.id ||
            selectedEntry?.result?.id ||
            null
          : null;
      await onSave(formattedData, currentMode, entryId);
    }
  };

  const handleResubmitClick = async () => {
    if (!editingEntryId) {
      const fallbackId = selectedEntry?.id || selectedEntry?.result?.id;
      if (!fallbackId) {
        alert("No submission ID found. Please close and reopen the modal.");
        return;
      }
      setEditingEntryId(fallbackId);
    }

    if (!onResubmit || typeof onResubmit !== "function") {
      alert("Resubmit function not available. Please refresh the page.");
      return;
    }

    const idToUse =
      editingEntryId || selectedEntry?.id || selectedEntry?.result?.id;
    await onResubmit(idToUse);
  };

  const handleClose = () => {
    reset();
    setCurrentMode(mode);
    setOriginalMode(mode);
    setIsUpdating(false);
    setEditingEntryId(null);
    setHasInitialized(false);
    setIsFormReady(false);
    prevOpenRef.current = false;
    onClose();
  };

  // STYLE.md 3 / 3b: "New probationary evaluation" on create; the reference
  // and the employee on an existing one ("Edit · ..." while editing). The
  // month (concern 16) goes in the meta line.
  const entryResult = selectedEntry?.result || selectedEntry || {};
  const getModalTitle = () => {
    if (currentMode === "create") return "New probationary evaluation";
    const subject = [
      entryResult.reference_number,
      formValues.employee_name,
    ]
      .filter(Boolean)
      .join(" · ");
    return currentMode === "edit" ? `Edit · ${subject}` : subject;
  };

  const submitBlockedReason =
    currentMode !== "create"
      ? ""
      : !formValues.employee_id
        ? "Pick an employee."
        : !formValues.objectives || formValues.objectives.length === 0
          ? "The employee's position has no KPIs to evaluate."
          : "";

  const showResubmitButton = () => {
    const status = selectedEntry?.status || selectedEntry?.result?.status;
    return currentMode === "view" && status === "AWAITING RESUBMISSION";
  };

  const isReadOnly = currentMode === "view";
  const isCreate = currentMode === "create";
  const isViewMode = currentMode === "view";
  const isEditMode = currentMode === "edit";
  const isProcessing = isLoading || isUpdating;

  const formKey = `evaluation-form-${
    open ? "open" : "closed"
  }-${mode}-${hasInitialized}`;

  const status = entryResult.status;
  const showEditButton = isViewMode && shouldEnableEditButton();
  const showResubmit = showResubmitButton();

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Probationary evaluation"
          title={getModalTitle()}
          status={isCreate ? "" : status}
          requestedBy={isCreate ? "" : entryResult.submitted_by?.full_name}
          meta={
            isCreate
              ? []
              : [
                  getMonthLabel(formValues.month, formValues.is_final),
                  entryResult.created_at
                    ? dayjs(entryResult.created_at).format("MMM D, YYYY")
                    : "",
                ]
          }
          onClose={handleClose}
          closeDisabled={isProcessing}
        />

        <form
          onSubmit={handleSubmit(onSubmit)}
          key={formKey}
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
          }}>
          <Box sx={DETAIL_BODY_SX}>
            {saveError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {saveError}
              </Alert>
            )}
            {isFormReady ? (
              <EvaluationFormModalFields
                key={formKey}
                isCreate={isCreate}
                isReadOnly={isReadOnly}
                submissionId={submissionId}
                currentMode={currentMode}
              />
            ) : (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  minHeight: "300px",
                }}>
                <FormSkeleton fields={6} />
              </Box>
            )}
          </Box>

          {isViewMode && (showEditButton || showResubmit) && (
            <Box sx={DETAIL_FOOTER_SX}>
              {showEditButton && (
                <NavyOutlinedButton
                  onClick={() => setCurrentMode("edit")}
                  disabled={isProcessing}
                  startIcon={<EditIcon />}>
                  Edit
                </NavyOutlinedButton>
              )}
              {showResubmit && (
                <Button
                  onClick={handleResubmitClick}
                  variant="contained"
                  disabled={!shouldEnableResubmitButton() || isProcessing}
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

          {!isReadOnly && isFormReady && (
            <FormFooter
              reasonText={submitBlockedReason}
              onCancel={
                isEditMode && originalMode === "view"
                  ? handleCancelEdit
                  : handleClose
              }
              onSubmit={handleSubmit(onSubmit)}
              submitLabel={isCreate ? "Submit" : "Save"}
              submitIcon={isCreate ? <SendIcon /> : <EditIcon />}
              submitDisabled={!!submitBlockedReason}
              isSubmitting={isProcessing}
            />
          )}
        </form>
      </Dialog>
    </LocalizationProvider>
  );
};

export default EvaluationFormModal;
