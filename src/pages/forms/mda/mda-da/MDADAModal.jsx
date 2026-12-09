import { FormSkeleton } from "../../../../reusable-components/skeletons/LoadingSkeletons";
import ConfirmDialog from "../../../../reusable-components/confirm-dialog/ConfirmDialog";
import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import {
  Dialog,
  Box,
  Button,
  Typography,
  CircularProgress,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Edit as EditIcon, Send as SendIcon } from "@mui/icons-material";
import dayjs from "dayjs";
import { useSnackbar } from "notistack";
import {
  useGetMdaDaPrefillQuery,
  useCreateMdaDaMutation,
  useUpdateMdaDaMutation,
  useLazyGetSingleMdaDaSubmissionQuery,
} from "../../../../features/api/forms/mdaDaApi";
import {
  useGetAllJobLevelsQuery,
  useGetAllPositionsQuery,
} from "../../../../features/api/forms/mdaApi";
import MDADAModalFields from "./MDADAModalFields";
import ConfirmationDialog from "../../../../styles/ConfirmationDialog";
import {
  getCreateModeInitialValues,
  setPrefillFormValues,
  setSubmissionFormValues,
} from "./MDADAFieldsGetValues";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  DetailLoading,
  FormFooter,
  NAVY,
  NavyOutlinedButton,
} from "../../../../reusable-components/detail/DetailParts";

const CONFIRM_MODULE = "Manpower Data Authority";

