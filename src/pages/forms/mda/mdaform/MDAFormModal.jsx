import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  Typography,
  IconButton,
  Box,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import {
  Close as CloseIcon,
  Edit as EditIcon,
  Send as SendIcon,
  Print as PrintIcon,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import {
  useLazyGetMdaPrefillQuery,
  useLazyGetSingleMdaSubmissionQuery,
  useGetAllJobLevelsQuery,
  useGetAllPositionsQuery,
} from "../../../../features/api/forms/mdaApi";
import { useLazyGetDataChangeNoticeQuery } from "../../../../features/api/forms/dataChangeApi";
import MDAFormModalFields from "./MDAFormModalFields";
import {
  UpdateConfirmationDialog,
  ResubmitConfirmationDialog,
  PrintDialog,
} from "./MDAFormsDialogs";
import {
  setPrefillFormValues,
  getCreateModeInitialValues,
  getViewEditModeFormData,
} from "./MDAFieldsGetValues";
import { DataChangeNoticePrinting } from "./DataChangeNoticePrinting";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  FormFooter,
  NAVY,
  NavyOutlinedButton,
} from "../../../../reusable-components/detail/DetailParts";

const skeletonSx = {
  borderRadius: "6px",
};

const MDAFormSkeleton = () => (
  <Box sx={{ display: "flex", flexDirection: "column", gap: 3, py: 1 }}>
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
          <Skeleton variant="rounded" width={90} height={12} sx={skeletonSx} />
          <Skeleton variant="rounded" width="70%" height={20} sx={skeletonSx} />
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
      {Array.from({ length: 8 }).map((_, idx) => (
        <Skeleton key={idx} variant="rounded" height={56} sx={skeletonSx} />
      ))}
    </Box>

    <Skeleton variant="rounded" height={72} sx={skeletonSx} />
  </Box>
);

