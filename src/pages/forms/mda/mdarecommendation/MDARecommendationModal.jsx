import { FormSkeleton } from "../../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  Typography,
  IconButton,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  Close as CloseIcon,
  Description as DescriptionIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import dayjs from "dayjs";
import { useSnackbar } from "notistack";
import MDARecommendationModalFields from "./MDARecommendationModalFields";
import {
  useUpdateMdaRecommendationMutation,
  useResubmitFormSubmissionMutation,
  useCreateMdaRecommendationMutation,
} from "../../../../features/api/forms/mdaRecommendationApi";
import {
  dialogPaperStyles,
  dialogTitleStyles,
  titleBoxStyles,
  descriptionIconStyles,
  titleTypographyStyles,
  closeIconButtonStyles,
  closeIconStyles,
  dialogContentStyles,
  dialogActionsStyles,
} from "../mdaform/MDAFornModal.styles";
import ConfirmationDialog from "../../../../styles/ConfirmationDialog";
import { getSavedScheduleLabel } from "../mdaform/MdaScheduleFields";

const formatPeso = (value) => {
  if (value === null || value === undefined || value === "") return "";
  const num = Number(value);
  if (Number.isNaN(num)) return "";
  return num.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const toNumberOrNull = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toFieldValue = (value) =>
  value === null || value === undefined ? "" : value;

// Job level can come back as a plain label string or as an object.
const getJobLevelText = (jobLevel) => {
  if (!jobLevel) return "";
  if (typeof jobLevel === "string") return jobLevel;
  const base =
    jobLevel.label ||
    jobLevel.title ||
    jobLevel.name ||
    jobLevel.job_level_name ||
    "";
  const rate = formatPeso(jobLevel.job_rate);
  return rate && base && !base.includes("₱") ? `${base} | ₱${rate}` : base;
};

// The Job Rate row is display-only: it comes from the job level, not from the
// user and not from the payload.
const getJobLevelRate = (side) => {
  if (!side) return "";
  if (side.job_level_rate !== undefined && side.job_level_rate !== null) {
    return side.job_level_rate;
  }
  if (side.job_level && typeof side.job_level === "object") {
    return toFieldValue(side.job_level.job_rate);
  }
  return "";
};

// Applies one side (from / to) of the prefill or of a saved submission.
const applySide = (setValue, prefix, side) => {
  if (!side) return;

  setValue(`${prefix}_position_title`, side.position_title || "");
  setValue(`${prefix}_job_level`, getJobLevelText(side.job_level));
  setValue(`${prefix}_department`, side.department || "");
  setValue(`${prefix}_sub_unit`, side.sub_unit || "");

  // Display-only, from the job level.
  setValue(`${prefix}_job_rate`, getJobLevelRate(side));

  // Salary rate (was job_rate). Falls back to the old key only until the
  // backend response is fully renamed.
  setValue(
    `${prefix}_salary_rate`,
    toFieldValue(side.salary_rate ?? side.job_rate),
  );
  setValue(`${prefix}_allowance`, toFieldValue(side.allowance));

  // DA allowance (was additional_rate).
  setValue(
    `${prefix}_da_allowance`,
    toFieldValue(side.da_allowance ?? side.additional_rate),
  );

  // B39: the prefill sends the schedule name; a saved MDA only its parts.
  setValue(
    `${prefix}_schedule`,
    typeof side.schedule === "string" && side.schedule
      ? side.schedule
      : getSavedScheduleLabel(side),
  );
  if (prefix === "to") {
    // Editable: preselected from the prefill (or the saved MDA).
    setValue("to_job_level_id", side.job_level_id || null);
    setValue("to_schedule_id", side.schedule_id || null);
  }
};

const MDARecommendationModal = ({
  open = false,
  onClose,
  submissionId = null,
  mode = "view",
  selectedEntry = null,
  onModeChange,
  isLoading = false,
  onRefreshDetails,
  onRefetch,
  prefillData = null,
  daSubmissionId = null,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const [createMdaRecommendation, { isLoading: isCreating }] =
    useCreateMdaRecommendationMutation();
  const [updateMdaRecommendation, { isLoading: isUpdating }] =
    useUpdateMdaRecommendationMutation();
  const [resubmitFormSubmission, { isLoading: isResubmitting }] =
    useResubmitFormSubmissionMutation();

  const [showResubmitConfirmation, setShowResubmitConfirmation] =
    useState(false);

  const methods = useForm({
    defaultValues: {
      employee_name: "",
      employee_number: "",
      birth_date: null,
      birth_place: "",
      gender: "",
      civil_status: "",
      nationality: "",
      address: "",
      tin_number: "",
      sss_number: "",
      pag_ibig_number: "",
      philhealth_number: "",
      effective_date: null,

      from_position_title: "",
      from_job_level: "",
      from_department: "",
      from_sub_unit: "",
      from_job_rate: "",
      from_salary_rate: "",
      from_allowance: "",
      from_da_allowance: "",
      from_schedule: "",

      to_position_title: "",
      to_job_level: "",
      to_department: "",
      to_sub_unit: "",
      to_job_rate: "",
      to_salary_rate: "",
      to_allowance: "",
      to_da_allowance: "",
      to_job_level_id: null,
      to_schedule_id: null,
      to_schedule: "",
    },
  });

  const { reset, setValue } = methods;

  useEffect(() => {
    if (!open) {
      reset();
      setShowResubmitConfirmation(false);
    }
  }, [open, reset]);

  useEffect(() => {
    if (open && prefillData) {
      setValue("employee_name", prefillData.employee_name || "");
      setValue("employee_number", prefillData.employee_number || "");
      setValue(
        "birth_date",
        prefillData.birth_date ? dayjs(prefillData.birth_date) : null,
      );
      setValue("birth_place", prefillData.birth_place || "");
      setValue("gender", prefillData.gender || "");
      setValue("civil_status", prefillData.civil_status || "");
      setValue("nationality", prefillData.nationality || "");
      setValue("address", prefillData.address || "");
      setValue("tin_number", prefillData.tin_number || "");
      setValue("sss_number", prefillData.sss_number || "");
      setValue("pag_ibig_number", prefillData.pag_ibig_number || "");
      setValue("philhealth_number", prefillData.philhealth_number || "");
      setValue(
        "effective_date",
        prefillData.effective_date ? dayjs(prefillData.effective_date) : null,
      );

      applySide(setValue, "from", prefillData.from);
      applySide(setValue, "to", prefillData.to);

      // HR enters the new salary rate; never pre-fill it from the prefill.
      setValue("to_salary_rate", "");
    }
  }, [open, prefillData, setValue]);

  useEffect(() => {
    if (open && selectedEntry?.result?.submittable && !prefillData) {
      const data = selectedEntry.result.submittable;

      setValue("employee_name", data.employee_name || "");
      setValue("employee_number", data.employee_number || "");
      setValue("birth_date", data.birth_date ? dayjs(data.birth_date) : null);
      setValue("birth_place", data.birth_place || "");
      setValue("gender", data.gender || "");
      setValue("civil_status", data.civil_status || "");
      setValue("nationality", data.nationality || "");
      setValue("address", data.address || "");
      setValue("tin_number", data.tin_number || "");
      setValue("sss_number", data.sss_number || "");
      setValue("pag_ibig_number", data.pag_ibig_number || "");
      setValue("philhealth_number", data.philhealth_number || "");
      setValue(
        "effective_date",
        data.effective_date ? dayjs(data.effective_date) : null,
      );

      applySide(setValue, "from", data.from_details);
      applySide(setValue, "to", data.to_details);
    }
  }, [open, selectedEntry, setValue, prefillData]);

  const shouldEnableEditButton = () => {
    if (prefillData) return false;

    const status = selectedEntry?.result?.status || selectedEntry?.status;

    if (status === "APPROVED" || status === "CANCELLED") {
      return false;
    }

    const actions =
      selectedEntry?.result?.actions ||
      selectedEntry?.actions ||
      selectedEntry?.result?.submittable?.actions;

    const canUpdate = actions?.can_update === true;

    return canUpdate;
  };

  const shouldEnableResubmitButton = () => {
    const status = selectedEntry?.result?.status || selectedEntry?.status;

    if (status === "APPROVED" || status === "CANCELLED") {
      return false;
    }

    if (status === "AWAITING RESUBMISSION") {
      return true;
    }

    const actions =
      selectedEntry?.result?.actions ||
      selectedEntry?.actions ||
      selectedEntry?.result?.submittable?.actions;

    const canResubmit = actions?.can_resubmit === true;

    return canResubmit;
  };

  const showResubmitButton = () => {
    const isViewMode = mode === "view";
    const status = selectedEntry?.result?.status || selectedEntry?.status;

    return isViewMode && status === "AWAITING RESUBMISSION";
  };

  const handleClose = () => {
    onClose();
  };

  // Only the TO side is editable. to_salary_rate is required;
  // allowance and DA allowance are optional.
  const validateEditableFields = async () => {
    const isValid = await methods.trigger([
      "effective_date",
      "to_job_level_id",
      "to_salary_rate",
      "to_allowance",
      "to_da_allowance",
    ]);

    if (!isValid) {
      enqueueSnackbar("Please fill in all required fields correctly", {
        variant: "error",
      });
    }

    return isValid;
  };

  const handleCreate = async () => {
    const isValid = await validateEditableFields();
    if (!isValid) return;

    try {
      const formData = methods.getValues();

      const payload = {
        form_id: 5,
        da_submission_id: daSubmissionId || prefillData?.da_submission_id,
        employee_id: prefillData?.employee_id,
        employee_name: formData.employee_name,
        employee_number: formData.employee_number,
        birth_date: formData.birth_date
          ? dayjs(formData.birth_date).format("YYYY-MM-DD")
          : null,
        birth_place: formData.birth_place,
        gender: formData.gender,
        civil_status: formData.civil_status,
        nationality: formData.nationality,
        address: formData.address,
        tin_number: formData.tin_number,
        sss_number: formData.sss_number,
        pag_ibig_number: formData.pag_ibig_number,
        philhealth_number: formData.philhealth_number,
        effective_date: formData.effective_date
          ? dayjs(formData.effective_date).format("YYYY-MM-DD")
          : null,
        movement_type: prefillData?.movement_type || "Developmental Assignment",

        from_position_id: prefillData?.from?.position_id,
        from_position_title: formData.from_position_title,
        from_department: formData.from_department,
        from_sub_unit: formData.from_sub_unit,
        from_job_level_id: prefillData?.from?.job_level_id,
        from_job_level: formData.from_job_level,
        from_schedule: formData.from_schedule || prefillData?.from?.schedule,
        from_salary_rate: toNumberOrNull(formData.from_salary_rate),
        from_allowance: toNumberOrNull(formData.from_allowance),
        from_da_allowance: toNumberOrNull(formData.from_da_allowance),

        to_position_id: prefillData?.to?.position_id,
        to_position_title: formData.to_position_title,
        to_department: formData.to_department,
        to_sub_unit: formData.to_sub_unit,
        // B39: HR can change the job level, effective date and schedule.
        to_job_level_id: formData.to_job_level_id,
        to_job_level: formData.to_job_level,
        to_schedule: formData.to_schedule || null,
        to_schedule_id: formData.to_schedule_id || null,
        to_salary_rate: toNumberOrNull(formData.to_salary_rate),
        to_allowance: toNumberOrNull(formData.to_allowance),
        to_da_allowance: toNumberOrNull(formData.to_da_allowance),
      };

      await createMdaRecommendation(payload).unwrap();

      enqueueSnackbar("MDA Recommendation created successfully", {
        variant: "success",
      });

      if (onRefreshDetails) {
        await onRefreshDetails();
      }

      if (onRefetch) {
        await onRefetch();
      }

      onClose();
    } catch (error) {
      console.error("Error creating MDA Recommendation:", error);
      enqueueSnackbar(
        error?.data?.message || "Failed to create MDA Recommendation",
        { variant: "error" },
      );
    }
  };

  const handleSave = async () => {
    const isValid = await validateEditableFields();
    if (!isValid) return;

    try {
      const formData = methods.getValues();

      const payload = {
        to_job_level_id: formData.to_job_level_id,
        to_job_level: formData.to_job_level,
        // B41: the MDA update takes the effective date and the to schedule.
        effective_date: formData.effective_date
          ? dayjs(formData.effective_date).format("YYYY-MM-DD")
          : null,
        to_schedule_id: formData.to_schedule_id || null,
        to_salary_rate: toNumberOrNull(formData.to_salary_rate),
        to_allowance: toNumberOrNull(formData.to_allowance),
        to_da_allowance: toNumberOrNull(formData.to_da_allowance),
      };

      await updateMdaRecommendation({
        id: submissionId,
        data: payload,
      }).unwrap();

      enqueueSnackbar("MDA Recommendation updated successfully", {
        variant: "success",
      });

      if (onRefreshDetails) {
        await onRefreshDetails();
      }

      if (onRefetch) {
        await onRefetch();
      }

      onModeChange("view");
      onClose();
    } catch (error) {
      console.error("Error updating MDA Recommendation:", error);
      enqueueSnackbar(
        error?.data?.message || "Failed to update MDA Recommendation",
        { variant: "error" },
      );
    }
  };

  const handleResubmitClick = () => {
    setShowResubmitConfirmation(true);
  };

  const handleConfirmResubmit = async () => {
    if (!submissionId) {
      enqueueSnackbar("Submission ID not found", { variant: "error" });
      setShowResubmitConfirmation(false);
      return;
    }

    try {
      await resubmitFormSubmission(submissionId).unwrap();
      enqueueSnackbar("Resubmitted successfully", { variant: "success" });

      if (onRefreshDetails) {
        await onRefreshDetails();
      }

      if (onRefetch) {
        await onRefetch();
      }

      setShowResubmitConfirmation(false);
      handleClose();
    } catch (error) {
      console.error("Error resubmitting:", error);
      enqueueSnackbar(error?.data?.message || "Failed to resubmit", {
        variant: "error",
      });
      setShowResubmitConfirmation(false);
    }
  };

  const handleCancelResubmit = () => {
    setShowResubmitConfirmation(false);
  };

  const isReadOnly = mode === "view" || isUpdating || isCreating;
  const isProcessing = isLoading || isUpdating || isResubmitting || isCreating;
  const shouldShowResubmit = showResubmitButton();

  const displayMode = prefillData
    ? "CREATE"
    : mode === "view"
      ? "VIEW"
      : "EDIT";

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <FormProvider {...methods}>
        <Dialog
          open={open}
          onClose={handleClose}
          maxWidth={false}
          PaperProps={{ sx: dialogPaperStyles }}>
          <DialogTitle sx={dialogTitleStyles}>
            <Box sx={titleBoxStyles}>
              <DescriptionIcon sx={descriptionIconStyles} />
              <Typography
                variant="h6"
                component="div"
                sx={titleTypographyStyles}>
                {displayMode} MDA (RECOMMENDATION)
              </Typography>
              {mode === "view" && !prefillData && (
                <Tooltip title="EDIT MDA RECOMMENDATION" arrow placement="top">
                  <span>
                    <IconButton
                      onClick={() => onModeChange && onModeChange("edit")}
                      disabled={!shouldEnableEditButton() || isProcessing}
                      size="small"
                      sx={{ ml: 2 }}>
                      <EditIcon
                        sx={{
                          color:
                            !shouldEnableEditButton() || isProcessing
                              ? "rgba(0, 0, 0, 0.26)"
                              : "rgba(0, 136, 32, 1)",
                        }}
                      />
                    </IconButton>
                  </span>
                </Tooltip>
              )}
            </Box>
            <IconButton
              aria-label="Close"
              onClick={handleClose}
              sx={closeIconButtonStyles}>
              <CloseIcon sx={closeIconStyles} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={dialogContentStyles}>
            {isLoading || isUpdating || isCreating ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "400px",
                  gap: 2,
                }}>
                <FormSkeleton fields={6} />
                <Typography variant="body1" color="text.secondary">
                  {isCreating
                    ? "Creating MDA..."
                    : isUpdating
                      ? "Saving changes..."
                      : "Loading submission details..."}
                </Typography>
              </Box>
            ) : (
              <MDARecommendationModalFields
                isReadOnly={prefillData ? false : isReadOnly}
                currentMode={prefillData ? "create" : mode}
                submissionId={submissionId}
              />
            )}
          </DialogContent>

          <DialogActions sx={dialogActionsStyles}>
            {shouldShowResubmit && !prefillData && (
              <Button
                onClick={handleResubmitClick}
                variant="contained"
                disabled={!shouldEnableResubmitButton() || isProcessing}
                startIcon={
                  isProcessing ? <CircularProgress size={16} /> : <SendIcon />
                }
                sx={{
                  backgroundColor: "#4caf50",
                  color: "white",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  paddingX: 3,
                  paddingY: 1,
                  borderRadius: 2,
                  "&:hover": {
                    backgroundColor: "#388e3c",
                  },
                  "&:disabled": {
                    backgroundColor: "var(--bg-subtle)",
                  },
                }}>
                {isProcessing ? "Resubmitting..." : "Resubmit"}
              </Button>
            )}

            {prefillData && (
              <Button
                onClick={handleCreate}
                variant="contained"
                startIcon={<CheckCircleIcon />}
                disabled={isCreating}
                sx={{
                  backgroundColor: "#4caf50",
                  color: "white",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  paddingX: 3,
                  paddingY: 1,
                  borderRadius: 2,
                  "&:hover": {
                    backgroundColor: "#388e3c",
                  },
                  "&:disabled": {
                    backgroundColor: "var(--bg-subtle)",
                  },
                }}>
                {isCreating ? "Creating..." : "Create MDA"}
              </Button>
            )}

            {mode === "edit" && !prefillData && (
              <Button
                onClick={handleSave}
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={isUpdating}
                sx={{
                  backgroundColor: "#4caf50",
                  color: "white",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  paddingX: 3,
                  paddingY: 1,
                  borderRadius: 2,
                  "&:hover": {
                    backgroundColor: "#388e3c",
                  },
                  "&:disabled": {
                    backgroundColor: "var(--bg-subtle)",
                  },
                }}>
                {isUpdating ? "Saving..." : "Save Changes"}
              </Button>
            )}
          </DialogActions>
        </Dialog>

        <ConfirmationDialog
          open={showResubmitConfirmation}
          onClose={handleCancelResubmit}
          onConfirm={handleConfirmResubmit}
          isLoading={isResubmitting}
          action="resubmit"
          module="MDA (RECOMMENDATION)"
        />
      </FormProvider>
    </LocalizationProvider>
  );
};

export default MDARecommendationModal;
