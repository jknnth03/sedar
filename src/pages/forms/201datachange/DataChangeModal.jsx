import { useState, useEffect } from "react";
import {
  Alert,
  Dialog,
  DialogContent,
  Box,
  Button,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import { useFormContext } from "react-hook-form";
import { styled } from "@mui/material/styles";
import dayjs from "dayjs";
import DataChangeModalFields, {
  getMrfFormValues,
  isReevaluationType,
} from "./DataChangeModalFields";
import {
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  FormFooter,
  NAVY,
  NavyOutlinedButton,
} from "../../../reusable-components/detail/DetailParts";
import { getApiErrorMessage } from "../../../utils/apiError";

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  backgroundColor: "var(--bg-paper)",
  flex: 1,
  padding: "16px 24px",
  overflow: "auto",
  "&::-webkit-scrollbar": {
    width: "8px",
  },
  "&::-webkit-scrollbar-track": {
    backgroundColor: "var(--bg-subtle)",
    borderRadius: "4px",
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "#c1c1c1",
    borderRadius: "4px",
    "&:hover": {
      backgroundColor: "#a1a1a1",
    },
  },
}));

const generateUniqueId = (prefix = "attachment") => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const DataChangeModalSkeleton = () => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      gap: 3,
      px: 2,
      py: 1,
    }}>
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        columnGap: 4,
        rowGap: 2.5,
      }}>
      {Array.from({ length: 6 }).map((_, idx) => (
        <Box
          key={idx}
          sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
          <Skeleton variant="rounded" width={90} height={12} />
          <Skeleton variant="rounded" width="65%" height={20} />
        </Box>
      ))}
    </Box>

    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        columnGap: 2,
        rowGap: 1.5,
      }}>
      {Array.from({ length: 6 }).map((_, idx) => (
        <Skeleton key={idx} variant="rounded" height={56} />
      ))}
    </Box>

    <Skeleton variant="rounded" height={90} />
    <Skeleton variant="rounded" height={90} />
  </Box>
);