const MDADAModal = ({
  open = false,
  onClose,
  daSubmissionId = null,
  submissionId = null,
  mode = "create",
  selectedEntry = null,
  onModeChange,
  onResubmit,
  isLoading = false,
}) => {
  const { enqueueSnackbar } = useSnackbar();

  const methods = useForm({
    defaultValues: getCreateModeInitialValues(),
  });

  const { reset, setValue, handleSubmit } = methods;
  const [formInitialized, setFormInitialized] = useState(false);
  const [currentMode, setCurrentMode] = useState(mode);
  const [originalMode, setOriginalMode] = useState(mode);
  const [showResubmitConfirmation, setShowResubmitConfirmation] =
    useState(false);
  const [showUpdateConfirmation, setShowUpdateConfirmation] = useState(false);
  const [showCreateConfirmation, setShowCreateConfirmation] = useState(false);
  const [isConfirmingResubmit, setIsConfirmingResubmit] = useState(false);
  const [isConfirmingUpdate, setIsConfirmingUpdate] = useState(false);
  const [isConfirmingCreate, setIsConfirmingCreate] = useState(false);
  const [pendingFormData, setPendingFormData] = useState(null);

  const { data: jobLevelsData, isLoading: isJobLevelsLoading } =
    useGetAllJobLevelsQuery(undefined, {
      skip: !open,
      refetchOnMountOrArgChange: true,
    });
  const jobLevels = jobLevelsData?.result || [];

  const { data: positionsData, isLoading: isPositionsLoading } =
    useGetAllPositionsQuery(undefined, {
      skip: !open,
      refetchOnMountOrArgChange: true,
    });
  const positions = positionsData?.result || [];

  const {
    data: prefillData,
    isLoading: isPrefillLoading,
    isFetching: isPrefillFetching,
    error: prefillError,
  } = useGetMdaDaPrefillQuery(daSubmissionId, {
    skip: !open || !daSubmissionId || mode !== "create",
  });

  const [
    fetchSubmission,
    {
      data: submissionData,
      isLoading: isSubmissionLoading,
      error: submissionError,
    },
  ] = useLazyGetSingleMdaDaSubmissionQuery();

  const [createMdaDa, { isLoading: isCreating }] = useCreateMdaDaMutation();
  const [updateMdaDa, { isLoading: isUpdating }] = useUpdateMdaDaMutation();

  const showLoadingState =
    isPrefillLoading ||
    isPrefillFetching ||
    isJobLevelsLoading ||
    isPositionsLoading ||
    isSubmissionLoading;

  useEffect(() => {
    if (!open) {
      setFormInitialized(false);
      setCurrentMode(mode);
      setOriginalMode(mode);
      setShowResubmitConfirmation(false);
      setShowUpdateConfirmation(false);
      setShowCreateConfirmation(false);
      setPendingFormData(null);
      reset();
    }
  }, [open, mode, reset]);

  useEffect(() => {
    if (open && submissionId && (mode === "view" || mode === "edit")) {
      setFormInitialized(false);
      fetchSubmission(submissionId);
    }
  }, [open, submissionId, mode, fetchSubmission]);

  useEffect(() => {
    if (
      open &&
      mode === "create" &&
      prefillData &&
      !formInitialized &&
      !showLoadingState
    ) {
      setPrefillFormValues(setValue, prefillData);
      setFormInitialized(true);
    }
  }, [open, mode, prefillData, formInitialized, showLoadingState, setValue]);

  useEffect(() => {
    if (
      open &&
      (mode === "view" || mode === "edit") &&
      submissionData &&
      !formInitialized &&
      !showLoadingState
    ) {
      setSubmissionFormValues(setValue, submissionData);
      setFormInitialized(true);
    }
  }, [open, mode, submissionData, formInitialized, showLoadingState, setValue]);

  const shouldEnableEditButton = () => {
    if (currentMode !== "view") return false;

    const status = selectedEntry?.result?.status || selectedEntry?.status;
    if (status === "APPROVED" || status === "CANCELLED") {
      return false;
    }

    const actions =
      selectedEntry?.result?.actions ||
      selectedEntry?.actions ||
      selectedEntry?.result?.submittable?.actions;

    return actions?.can_update === true && !isProcessing;
  };

  const shouldEnableResubmitButton = () => {
    const status = selectedEntry?.result?.status || selectedEntry?.status;
    if (status === "APPROVED" || status === "CANCELLED") {
      return false;
    }

    const actions =
      selectedEntry?.result?.actions ||
      selectedEntry?.actions ||
      selectedEntry?.result?.submittable?.actions;

    return actions?.can_resubmit === true;
  };

  const handleClose = () => {
    setFormInitialized(false);
    setCurrentMode(mode);
    setOriginalMode(mode);
    setShowResubmitConfirmation(false);
    setShowUpdateConfirmation(false);
    setShowCreateConfirmation(false);
    setIsConfirmingResubmit(false);
    setIsConfirmingUpdate(false);
    setIsConfirmingCreate(false);
    setPendingFormData(null);
    reset();
    onClose();
  };

  const handleModeChange = (newMode) => {
    setCurrentMode(newMode);
    if (onModeChange) {
      onModeChange(newMode);
    }
  };

  const handleCancelEdit = () => {
    setCurrentMode(originalMode);
    if (submissionData) {
      setSubmissionFormValues(setValue, submissionData);
    }
  };

  const handleResubmitClick = () => {
    setShowResubmitConfirmation(true);
  };

  const handleConfirmResubmit = async () => {
    const idToUse =
      submissionId || selectedEntry?.result?.id || selectedEntry?.id;

    if (!idToUse) {
      enqueueSnackbar(
        "No submission ID found. Please close and reopen the modal.",
        {
          variant: "error",
          autoHideDuration: 3000,
        },
      );
      return;
    }

    if (!onResubmit || typeof onResubmit !== "function") {
      enqueueSnackbar(
        "Resubmit function not available. Please refresh the page.",
        {
          variant: "error",
          autoHideDuration: 3000,
        },
      );
      return;
    }

    setIsConfirmingResubmit(true);
    // The page's onResubmit shows the success / error message (shown twice before).
    try {
      await onResubmit(idToUse);
      setShowResubmitConfirmation(false);
      handleClose();
    } catch {
      // Already reported by onResubmit; keep the confirm open to retry.
    } finally {
      setIsConfirmingResubmit(false);
    }
  };

  const handleCancelResubmit = () => {
    setShowResubmitConfirmation(false);
  };

  const handleConfirmUpdate = async () => {
    if (!pendingFormData) return;

    setIsConfirmingUpdate(true);
    try {
      await updateMdaDa({
        id: submissionId,
        data: pendingFormData,
      }).unwrap();
      enqueueSnackbar("MDA (DA) updated successfully!", {
        variant: "success",
        autoHideDuration: 3000,
      });
      setShowUpdateConfirmation(false);
      setPendingFormData(null);
      handleClose();
    } catch (error) {
      const errorMessage =
        error?.data?.message || "Failed to update MDA (DA). Please try again.";
      enqueueSnackbar(errorMessage, {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      setIsConfirmingUpdate(false);
    }
  };

  const handleCancelUpdate = () => {
    setShowUpdateConfirmation(false);
    setPendingFormData(null);
  };

  const handleConfirmCreate = async () => {
    if (!pendingFormData) return;

    setIsConfirmingCreate(true);
    try {
      await createMdaDa(pendingFormData).unwrap();
      enqueueSnackbar("MDA (DA) created successfully!", {
        variant: "success",
        autoHideDuration: 3000,
      });
      setShowCreateConfirmation(false);
      setPendingFormData(null);
      handleClose();
    } catch (error) {
      const errorMessage =
        error?.data?.message || "Failed to create MDA (DA). Please try again.";
      enqueueSnackbar(errorMessage, {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      setIsConfirmingCreate(false);
    }
  };

  const handleCancelCreate = () => {
    setShowCreateConfirmation(false);
    setPendingFormData(null);
  };

  const onSubmit = async (data) => {
    const formattedData = {
      ...data,
      effective_date: data.effective_date
        ? dayjs(data.effective_date).format("YYYY-MM-DD")
        : null,
      birth_date: data.birth_date
        ? dayjs(data.birth_date).format("YYYY-MM-DD")
        : null,
    };

    setPendingFormData(formattedData);

    if (currentMode === "create") {
      setShowCreateConfirmation(true);
    } else if (currentMode === "edit") {
      setShowUpdateConfirmation(true);
    }
  };

  const isProcessing =
    isLoading ||
    isCreating ||
    isUpdating ||
    isConfirmingResubmit ||
    isConfirmingUpdate ||
    isConfirmingCreate;
  const formKey = `mdada-form-${open ? "open" : "closed"}-${currentMode}`;
  const isReadOnly = currentMode === "view";
  const isViewMode = currentMode === "view";
  const isEditMode = currentMode === "edit";

  const isCreate = currentMode === "create";

  const getTitle = (subject) => {
    if (isCreate) return "New MDA";
    if (currentMode === "edit")
      return ["Edit", subject].filter(Boolean).join(" · ");
    return subject || "Manpower data authority";
  };

  const showResubmitButton = () => {
    const status = selectedEntry?.result?.status || selectedEntry?.status;
    return isViewMode && status === "AWAITING RESUBMISSION";
  };

  const root = selectedEntry?.result || selectedEntry || {};
  const dataSource = root.submittable || root;
  const subject = [
    dataSource.reference_number || root.reference_number,
    methods.watch("employee_name"),
  ]
    .filter(Boolean)
    .join(" · ");
  const createdAt = root.created_at || root.requested_at;
  const showHeaderMeta = !isCreate && !showLoadingState;
  const canEdit = shouldEnableEditButton();
  const showResubmit = showResubmitButton() && !showLoadingState;
  // "Manpower Data Authority - MDA-0003" (or the employee before it has one).
  const confirmItemName =
    dataSource.reference_number ||
    root.reference_number ||
    methods.watch("employee_name");

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <FormProvider {...methods}>
        <Dialog
          open={open}
          onClose={handleClose}
          maxWidth="lg"
          fullWidth
          PaperProps={{ sx: DETAIL_PAPER_SX }}>
          <DetailHeader
            formType="Manpower data authority · Developmental assignment"
            title={getTitle(subject)}
            status={showHeaderMeta ? root.status : ""}
            requestedBy={
              showHeaderMeta
                ? root.submitted_by?.full_name || root.requested_by?.full_name
                : ""
            }
            meta={
              showHeaderMeta
                ? [
                    methods.watch("from_department"),
                    createdAt ? dayjs(createdAt).format("MMM D, YYYY") : "",
                  ]
                : []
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
              {showLoadingState ? (
                <DetailLoading
                  text={
                    isJobLevelsLoading || isPositionsLoading
                      ? "Loading form data..."
                      : "Loading employee data..."
                  }
                />
              ) : prefillError || submissionError ? (
                <Typography color="error" sx={{ py: 6, textAlign: "center" }}>
                  Failed to load data. Please try again.
                </Typography>
              ) : (
                <MDADAModalFields
                  key={formKey}
                  isReadOnly={isReadOnly}
                  currentMode={currentMode}
                  positions={positions}
                  jobLevels={jobLevels}
                />
              )}
            </Box>

            {isViewMode && !showLoadingState && (canEdit || showResubmit) && (
              <Box sx={DETAIL_FOOTER_SX}>
                {canEdit && (
                  <NavyOutlinedButton
                    onClick={() => handleModeChange("edit")}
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

            {!isReadOnly &&
              !showLoadingState &&
              !prefillError &&
              !submissionError && (
                <FormFooter
                  onCancel={
                    isEditMode && originalMode === "view"
                      ? handleCancelEdit
                      : handleClose
                  }
                  onSubmit={handleSubmit(onSubmit)}
                  submitLabel={isCreate ? "Submit" : "Save"}
                  submitIcon={isCreate ? <SendIcon /> : <EditIcon />}
                  isSubmitting={isProcessing}
                />
              )}
          </form>
        </Dialog>

        <ConfirmationDialog
          open={showResubmitConfirmation}
          onClose={handleCancelResubmit}
          onConfirm={handleConfirmResubmit}
          isLoading={isConfirmingResubmit}
          action="resubmit"
          module={CONFIRM_MODULE}
          itemName={confirmItemName}
        />

        <ConfirmationDialog
          open={showUpdateConfirmation}
          onClose={handleCancelUpdate}
          onConfirm={handleConfirmUpdate}
          isLoading={isConfirmingUpdate}
          action="update"
          module={CONFIRM_MODULE}
          itemName={confirmItemName}
        />

        <ConfirmationDialog
          open={showCreateConfirmation}
          onClose={handleCancelCreate}
          onConfirm={handleConfirmCreate}
          isLoading={isConfirmingCreate}
          action="submit"
          module={CONFIRM_MODULE}
          itemName={confirmItemName}
        />
      </FormProvider>
    </LocalizationProvider>
  );
};

export default MDADAModal;
