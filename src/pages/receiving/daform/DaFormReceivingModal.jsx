import { FormSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState, useRef } from "react";
import { useFormContext } from "react-hook-form";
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
} from "@mui/material";
import {
  Close as CloseIcon,
  Edit as EditIcon,
  Description as DescriptionIcon,
  EditOff as EditOffIcon,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useStartDaSubmissionMutation } from "../../../features/api/receiving/daFormReceivingApi";
import DaFormReceivingModalFields from "./DaFormReceivingModalFields";
import { getViewEditModeFormData } from "./DaFormGetValues";
import * as styles from "../../forms/developmentalAssignmentForm/daform/DAFormModal.styles";
import { useSnackbar } from "notistack";

const DaFormReceivingModal = ({
  open = false,
  onClose,
  selectedEntry = null,
  isLoading = false,
  mode = "view",
  submissionId = null,
  onModeChange,
  onRefreshDetails,
  isAssessmentMode = false,
  isCompletedMode = false,
}) => {
  const { reset, watch } = useFormContext();
  const { enqueueSnackbar } = useSnackbar();
  const [currentMode, setCurrentMode] = useState(mode);
  const [originalMode, setOriginalMode] = useState(mode);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [isFormReady, setIsFormReady] = useState(false);

  const prevOpenRef = useRef(open);
  const prevModeRef = useRef(mode);

  const [startDaSubmission, { isLoading: isStarting }] =
    useStartDaSubmissionMutation();

  // Re-render this form whenever any field changes.
  watch();

  useEffect(() => {
    if (open && selectedEntry) {
      const submissionIdValue =
        selectedEntry.submission_id || selectedEntry.result?.submission_id;
      setEditingEntryId(submissionIdValue);
    }
  }, [open, selectedEntry]);

  useEffect(() => {
    if (mode !== currentMode) {
      setCurrentMode(mode);
    }
  }, [mode]);

  useEffect(() => {
    if (onModeChange) {
      onModeChange(currentMode);
    }
  }, [currentMode, onModeChange]);

  const shouldEnableEditButton = () => {
    const status = selectedEntry?.status || selectedEntry?.result?.status;
    if (
      status === "APPROVED" ||
      status === "CANCELLED" ||
      status === "COMPLETED"
    )
      return false;
    const actions =
      selectedEntry?.actions ||
      selectedEntry?.result?.actions ||
      selectedEntry?.result?.submittable?.actions;
    return actions?.can_update === true;
  };

  const shouldShowReceiveButton = () => {
    const status = selectedEntry?.status || selectedEntry?.result?.status;
    return (
      status === "READY FOR ASSESSMENT" &&
      currentMode === "view" &&
      !isAssessmentMode &&
      !isCompletedMode
    );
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
      if (
        (mode === "view" || mode === "edit" || mode === "assess") &&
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

  const handleReceiveClick = async () => {
    const idToUse =
      editingEntryId ||
      selectedEntry?.submission_id ||
      selectedEntry?.result?.submission_id;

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

    try {
      setIsUpdating(true);
      await startDaSubmission(idToUse).unwrap();

      enqueueSnackbar("DA Form submission started successfully!", {
        variant: "success",
        autoHideDuration: 2000,
      });

      if (onRefreshDetails) {
        await onRefreshDetails();
      }

      handleClose();
    } catch (error) {
      console.error("Error starting DA submission:", error);

      let errorMessage = "Failed to start submission. Please try again.";
      if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      enqueueSnackbar(errorMessage, {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      setIsUpdating(false);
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
    onClose();
  };

  const getModalTitle = () => {
    const titles = {
      view: "VIEW DA FORM",
      edit: "EDIT DA FORM",
      assess: "ASSESS DA FORM",
    };
    return titles[currentMode] || "DA Form";
  };

  const isReadOnly = currentMode === "view" || isCompletedMode;
  const isViewMode = currentMode === "view";
  const isEditMode = currentMode === "edit";
  const isProcessing = isLoading || isUpdating || isStarting;

  const formKey = `da-form-receiving-${
    open ? "open" : "closed"
  }-${mode}-${hasInitialized}`;

  const receiveButtonStyles = {
    minWidth: 140,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    backgroundColor: isProcessing
      ? "color-mix(in srgb, var(--palette-primary) 30%, transparent)"
      : "var(--palette-primary)",
    color: "white",
    borderRadius: "8px",
    padding: "12px 20px",
    height: "44px",
    boxShadow: isProcessing ? "none" : "0 2px 4px rgba(0,0,0,0.1)",
    "&:hover": {
      backgroundColor: isProcessing
        ? "color-mix(in srgb, var(--palette-primary) 30%, transparent)"
        : "var(--palette-primary-dark)",
    },
    "&:disabled": {
      backgroundColor:
        "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
      color: "rgba(255, 255, 255, 0.5)",
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth={false}
        PaperProps={{ sx: styles.dialogPaperStyles }}>
        <DialogTitle sx={styles.dialogTitleStyles}>
          <Box sx={styles.titleBoxStyles}>
            <DescriptionIcon sx={styles.descriptionIconStyles} />
            <Typography
              variant="h6"
              component="div"
              sx={styles.titleTypographyStyles}>
              {getModalTitle()}
            </Typography>
            {isViewMode && !isCompletedMode && (
              <Tooltip title="EDIT DA" arrow placement="top">
                <span>
                  <IconButton
                    onClick={() => setCurrentMode("edit")}
                    disabled={!shouldEnableEditButton() || isProcessing}
                    size="small"
                    sx={styles.editIconButtonStyles}>
                    <EditIcon
                      sx={styles.editIconStyles(
                        !shouldEnableEditButton() || isProcessing,
                      )}
                    />
                  </IconButton>
                </span>
              </Tooltip>
            )}
            {isEditMode && originalMode === "view" && (
              <Tooltip title="CANCEL EDIT">
                <span>
                  <IconButton
                    onClick={handleCancelEdit}
                    disabled={isProcessing}
                    size="small"
                    sx={styles.cancelEditIconButtonStyles}>
                    <EditOffIcon sx={styles.editOffIconStyles} />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
          <IconButton
            aria-label="Close"
            onClick={handleClose}
            sx={styles.closeIconButtonStyles}>
            <CloseIcon sx={styles.closeIconStyles} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={styles.dialogContentStyles}>
          {isFormReady ? (
            <DaFormReceivingModalFields
              key={formKey}
              isReadOnly={isReadOnly}
              submissionId={submissionId}
              currentMode={currentMode}
              isAssessmentMode={isAssessmentMode}
              isCompletedMode={isCompletedMode}
            />
          ) : (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "400px",
              }}>
              <FormSkeleton fields={6} />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={styles.dialogActionsStyles}>
          {shouldShowReceiveButton() && (
            <Button
              onClick={handleReceiveClick}
              variant="contained"
              disabled={isProcessing}
              startIcon={isProcessing ? <CircularProgress size={16} /> : null}
              sx={receiveButtonStyles}>
              {isProcessing ? "Starting..." : "Receive"}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default DaFormReceivingModal;