const MDAFormModal = ({
  open = false,
  onClose,
  onSave,
  onResubmit,
  selectedEntry = null,
  isLoading = false,
  mode = "create",
  employeeMovements = [],
  positions = [],
  submissionId = null,
}) => {
  const { setValue, reset, handleSubmit, formState, watch } = useFormContext();
  const { errors } = formState;

  const shouldLoadJobLevels = open;
  const { data: jobLevelsData, isLoading: isJobLevelsLoading } =
    useGetAllJobLevelsQuery(undefined, {
      skip: !shouldLoadJobLevels,
      refetchOnMountOrArgChange: true,
    });
  const jobLevels = jobLevelsData?.result || [];

  const shouldLoadPositions = open;
  const { data: positionsData, isLoading: isPositionsLoading } =
    useGetAllPositionsQuery(undefined, {
      skip: !shouldLoadPositions,
      refetchOnMountOrArgChange: true,
    });
  const positionsFromApi = positionsData?.result || [];

  const [currentMode, setCurrentMode] = useState(mode);
  const [originalMode, setOriginalMode] = useState(mode);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [selectedMovementId, setSelectedMovementId] = useState(null);
  const [movementType, setMovementType] = useState("");
  const [showUpdateConfirmation, setShowUpdateConfirmation] = useState(false);
  const [showResubmitConfirmation, setShowResubmitConfirmation] =
    useState(false);
  const [pendingFormData, setPendingFormData] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [isConfirmingUpdate, setIsConfirmingUpdate] = useState(false);
  const [isConfirmingResubmit, setIsConfirmingResubmit] = useState(false);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [printData, setPrintData] = useState(null);
  const [isPrintLoading, setIsPrintLoading] = useState(false);
  const [showPrintView, setShowPrintView] = useState(false);

  const [triggerPrefill, { data: prefillData, isLoading: isPrefillLoading }] =
    useLazyGetMdaPrefillQuery();
  const [triggerGetSubmission] = useLazyGetSingleMdaSubmissionQuery();
  const [triggerGetDataChangeNotice] = useLazyGetDataChangeNoticeQuery();

  useEffect(() => {
    if (open && selectedEntry) {
      const entryId = selectedEntry.result?.id || selectedEntry.id;
      setEditingEntryId(entryId);
    }
  }, [open, selectedEntry]);

  const shouldEnableEditButton = () => {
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

    const actions =
      selectedEntry?.result?.actions ||
      selectedEntry?.actions ||
      selectedEntry?.result?.submittable?.actions;

    const canResubmit = actions?.can_resubmit === true;

    return canResubmit;
  };

  const shouldShowPrintButton = () => {
    const status = selectedEntry?.result?.status || selectedEntry?.status;
    return status === "APPROVED";
  };

  useEffect(() => {
    if (open && currentMode === "create" && submissionId) {
      triggerPrefill(submissionId, false).then(() => {});
    }
  }, [open, currentMode, submissionId, triggerPrefill]);

  useEffect(() => {
    if (!open) {
      setHasInitialized(false);
      return;
    }

    if (hasInitialized) {
      return;
    }

    if (mode === "create") {
      setCurrentMode(mode);
      setOriginalMode(mode);
      setHasInitialized(true);
      reset(getCreateModeInitialValues());
      return;
    }

    if ((mode === "view" || mode === "edit") && selectedEntry) {
      if (isJobLevelsLoading || isPositionsLoading || jobLevels.length === 0) {
        return;
      }

      setCurrentMode(mode);
      setOriginalMode(mode);
      setHasInitialized(true);

      const formData = getViewEditModeFormData(selectedEntry, jobLevels);
      reset(formData);
    }
  }, [
    open,
    mode,
    hasInitialized,
    selectedEntry,
    jobLevels,
    isJobLevelsLoading,
    isPositionsLoading,
    reset,
  ]);

  useEffect(() => {
    if (
      open &&
      currentMode === "edit" &&
      originalMode === "view" &&
      selectedEntry &&
      jobLevels.length > 0
    ) {
      const formData = getViewEditModeFormData(selectedEntry, jobLevels);
      reset(formData);
    }
  }, [currentMode, open, originalMode, selectedEntry, jobLevels, reset]);

  useEffect(() => {
    if (prefillData?.result && currentMode === "create") {
      const data = prefillData.result;
      setMovementType(data.movement_type || "");
      setPrefillFormValues(setValue, data);
    }
  }, [prefillData, currentMode, setValue]);

  const handleModeChange = (newMode) => {
    setCurrentMode(newMode);
  };

  const handleCancelEdit = () => {
    setCurrentMode(originalMode);
    if (selectedEntry) {
      const formData = getViewEditModeFormData(selectedEntry, jobLevels);
      reset(formData);
    }
  };

  const onSubmit = async (data) => {
    // Required fields are checked by the field rules (message under each field).
    const formattedData = {
      ...data,
      movement_type: data.action_type,
      effective_date: data.effective_date
        ? dayjs(data.effective_date).format("YYYY-MM-DD")
        : null,
      birth_date: data.birth_date
        ? dayjs(data.birth_date).format("YYYY-MM-DD")
        : null,
    };

    if (currentMode === "edit") {
      setPendingFormData(formattedData);
      setShowUpdateConfirmation(true);
    } else {
      if (onSave) {
        await onSave(formattedData, currentMode);
        if (submissionId) {
          triggerPrefill(submissionId);
        }
      }
    }
  };

  const handleConfirmUpdate = async () => {
    setIsConfirmingUpdate(true);
    try {
      if (onSave && pendingFormData) {
        await onSave(pendingFormData, currentMode);
        if (submissionId) {
          triggerPrefill(submissionId);
        }
        setShowUpdateConfirmation(false);
        setPendingFormData(null);
      }
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setIsConfirmingUpdate(false);
    }
  };

  const handleCancelUpdate = () => {
    setShowUpdateConfirmation(false);
    setPendingFormData(null);
  };

  const handleResubmitClick = () => {
    setShowResubmitConfirmation(true);
  };

  const handleConfirmResubmit = async () => {
    if (!editingEntryId) {
      const fallbackId = selectedEntry?.result?.id || selectedEntry?.id;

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
      editingEntryId || selectedEntry?.result?.id || selectedEntry?.id;

    setIsConfirmingResubmit(true);
    try {
      setIsUpdating(true);
      await onResubmit(idToUse);
      setShowResubmitConfirmation(false);
      handleClose();
    } catch (error) {
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "An error occurred while resubmitting.";
      alert(`${errorMessage} Please try again.`);
    } finally {
      setIsUpdating(false);
      setIsConfirmingResubmit(false);
    }
  };

  const handleCancelResubmit = () => {
    setShowResubmitConfirmation(false);
  };

  const handlePrintClick = async () => {
    try {
      setIsPrintLoading(true);

      const dataChangeId =
        selectedEntry?.result?.data_change_id ||
        selectedEntry?.data_change_id ||
        selectedEntry?.result?.id ||
        selectedEntry?.id;

      if (!dataChangeId) {
        alert("Data Change ID not found");
        setIsPrintLoading(false);
        return;
      }

      const response = await triggerGetDataChangeNotice(dataChangeId).unwrap();

      if (response) {
        setPrintData(response);
        setShowPrintView(true);
      }
    } catch (error) {
      console.error("Print error:", error);
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "Failed to fetch data change notice. Please try again.";
      alert(errorMessage);
    } finally {
      setIsPrintLoading(false);
    }
  };

  const handleClosePrintDialog = () => {
    setShowPrintDialog(false);
    setPrintData(null);
  };

  const handleClosePrintView = () => {
    setShowPrintView(false);
    setPrintData(null);
  };

  const handleClose = () => {
    reset();
    setCurrentMode(mode);
    setOriginalMode(mode);
    setSelectedMovementId(null);
    setMovementType("");
    setShowUpdateConfirmation(false);
    setShowResubmitConfirmation(false);
    setPendingFormData(null);
    setIsUpdating(false);
    setEditingEntryId(null);
    setIsConfirmingUpdate(false);
    setIsConfirmingResubmit(false);
    setShowPrintDialog(false);
    setPrintData(null);
    setIsPrintLoading(false);
    setHasInitialized(false);
    setShowPrintView(false);
    if (submissionId) {
      triggerPrefill(submissionId);
    }
    onClose();
  };

  const getModalTitle = (subject) => {
    if (currentMode === "create") return "New MDA";
    if (currentMode === "edit")
      return ["Edit", subject].filter(Boolean).join(" · ");
    return subject || "Manpower data authority";
  };

  const showResubmitButton = () => {
    const isViewMode = currentMode === "view";
    const status = selectedEntry?.result?.status || selectedEntry?.status;
    return isViewMode && status === "AWAITING RESUBMISSION";
  };

  const isReadOnly = currentMode === "view";
  const isCreate = currentMode === "create";
  const isViewMode = currentMode === "view";
  const isEditMode = currentMode === "edit";
  const isViewOrEditEntry = mode === "view" || mode === "edit";
  const showLoadingState =
    (isPrefillLoading && isCreate && submissionId) ||
    (isViewOrEditEntry &&
      (isJobLevelsLoading || isPositionsLoading || !hasInitialized)) ||
    (isPositionsLoading && mode === "create");
  const isProcessing = isLoading || isUpdating || isPrintLoading;

  const formKey = `mda-form-${currentMode}-${open ? "open" : "closed"}`;

  if (showPrintView && printData) {
    return (
      <Dialog
        open={showPrintView}
        onClose={handleClosePrintView}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { minHeight: "90vh" },
        }}>
        <DialogTitle>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center">
            <Typography variant="h6">Data Change Notice</Typography>
            <IconButton aria-label="Close" onClick={handleClosePrintView}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DataChangeNoticePrinting data={printData} />
        </DialogContent>
      </Dialog>
    );
  }

  const root = selectedEntry?.result || selectedEntry || {};
  const dataSource = root.submittable || root;
  const employeeName = watch("employee_name");
  const subject = [
    dataSource.reference_number || root.reference_number,
    employeeName,
  ]
    .filter(Boolean)
    .join(" · ");
  const createdAt = root.created_at || root.requested_at;
  const canEdit = shouldEnableEditButton();
  const showPrint = shouldShowPrintButton();
  const showResubmit = showResubmitButton();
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
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType={
            isCreate && movementType
              ? `Manpower data authority · ${movementType}`
              : "Manpower data authority"
          }
          title={getModalTitle(subject)}
          status={isCreate || showLoadingState ? "" : root.status}
          requestedBy={
            isCreate || showLoadingState
              ? ""
              : root.submitted_by?.full_name || root.requested_by?.full_name
          }
          meta={
            isCreate || showLoadingState
              ? []
              : [
                  watch("from_department"),
                  createdAt ? dayjs(createdAt).format("MMM D, YYYY") : "",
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
            {showLoadingState ? (
              <MDAFormSkeleton />
            ) : (
              <MDAFormModalFields
                key={formKey}
                isCreate={isCreate}
                isReadOnly={isReadOnly}
                submissionId={submissionId}
                employeeMovements={employeeMovements}
                isPrefillLoading={isPrefillLoading}
                setSelectedMovementId={setSelectedMovementId}
                currentMode={currentMode}
                positions={positionsFromApi}
                jobLevels={jobLevels}
              />
            )}
          </Box>

          {isViewMode &&
            !showLoadingState &&
            (canEdit || showPrint || showResubmit) && (
              <Box sx={DETAIL_FOOTER_SX}>
                {canEdit && (
                  <NavyOutlinedButton
                    onClick={() => handleModeChange("edit")}
                    disabled={isProcessing}
                    startIcon={<EditIcon />}>
                    Edit
                  </NavyOutlinedButton>
                )}
                {showPrint && (
                  <NavyOutlinedButton
                    onClick={handlePrintClick}
                    disabled={isProcessing}
                    startIcon={
                      isPrintLoading ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <PrintIcon />
                      )
                    }>
                    Print notice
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
                    sx={navyContainedSx}>
                    {isProcessing ? "Resubmitting..." : "Resubmit"}
                  </Button>
                )}
              </Box>
            )}

          {!isReadOnly && !showLoadingState && (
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

      <UpdateConfirmationDialog
        open={showUpdateConfirmation}
        isConfirming={isConfirmingUpdate}
        selectedEntry={selectedEntry}
        onConfirm={handleConfirmUpdate}
        onCancel={handleCancelUpdate}
      />

      <ResubmitConfirmationDialog
        open={showResubmitConfirmation}
        isConfirming={isConfirmingResubmit}
        selectedEntry={selectedEntry}
        onConfirm={handleConfirmResubmit}
        onCancel={handleCancelResubmit}
      />

      <PrintDialog
        open={showPrintDialog}
        printData={printData}
        onClose={handleClosePrintDialog}
      />
    </LocalizationProvider>
  );
};

export default MDAFormModal;