const DataChangeModal = ({
  open,
  onClose,
  onSave,
  onResubmit,
  selectedEntry = null,
  isLoading = false,
  mode = "view",
  onModeChange,
  onRefreshDetails,
  onSuccessfulSave,
  onCreateMDA,
  presetMrf = null,
  batchError = null,
}) => {
  const { handleSubmit, reset, trigger, setValue, watch } = useFormContext();

  const watchedMovementType = watch("movement_type_id");

  const isTransferDueToPromotion = (() => {
    const name =
      watchedMovementType?.name || watchedMovementType?.type_name || "";
    return name.toLowerCase() === "transfer due to promotion";
  })();

  const [getFormDataForSubmission, setGetFormDataForSubmission] =
    useState(null);
  const [currentMode, setCurrentMode] = useState(mode);
  const [originalMode, setOriginalMode] = useState(mode);
  const [formInitialized, setFormInitialized] = useState(false);
  const [lastEntryId, setLastEntryId] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState(null);

  useEffect(() => {
    if (open && selectedEntry?.result?.id) {
      setEditingEntryId(selectedEntry.result.id);
    }
  }, [open, selectedEntry?.result?.id]);

  const shouldEnableEditButton = () => {
    const status = selectedEntry?.result?.status;
    if (status === "APPROVED" || status === "CANCELLED") {
      return false;
    }
    return selectedEntry?.result?.actions?.can_update === true;
  };

  const shouldEnableResubmitButton = () => {
    const status = selectedEntry?.result?.status;
    if (status === "APPROVED" || status === "CANCELLED") {
      return false;
    }
    return selectedEntry?.result?.actions?.can_resubmit === true;
  };

  const shouldShowResubmitButton = () => {
    const status = selectedEntry?.result?.status;
    return currentMode === "view" && status === "AWAITING RESUBMISSION";
  };

  // HR (the MDA preparer) only: the requester gets can_create_mda false, so the
  // button is hidden for them instead of showing greyed out.
  const shouldShowCreateMDAButton = () => {
    return (
      selectedEntry?.result?.status === "PENDING MDA CREATION" &&
      selectedEntry?.result?.actions?.can_create_mda === true
    );
  };

  const shouldEnableCreateMDAButton = () => {
    return selectedEntry?.result?.actions?.can_create_mda === true;
  };

  const handleModeChange = (newMode) => {
    setCurrentMode(newMode);
    if (onModeChange) {
      onModeChange(newMode);
    }
    if (newMode === "edit") {
      setFormInitialized(false);
    }
  };

  const handleCancelEdit = () => {
    setCurrentMode(originalMode);
    if (onModeChange) {
      onModeChange(originalMode);
    }
    setFormInitialized(false);
  };

  const handleClose = () => {
    setCurrentMode("view");
    setOriginalMode("view");
    setFormInitialized(false);
    setLastEntryId(null);
    setIsUpdating(false);
    setEditingEntryId(null);
    reset();
    onClose();
  };

  const handleFormDataCallback = (getFormDataFn) => {
    setGetFormDataForSubmission(() => getFormDataFn);
  };

  const getModalTitle = (subject) => {
    if (currentMode === "create") return "New 201 data change w/o DA";
    if (currentMode === "edit")
      return ["Edit", subject].filter(Boolean).join(" · ");
    return subject || "Data change request";
  };

  const handleSuccessfulSaveComplete = () => {
    setCurrentMode("view");
    setOriginalMode("view");
    setFormInitialized(false);
    if (onRefreshDetails) {
      setTimeout(() => {
        onRefreshDetails();
      }, 200);
    }
  };

  useEffect(() => {
    if (onSuccessfulSave && typeof onSuccessfulSave === "function") {
      onSuccessfulSave(handleSuccessfulSaveComplete);
    }
  }, [onSuccessfulSave]);

  const onSubmit = async (data) => {
    try {
      setIsUpdating(true);

      if (!isTransferDueToPromotion) {
        const attachments = data.attachments || [];
        const hasValidAttachment = attachments.some(
          (att) =>
            att.file_attachment instanceof File ||
            (att.existing_file_name && !att.is_new_file),
        );

        if (!hasValidAttachment) {
          alert("Please upload at least one attachment before submitting.");
          setIsUpdating(false);
          return;
        }
      }

      const isFormValid = await trigger();
      if (!isFormValid) {
        setIsUpdating(false);
        return;
      }

      if (!getFormDataForSubmission) {
        alert("Form data function not available. Please try again.");
        setIsUpdating(false);
        return;
      }

      const formData = getFormDataForSubmission();
      if (!formData) {
        alert("Failed to create form data. Please try again.");
        setIsUpdating(false);
        return;
      }

      const entryIdToUse =
        currentMode === "edit"
          ? editingEntryId || selectedEntry?.result?.id
          : null;

      const saved = await onSave(
        formData,
        isBatch ? "reevaluation" : currentMode,
        entryIdToUse,
      );

      // A failed save keeps the form open as it was.
      if (currentMode === "create" && saved !== false) {
        handleSuccessfulSaveComplete();
      }
    } catch (error) {
      alert(getApiErrorMessage(error, "An error occurred while submitting the form. Please try again."));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResubmit = async () => {
    const entryId = selectedEntry?.result?.id;

    if (entryId && onResubmit) {
      try {
        setIsUpdating(true);
        const success = await onResubmit(entryId);
        if (success) {
          setFormInitialized(false);
          if (onRefreshDetails) {
            setTimeout(() => {
              onRefreshDetails();
            }, 200);
          }
        }
      } catch (error) {
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleCreateMDAClick = () => {
    if (onCreateMDA && selectedEntry?.result) {
      const submissionData = {
        ...selectedEntry.result,
        id: selectedEntry.result.submittable?.id || selectedEntry.result.id,
      };
      onCreateMDA(submissionData);
      setTimeout(() => {
        handleClose();
      }, 100);
    }
  };

  useEffect(() => {
    if (open) {
      setCurrentMode(mode);
      setOriginalMode(mode);
      setFormInitialized(false);
      setLastEntryId(null);
    }
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const currentId = selectedEntry?.result?.id;
    if (currentId !== lastEntryId) {
      setFormInitialized(false);
      setLastEntryId(currentId);
    }
  }, [open, selectedEntry?.result?.id, lastEntryId]);

  useEffect(() => {
    if (open && currentMode === "create" && !formInitialized) {
      // No to_job_rate: the requestor never sees or enters a salary.
      // HR sets the new rate later in the MDA.
      // From the Pending tab: the MRF and what it fills are already picked.
      reset({
        form_id: { id: 4 },
        // The MRF already has its movement type (null on older MRFs).
        movement_type_id: presetMrf?.movement_type || null,
        effective_date: null,
        ...getMrfFormValues(presetMrf),
        approved_mrf_id: presetMrf,
        justification: "",
        remarks: "",
        attachments: [],
        reeval_position: null,
        reeval_employee_ids: [],
        reeval_job_level: null,
        reeval_schedule: null,
        reeval_remarks: "",
      });
      setEditingEntryId(null);
      setFormInitialized(true);
    }
  }, [open, currentMode, formInitialized, reset, presetMrf]);

  useEffect(() => {
    if (
      open &&
      (currentMode === "view" || currentMode === "edit") &&
      selectedEntry &&
      !formInitialized
    ) {
      const submittable = selectedEntry.result?.submittable;
      const submittedBy = selectedEntry.result?.submitted_by;
      const employee = selectedEntry.result?.employee || submittable?.employee;
      const mrfDetails = selectedEntry.result?.mrf_details || {};

      if (submittable) {
        const employeeInfo = employee || submittedBy || {};
        const employeeName =
          employeeInfo.full_name ||
          employeeInfo.employee_name ||
          employeeInfo.name ||
          submittedBy?.full_name ||
          "Unknown Employee";

        const formData = {
          form_id: { id: selectedEntry.result.form?.id || 4 },
          employee_id: {
            id: submittable.employee_id || employeeInfo.id,
            employee_name: employeeName,
            full_name: employeeName,
            position_title: employeeInfo.position_title || "N/A",
            department: employeeInfo.department || "N/A",
            sub_unit: employeeInfo.sub_unit || "N/A",
            schedule: employeeInfo.schedule || "N/A",
            general_info: { full_name: employeeName },
          },
          movement_type_id: submittable.movement_type
            ? {
                id: submittable.movement_type.id,
                name:
                  submittable.movement_type.name ||
                  submittable.movement_type.type_name,
              }
            : null,
          effective_date: submittable.effective_date
            ? dayjs(submittable.effective_date)
            : null,
          to_position_id: submittable.to_position
            ? {
                id: submittable.to_position.id,
                title: {
                  name:
                    submittable.to_position.title?.name || "Unknown Position",
                },
                name: submittable.to_position.title?.name || "Unknown Position",
              }
            : null,
          approved_mrf_id:
            submittable.approved_mrf || mrfDetails.id
              ? {
                  id: submittable.approved_mrf?.id || mrfDetails.id,
                  submission_title:
                    submittable.approved_mrf?.submission_title ||
                    mrfDetails.linked_mrf_title ||
                    "",
                }
              : null,
          justification: submittable.justification || "",
          remarks: submittable.remarks || "",
        };

        Object.keys(formData).forEach((key) => {
          setValue(key, formData[key], { shouldValidate: false });
        });

        const attachmentsData = submittable.attachments || [];
        const attachmentFields =
          attachmentsData.length > 0
            ? attachmentsData.map((attachment) => ({
                id: generateUniqueId(),
                file_attachment: null,
                existing_file_name:
                  attachment.original_filename ||
                  attachment.file_path?.split("/").pop() ||
                  "Unknown file",
                existing_file_path: attachment.file_path,
                existing_file_id: attachment.id,
                is_new_file: false,
                keep_existing: true,
              }))
            : [
                {
                  id: generateUniqueId(),
                  file_attachment: null,
                  existing_file_name: null,
                  is_new_file: true,
                },
              ];

        setValue("attachments", attachmentFields, { shouldValidate: false });
        setFormInitialized(true);
      }
    }
  }, [open, currentMode, selectedEntry, formInitialized, setValue]);

  const isProcessing = isLoading || isUpdating;

  // Concern 17: re-evaluation for many employees. SUBMIT says what is missing.
  const isBatch =
    currentMode === "create" && isReevaluationType(watchedMovementType);
  const batchCount = (watch("reeval_employee_ids") || []).length;
  const batchEffectiveDate = watch("effective_date");
  const hasBatchFile = (watch("attachments") || []).some(
    (att) => att?.file_attachment instanceof File,
  );
  const batchReason = !isBatch
    ? ""
    : !watch("reeval_position")
      ? "Pick a position."
      : batchCount === 0
        ? "Tick at least one employee."
        : !watch("reeval_job_level")
          ? "Pick the new job level."
          : !batchEffectiveDate || !dayjs(batchEffectiveDate).isValid()
            ? "Set the effective date."
            : !hasBatchFile
              ? "Attach at least one file."
              : "";
  const batchSubmitLabel = `Submit ${batchCount ? `${batchCount} ` : ""}data change${
    batchCount === 1 ? "" : "s"
  }`;

  const isViewOrEdit = currentMode === "view" || currentMode === "edit";
  const showSkeleton =
    isViewOrEdit && (!selectedEntry?.result || !formInitialized);

  const submittable = selectedEntry?.result?.submittable || {};
  const subject = [
    submittable.reference_number,
    submittable.employee?.full_name,
  ]
    .filter(Boolean)
    .join(" · ");
  const isFormMode = currentMode === "create" || currentMode === "edit";
  const canEdit = shouldEnableEditButton();
  const showResubmit = shouldShowResubmitButton();
  const showCreateMda = shouldShowCreateMDAButton();
  const navyContainedSx = {
    width: 150,
    height: "40px",
    fontSize: "14px",
    fontWeight: 600,
    borderRadius: 1,
    boxShadow: "none",
    backgroundColor: NAVY,
    "&:hover": { backgroundColor: "rgb(25, 45, 84)" },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="201 Data Change w/o DA"
          title={getModalTitle(subject)}
          status={
            currentMode === "create" || showSkeleton
              ? ""
              : selectedEntry?.result?.status
          }
          requestedBy={
            currentMode === "create" || showSkeleton
              ? ""
              : selectedEntry?.result?.submitted_by?.full_name
          }
          meta={
            currentMode === "create" || showSkeleton
              ? []
              : [
                  submittable.batch_reference &&
                    `Batch ${submittable.batch_reference}`,
                  submittable.from_position?.charging?.department_name,
                  selectedEntry?.result?.created_at
                    ? dayjs(selectedEntry.result.created_at).format(
                        "MMM D, YYYY",
                      )
                    : "",
                ]
          }
          onClose={handleClose}
          closeDisabled={isProcessing}
        />

        <form
          onSubmit={handleSubmit(onSubmit)}
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
          }}>
          <StyledDialogContent>
            {isBatch && batchError?.message && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {batchError.message}
              </Alert>
            )}
            {showSkeleton ? (
              <DataChangeModalSkeleton />
            ) : (
              <DataChangeModalFields
                isLoading={isProcessing}
                mode={currentMode}
                onFormDataCreate={handleFormDataCallback}
                selectedEntry={selectedEntry}
                presetMrf={currentMode === "create" ? presetMrf : null}
                batchError={batchError}
                formInitialized={formInitialized}
                key={`${selectedEntry?.result?.id}-${currentMode}-${formInitialized}-${selectedEntry?.result?.updated_at}`}
              />
            )}
          </StyledDialogContent>

          {currentMode === "view" &&
            !showSkeleton &&
            (canEdit || showResubmit || showCreateMda) && (
              <Box sx={DETAIL_FOOTER_SX}>
                {canEdit && (
                  <NavyOutlinedButton
                    onClick={() => handleModeChange("edit")}
                    disabled={isProcessing}
                    startIcon={<EditIcon />}>
                    Edit
                  </NavyOutlinedButton>
                )}
                {showCreateMda && (
                  <Button
                    onClick={handleCreateMDAClick}
                    variant="contained"
                    disabled={!shouldEnableCreateMDAButton() || isProcessing}
                    startIcon={<AddIcon />}
                    sx={{ ...navyContainedSx, width: "auto", px: 2.5 }}>
                    Create MDA
                  </Button>
                )}
                {showResubmit && (
                  <Button
                    onClick={handleResubmit}
                    variant="contained"
                    disabled={!shouldEnableResubmitButton() || isProcessing}
                    startIcon={
                      isProcessing ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <SendIcon />
                      )
                    }
                    sx={navyContainedSx}>
                    {isProcessing ? "Resubmitting..." : "Resubmit"}
                  </Button>
                )}
              </Box>
            )}

          {isFormMode && !showSkeleton && (
            <FormFooter
              onCancel={
                currentMode === "edit" && originalMode === "view"
                  ? handleCancelEdit
                  : handleClose
              }
              onSubmit={handleSubmit(onSubmit)}
              submitLabel={
                isBatch
                  ? batchSubmitLabel
                  : currentMode === "create"
                    ? "Submit"
                    : "Save"
              }
              reasonText={batchReason}
              submitDisabled={Boolean(batchReason)}
              submitIcon={
                currentMode === "create" ? <SendIcon /> : <EditIcon />
              }
              isSubmitting={isProcessing}
            />
          )}
        </form>
      </Dialog>
    </LocalizationProvider>
  );
};

export default DataChangeModal;
