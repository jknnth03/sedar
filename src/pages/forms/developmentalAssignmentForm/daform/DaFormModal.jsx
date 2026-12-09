import { FormSkeleton } from "../../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState, useRef, useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { Dialog, Box, Button, CircularProgress } from "@mui/material";
import { Edit as EditIcon, Send as SendIcon } from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import DAFormModalFields from "./DAFormModalFields";
import {
  getCreateModeInitialValues,
  getViewEditModeFormData,
} from "./DaFieldsGetValues";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  FormFooter,
  NAVY,
  NavyOutlinedButton,
} from "../../../../reusable-components/detail/DetailParts";

const DAFormModal = ({
  open = false,
  onClose,
  onSave,
  onResubmit,
  selectedEntry = null,
  isLoading = false,
  mode = "create",
  submissionId = null,
  onModeChange,
  onRefreshDetails,
  onSuccessfulSave,
  presetMrf = null,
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
  const isSubmittingRef = useRef(false);

  const approved_mrf_id = watch("approved_mrf_id");
  const employee_id = watch("employee_id");
  const to_position_id = watch("to_position_id");

  const isFormValid = useCallback(() => {
    if (currentMode === "create") {
      return !!(approved_mrf_id && employee_id && to_position_id);
    }
    return true;
  }, [currentMode, approved_mrf_id, employee_id, to_position_id]);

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
      isSubmittingRef.current = false;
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

      if (
        (mode === "view" || mode === "edit" || mode === "resubmit") &&
        selectedEntry
      ) {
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
      (currentMode === "edit" || currentMode === "resubmit") &&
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
    if (isSubmittingRef.current) {
      return;
    }

    if (currentMode === "create") {
      if (!data.kpis || data.kpis.length === 0) {
        alert("Please add at least one KPI");
        return;
      }
      const totalDistribution = data.kpis.reduce(
        (sum, kpi) => sum + Number(kpi.distribution_percentage || 0),
        0,
      );
      if (totalDistribution !== 100) {
        alert(
          `Total distribution percentage must equal 100%. Current total: ${totalDistribution}%`,
        );
        return;
      }
    }

    const formattedData = {
      form_id: 7,
      employee_id: data.employee_id,
      from_position_id: data.from_position_id,
      to_position_id: data.to_position_id,
      approved_mrf_id: data.approved_mrf_id,
      start_date: data.start_date
        ? dayjs(data.start_date).format("YYYY-MM-DD")
        : null,
      end_date: data.end_date
        ? dayjs(data.end_date).format("YYYY-MM-DD")
        : null,
      objective: data.objective,
      kpis: data.kpis.map((kpi) => ({
        source_kpi_id: kpi.source_kpi_id,
        objective_id: kpi.objective_id,
        objective_name: kpi.objective_name,
        distribution_percentage: Number(kpi.distribution_percentage),
        deliverable: kpi.deliverable,
        target_percentage: Number(kpi.target_percentage),
        column_1: kpi.column_1 ?? null,
        column_2: kpi.column_2 ?? null,
        column_3: kpi.column_3 ?? null,
      })),
    };

    if (onSave) {
      const entryId =
        currentMode === "edit" || currentMode === "resubmit"
          ? editingEntryId ||
            selectedEntry?.id ||
            selectedEntry?.result?.id ||
            null
          : null;

      try {
        isSubmittingRef.current = true;
        await onSave(formattedData, currentMode, entryId);
      } catch (error) {
        console.error("Error in onSave:", error);
      } finally {
        isSubmittingRef.current = false;
      }
    }
  };

  const handleResubmitClick = async () => {
    const formData = watch();

    const formattedData = {
      form_id: 7,
      employee_id: formData.employee_id,
      from_position_id: formData.from_position_id,
      to_position_id: formData.to_position_id,
      approved_mrf_id: formData.approved_mrf_id,
      start_date: formData.start_date
        ? dayjs(formData.start_date).format("YYYY-MM-DD")
        : null,
      end_date: formData.end_date
        ? dayjs(formData.end_date).format("YYYY-MM-DD")
        : null,
      objective: formData.objective,
      kpis: formData.kpis.map((kpi) => ({
        source_kpi_id: kpi.source_kpi_id,
        objective_id: kpi.objective_id,
        objective_name: kpi.objective_name,
        distribution_percentage: Number(kpi.distribution_percentage),
        deliverable: kpi.deliverable,
        target_percentage: Number(kpi.target_percentage),
        column_1: kpi.column_1 ?? null,
        column_2: kpi.column_2 ?? null,
        column_3: kpi.column_3 ?? null,
      })),
    };

    const entryId =
      editingEntryId || selectedEntry?.id || selectedEntry?.result?.id;

    if (onSave && entryId) {
      await onSave(formattedData, "resubmit", entryId);
    }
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
    isSubmittingRef.current = false;
    onClose();
  };

  // STYLE.md 3b: the subject is the employee (DAs have no reference number).
  const entry = selectedEntry?.result || selectedEntry;
  const employeeName = entry?.submittable?.employee?.full_name || "";
  const getModalTitle = () => {
    if (currentMode === "create") return "New DA form";
    if (currentMode === "edit")
      return ["Edit", employeeName].filter(Boolean).join(" · ");
    if (currentMode === "resubmit")
      return ["Resubmit", employeeName].filter(Boolean).join(" · ");
    return employeeName || "DA form";
  };

  const showResubmitButton = () => {
    const status = selectedEntry?.status || selectedEntry?.result?.status;
    return currentMode === "view" && status === "AWAITING RESUBMISSION";
  };

  const isReadOnly = currentMode === "view";
  const isCreate = currentMode === "create";
  const isViewMode = currentMode === "view";
  const isEditMode = currentMode === "edit";
  const isResubmitMode = currentMode === "resubmit";
  const isProcessing = isLoading || isUpdating || isSubmittingRef.current;

  const formKey = `da-form-${
    open ? "open" : "closed"
  }-${mode}-${hasInitialized}`;

  const canEdit = isViewMode && shouldEnableEditButton();
  const showResubmit = showResubmitButton();
  const notReadyReason =
    isCreate && isFormReady && !isFormValid() ? "Pick an MRF first" : "";

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="DA Form"
          title={getModalTitle()}
          status={isCreate ? "" : entry?.status}
          requestedBy={isCreate ? "" : entry?.submitted_by?.full_name}
          meta={
            isCreate
              ? []
              : [
                  entry?.submittable?.from_position?.charging?.department_name,
                  entry?.created_at
                    ? dayjs(entry.created_at).format("MMM D, YYYY")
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
            {isFormReady ? (
              <DAFormModalFields
                key={formKey}
                isCreate={isCreate}
                isReadOnly={isReadOnly}
                submissionId={submissionId}
                currentMode={currentMode}
                selectedEntry={selectedEntry}
                presetMrf={isCreate ? presetMrf : null}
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

          {isViewMode && (canEdit || showResubmit) && (
            <Box sx={DETAIL_FOOTER_SX}>
              {canEdit && (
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

          {!isReadOnly && (
            <FormFooter
              reasonText={notReadyReason}
              onCancel={
                (isEditMode || isResubmitMode) && originalMode === "view"
                  ? handleCancelEdit
                  : handleClose
              }
              onSubmit={handleSubmit(onSubmit)}
              submitLabel={
                isCreate ? "Submit" : isResubmitMode ? "Resubmit" : "Save"
              }
              submitIcon={
                isCreate || isResubmitMode ? <SendIcon /> : <EditIcon />
              }
              isSubmitting={isProcessing}
              submitDisabled={!isFormReady || !isFormValid()}
            />
          )}
        </form>
      </Dialog>
    </LocalizationProvider>
  );
};

export default DAFormModal;
