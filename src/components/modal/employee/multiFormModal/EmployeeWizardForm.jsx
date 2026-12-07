import React, { useEffect, useCallback } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Fade,
  LinearProgress,
  Tooltip,
  Stepper,
  Step,
  StepLabel,
  StepIcon,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import {
  Close as CloseIcon,
  CheckCircle,
  Error,
  Edit as EditIcon,
  EditOff,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import "./Employee.scss";

import { getStepValidationSchema } from "../../../../schema/employees/FlattenedEmployeeSchema.js";
import {
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
} from "../../../../features/api/employee/mainApi.js";
import { CustomStepIcon } from "./EmployeeWizardStyledComponents.jsx";
import {
  STEPS,
  initializeFormData,
  getDialogTitle,
} from "./EmployeeWizardHelpers.js";
import { getDefaultValues } from "./EmployeeUtils.js";
import EmployeeWizardActions from "./EmployeeWizardActions.jsx";

import {
  useEmployeeWizardLogic,
  useEmploymentTypeHandler,
  useFormSubmission,
  useStepNavigation,
  getEmployeeFullName,
} from "./EmployeeWizardLogic.js";

import AddressForm from "./forms/AddressForm.jsx";
import PositionForm from "./forms/PositionForm.jsx";
import EmploymentTypeForm from "./forms/EmploymentTypesForm.jsx";
import AttainmentForm from "./forms/AttainmentForm.jsx";
import AccountForm from "./forms/AccountForm.jsx";
import ContactForm from "./forms/ContactForm.jsx";
import FileForm from "./forms/FileForm.jsx";
import ReviewStep from "./forms/ReviewStep";
import GeneralForm from "./forms/GeneralForm.jsx";

const isEnableEditPermission = (permission) => {
  const value =
    typeof permission === "string"
      ? permission
      : (permission?.permissionId ?? permission?.name ?? "");
  return String(value)
    .toUpperCase()
    .replace(/[\s._-]/g, "")
    .endsWith("ENABLEEDIT");
};

const EmployeeWizardForm = ({
  open,
  onClose,
  initialData = null,
  mode = "create",
  initialStep = 0,
  onSubmit: onSubmitProp,
  onRefetch,
  refetchQueries,
  autoCloseAfterUpdate = true,
}) => {
  const fullAuthState = useSelector((state) => state.auth);
  const [hasEnableEditPermission, setHasEnableEditPermission] =
    React.useState(false);

  React.useEffect(() => {
    let localPerms = [];
    try {
      const roleData = JSON.parse(localStorage.getItem("userRole") ?? "null");
      localPerms =
        roleData?.accessPermissions ?? roleData?.access_permissions ?? [];
    } catch {
      localPerms = [];
    }

    const reduxPerms =
      fullAuthState?.user?.access_permissions ??
      fullAuthState?.user?.role?.access_permissions ??
      [];

    const allPerms = [
      ...(Array.isArray(localPerms) ? localPerms : []),
      ...(Array.isArray(reduxPerms) ? reduxPerms : []),
    ];

    setHasEnableEditPermission(allPerms.some(isEnableEditPermission));
  }, [fullAuthState, open]);

  const wizardLogic = useEmployeeWizardLogic(
    mode,
    initialStep,
    initialData,
    open,
  );
  const {
    activeStep,
    setActiveStep,
    submissionResult,
    setSubmissionResult,
    currentMode,
    setCurrentMode,
    originalMode,
    isProcessing,
    isClosing,
    blockAllInteractions,
    isFormInitialized,
    setIsFormInitialized,
    isInitializedRef,
    lastInitialDataRef,
    resetState,
  } = wizardLogic;

  const [createEmployee, { isLoading: isCreating }] =
    useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] =
    useUpdateEmployeeMutation();

  const isSubmitting = (isCreating || isUpdating || isProcessing) && !isClosing;
  const isViewMode = currentMode === "view";
  const isEditMode = currentMode === "edit";
  const isCreateMode = currentMode === "create";
  const isViewOrEditMode = isViewMode || isEditMode;
  const isDisabled = isSubmitting || blockAllInteractions;
  const canEdit = hasEnableEditPermission;

  const isEmployeeInactive =
    initialData?.status === "INACTIVE" ||
    initialData?.general_info?.status === "INACTIVE";
  const canEditEmployee = canEdit && !isEmployeeInactive;

  const methods = useForm({
    defaultValues: getDefaultValues({ mode, initialData }),
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUnregister: false,
  });

  const {
    handleSubmit,
    reset,
    watch,
    setValue,
    clearErrors,
    getValues,
    setError,
    trigger,
    formState: { errors },
  } = methods;

  const handleEmploymentTypeChange = useEmploymentTypeHandler(setValue);

  const handleClose = () => {
    resetState();
    if (onClose) onClose();
  };

  const collectAttainmentData = useCallback(() => {
    // Edit and View read the attainment elsewhere; only the create summary uses this.
    if (!isCreateMode) return;

    const formValues = getValues();
    const attainmentEntry = {
      program_id: formValues.program_id,
      program: formValues.program_id,
      degree_id: formValues.degree_id,
      degree: formValues.degree_id,
      honor_title_id: formValues.honor_title_id,
      honor_title: formValues.honor_title_id,
      attainment_id: formValues.attainment_id,
      attainment: formValues.attainment_id,
      academic_year_from: formValues.academic_year_from,
      academic_year_to: formValues.academic_year_to,
      gpa: formValues.gpa,
      institution: formValues.institution,
      attainment_remarks: formValues.attainment_remarks,
      attainment_attachment: formValues.attainment_attachment,
      attachment_filename:
        formValues.attachment_filename ||
        formValues.existing_attachment_filename,
      attainment_attachment_filename:
        formValues.attachment_filename ||
        formValues.existing_attachment_filename,
      existing_attachment_filename: formValues.existing_attachment_filename,
      existing_attachment_url: formValues.existing_attachment_url,
      attachment_url: formValues.existing_attachment_url,
      id: formValues.id,
    };

    setValue("attainments", [attainmentEntry], { shouldValidate: false });
  }, [isCreateMode, getValues, setValue]);

  const validateCurrentStep = useCallback(async () => {
    try {
      const formData = getValues();
      const stepSchema = getStepValidationSchema(activeStep, currentMode);
      await stepSchema.validate(formData, {
        abortEarly: false,
        context: { mode: currentMode },
      });
      return true;
    } catch (err) {
      if (err.inner) {
        err.inner.forEach((error) => {
          setError(error.path, {
            type: "manual",
            message: error.message,
          });
        });
      }
      return false;
    }
  }, [activeStep, currentMode, getValues, setError]);

  const { onSubmit, handleUpdateAtStep, onError } = useFormSubmission({
    isDisabled,
    isCreateMode,
    currentMode,
    initialData,
    onSubmitProp,
    onRefetch,
    refetchQueries,
    createEmployee,
    updateEmployee,
    setIsProcessing: wizardLogic.setIsProcessing,
    setSubmissionResult,
    setBlockAllInteractions: wizardLogic.setBlockAllInteractions,
    setIsClosing: wizardLogic.setIsClosing,
    handleClose,
    autoCloseAfterUpdate,
    getValues,
    setError,
  });

  const { handleNext, handleBack, handleStepClick } = useStepNavigation(
    activeStep,
    setActiveStep,
    setSubmissionResult,
    isDisabled,
    isViewMode,
    validateCurrentStep,
  );

  // Create mode: the steps that passed validation. They stay green and clickable even after going back,
  // so you can jump forward again to a step you already completed.
  const [completedSteps, setCompletedSteps] = React.useState([]);

  const markStepCompleted = useCallback((step, completed) => {
    // Final Summary has nothing to validate; it is only done once the employee is created.
    if (step === STEPS.length - 1) return;
    setCompletedSteps((prev) =>
      completed
        ? prev.includes(step)
          ? prev
          : [...prev, step]
        : prev.filter((s) => s !== step),
    );
  }, []);

  // Silent check (no error messages) used to decide whether a step stays green when you leave it.
  const isStepValid = useCallback(
    async (step) => {
      try {
        await getStepValidationSchema(step, currentMode).validate(getValues(), {
          abortEarly: true,
          context: { mode: currentMode },
        });
        return true;
      } catch {
        return false;
      }
    },
    [currentMode, getValues],
  );

  useEffect(() => {
    if (!open) setCompletedSteps([]);
  }, [open]);

  // Whether a step can be clicked in create mode: any step before the current one, or a step ahead
  // when every step between it and the current one is already completed (the next step is always
  // tried; it is validated on click).
  const canClickCreateStep = (index) => {
    if (index === activeStep) return false;
    if (index < activeStep) return true;
    for (let s = activeStep + 1; s < index; s += 1) {
      if (!completedSteps.includes(s)) return false;
    }
    return true;
  };

  const enhancedHandleNext = useCallback(async () => {
    if (isDisabled) return;

    if (activeStep === 4) {
      collectAttainmentData();
    }

    const isValid = await validateCurrentStep();
    if (isValid) {
      if (isCreateMode) markStepCompleted(activeStep, true);
      handleNext();
    }
  }, [
    isDisabled,
    activeStep,
    isCreateMode,
    collectAttainmentData,
    validateCurrentStep,
    markStepCompleted,
    handleNext,
  ]);

  // Back arrow: same, but also re-check the step being left so it keeps (or loses) its green.
  const enhancedHandleBack = useCallback(async () => {
    if (isDisabled) return;
    if (isCreateMode) {
      if (activeStep === 4) collectAttainmentData();
      markStepCompleted(activeStep, await isStepValid(activeStep));
    }
    handleBack();
  }, [
    isDisabled,
    isCreateMode,
    activeStep,
    collectAttainmentData,
    markStepCompleted,
    isStepValid,
    handleBack,
  ]);

  const handleCreateStepClick = useCallback(
    async (stepIndex) => {
      if (isDisabled || !canClickCreateStep(stepIndex)) return;

      if (activeStep === 4) collectAttainmentData();
      const currentIsValid = await isStepValid(activeStep);
      markStepCompleted(activeStep, currentIsValid);

      if (stepIndex > activeStep && !currentIsValid) {
        // Going forward needs the current step to be valid: show what is missing and stay.
        await validateCurrentStep();
        return;
      }
      handleStepClick(stepIndex);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      isDisabled,
      activeStep,
      completedSteps,
      collectAttainmentData,
      isStepValid,
      markStepCompleted,
      validateCurrentStep,
      handleStepClick,
    ],
  );

  const enhancedHandleStepClick = useCallback(
    (stepIndex) => {
      // Create mode has its own rules (completed steps only, current step validated first).
      if (isCreateMode) {
        handleCreateStepClick(stepIndex);
        return;
      }
      if (!(isViewMode || isEditMode) || isDisabled) return;

      if (activeStep === 4 && stepIndex !== 4) {
        collectAttainmentData();
      }

      handleStepClick(stepIndex);
    },
    [
      isViewMode,
      isEditMode,
      isCreateMode,
      handleCreateStepClick,
      isDisabled,
      activeStep,
      collectAttainmentData,
      handleStepClick,
    ],
  );

  useEffect(() => {
    if (!open) {
      resetState();
      return;
    }

    const shouldInitialize =
      !isInitializedRef.current ||
      JSON.stringify(initialData) !==
        JSON.stringify(lastInitialDataRef.current);

    if (shouldInitialize) {
      const formData = initializeFormData(initialData);

      if (mode === "create") {
        const currentFormData = getValues();
        const hasExistingData = Object.keys(currentFormData).some((key) => {
          const value = currentFormData[key];
          if (Array.isArray(value)) {
            return (
              value.length > 0 &&
              value.some(
                (item) =>
                  typeof item === "object" &&
                  Object.values(item).some(
                    (val) => val !== null && val !== undefined && val !== "",
                  ),
              )
            );
          }
          return value !== null && value !== undefined && value !== "";
        });

        if (!hasExistingData || !isInitializedRef.current) reset(formData);
      } else {
        reset(formData);
      }

      setIsFormInitialized(true);
      setCurrentMode(mode);
      isInitializedRef.current = true;
      lastInitialDataRef.current = initialData;
    }
  }, [open, initialData, mode, initialStep, reset, getValues]);

  useEffect(() => {
    if (!isFormInitialized || isDisabled) return;

    const subscription = watch((value, { name }) => {
      if (
        name &&
        (name.includes("employment_type_label") ||
          name.includes("employment_start_date"))
      ) {
        handleEmploymentTypeChange(value.employment_types || []);
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, handleEmploymentTypeChange, isFormInitialized, isDisabled]);

  useEffect(() => {
    if (activeStep !== 7) {
      clearErrors("files");
    }
  }, [activeStep, clearErrors]);

  const handleEditClick = () => {
    if (isDisabled || !canEditEmployee) return;
    setCurrentMode("edit");
    setSubmissionResult(null);
  };

  const handleCancelEdit = () => {
    if (isDisabled) return;
    setCurrentMode("view");
    setSubmissionResult(null);
    clearErrors();
    const formData = initializeFormData(initialData);
    reset(formData);
  };

  const stepComponents = {
    0: GeneralForm,
    1: AddressForm,
    2: PositionForm,
    3: EmploymentTypeForm,
    4: AttainmentForm,
    5: AccountForm,
    6: ContactForm,
    7: FileForm,
    8: ReviewStep,
  };
  const CurrentStepComponent = stepComponents[activeStep];
  const isLastStep = activeStep === STEPS.length - 1;
  const isFirstStep = activeStep === 0;
  const hasErrors = Object.keys(errors).length > 0;

  const renderStepIcon = (props) => {
    return isViewOrEditMode ? (
      <CustomStepIcon {...props} isViewOrEditMode={isViewOrEditMode} />
    ) : (
      <StepIcon {...props} />
    );
  };

  if (!isFormInitialized && open) {
    return (
      <Dialog open={open} maxWidth="lg" fullWidth>
        <Box sx={{ p: 3, textAlign: "center" }}>
          <CircularProgress size={40} />
          <Typography variant="body1" sx={{ mt: 2 }}>
            Loading form...
          </Typography>
        </Box>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      fullWidth
      disableEscapeKeyDown={isDisabled}
      className="employee-wizard-dialog"
      PaperProps={{ className: "employee-wizard-dialog__paper" }}>
      <Backdrop
        sx={{
          color: "#fff",
          zIndex: (theme) => theme.zIndex.drawer + 1,
          position: "absolute",
          backgroundColor: "rgba(255, 255, 255, 0.8)",
        }}
        open={isSubmitting || blockAllInteractions}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}>
          <CircularProgress size={40} />
          <Typography variant="body1" color="primary">
            {isCreateMode ? "Creating employee..." : "Updating employee..."}
          </Typography>
        </Box>
      </Backdrop>

      <DialogTitle
        className="employee-wizard-title"
        sx={{ position: "relative" }}>
        <Box className="employee-wizard-title__header">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h5">{getDialogTitle(currentMode)}</Typography>

            {isViewOrEditMode &&
              (isEditMode ? (
                <Tooltip title="CANCEL EDIT">
                  <span>
                    <IconButton
                      onClick={handleCancelEdit}
                      disabled={isDisabled}
                      size="small"
                      sx={{
                        ml: 1,
                        padding: "8px",
                        "&:hover": {
                          backgroundColor: "rgba(235, 0, 0, 0.08)",
                          transform: "scale(1.1)",
                          transition: "all 0.2s ease-in-out",
                        },
                      }}>
                      <EditOff
                        sx={{
                          fontSize: "1.25rem",
                          "& path": { fill: "rgba(235, 0, 0, 1)" },
                        }}
                      />
                    </IconButton>
                  </span>
                </Tooltip>
              ) : (
                <Tooltip
                  title={
                    isEmployeeInactive
                      ? "INACTIVE EMPLOYEE - EDITING NOT ALLOWED"
                      : canEdit
                        ? "EDIT EMPLOYEE"
                        : "EDITING NOT ALLOWED - ENABLE EDIT PERMISSION REQUIRED"
                  }>
                  <span>
                    <IconButton
                      onClick={handleEditClick}
                      disabled={isDisabled || !canEditEmployee}
                      size="small"
                      sx={{
                        ml: 1,
                        padding: "8px",
                        "&:hover": canEditEmployee
                          ? {
                              backgroundColor: "rgba(0, 136, 32, 0.08)",
                              transform: "scale(1.1)",
                              transition: "all 0.2s ease-in-out",
                            }
                          : {},
                        opacity: canEditEmployee ? 1 : 0.5,
                        cursor: canEditEmployee ? "pointer" : "not-allowed",
                      }}>
                      <EditIcon
                        sx={{
                          fontSize: "1.25rem",
                          "& path": {
                            fill: canEditEmployee
                              ? "rgba(0, 136, 32, 1)"
                              : "rgba(158, 158, 158, 1)",
                          },
                        }}
                      />
                    </IconButton>
                  </span>
                </Tooltip>
              ))}
          </Box>

          <Typography variant="body2">
            {isViewOrEditMode && initialData
              ? getEmployeeFullName(initialData) ||
                `Step ${activeStep + 1} of ${STEPS.length}: ${
                  STEPS[activeStep]
                }`
              : `Step ${activeStep + 1} of ${STEPS.length}: ${
                  STEPS[activeStep]
                }`}
          </Typography>
        </Box>

        <IconButton
          onClick={handleClose}
          disabled={isDisabled}
          sx={{ position: "absolute", right: 8, top: 8, zIndex: 1000 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {isSubmitting && <LinearProgress className="employee-wizard-progress" />}

      <DialogContent className="employee-wizard-content">
        <Box className="employee-wizard-content__inner">
          {submissionResult && (
            <Fade in={true} timeout={300}>
              <Box
                sx={{
                  mb: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  px: 2,
                  py: 1,
                  backgroundColor:
                    submissionResult.type === "error" ? "#ffebee" : "#e8f5e8",
                  borderRadius: 1,
                  border:
                    submissionResult.type === "error"
                      ? "1px solid #ffcdd2"
                      : "1px solid #c8e6c9",
                }}>
                {submissionResult.type === "error" ? (
                  <Error sx={{ color: "#d32f2f", fontSize: "1.25rem" }} />
                ) : (
                  <CheckCircle sx={{ color: "#2e7d32", fontSize: "1.25rem" }} />
                )}
                <Typography
                  variant="body2"
                  sx={{
                    color:
                      submissionResult.type === "error" ? "#d32f2f" : "#2e7d32",
                    fontWeight: 500,
                    flex: 1,
                  }}>
                  {submissionResult.message}
                </Typography>
              </Box>
            </Fade>
          )}

          <Stepper
            activeStep={activeStep}
            alternativeLabel
            className="employee-wizard-stepper">
            {STEPS.map((label, index) => (
              <Step
                key={label}
                completed={
                  isCreateMode
                    ? completedSteps.includes(index) && index !== activeStep
                    : undefined
                }>
                <StepLabel
                  className={index === activeStep ? "active" : ""}
                  sx={{
                    cursor:
                      (isViewMode ||
                        isEditMode ||
                        (isCreateMode && canClickCreateStep(index))) &&
                      !isDisabled
                        ? "pointer"
                        : "default",
                    "&:hover":
                      (isViewMode ||
                        isEditMode ||
                        (isCreateMode && canClickCreateStep(index))) &&
                      !isDisabled
                        ? { opacity: 0.7 }
                        : {},
                    opacity: isDisabled ? 0.6 : 1,
                  }}
                  onClick={() => enhancedHandleStepClick(index)}
                  StepIconComponent={renderStepIcon}>
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>

          <FormProvider {...methods}>
            <Box
              className="employee-wizard-content__form-container"
              sx={{
                opacity: isDisabled ? 0.6 : 1,
                pointerEvents: isDisabled ? "none" : "auto",
              }}>
              {CurrentStepComponent ? (
                <CurrentStepComponent
                  selectedGeneral={activeStep === 0 ? initialData : undefined}
                  selectedAddress={activeStep === 1 ? initialData : undefined}
                  selectedPosition={activeStep === 2 ? initialData : undefined}
                  selectedEmploymentType={
                    activeStep === 3 ? initialData : undefined
                  }
                  selectedAttainment={
                    activeStep === 4 ? initialData : undefined
                  }
                  selectedAccount={activeStep === 5 ? initialData : undefined}
                  selectedContact={activeStep === 6 ? initialData : undefined}
                  selectedFiles={activeStep === 7 ? initialData : undefined}
                  initialData={initialData}
                  employeeData={initialData}
                  isLoading={isDisabled}
                  mode={currentMode}
                  isViewMode={isViewMode}
                  isEditMode={isEditMode}
                  isCreateMode={isCreateMode}
                  readOnly={isViewMode || isDisabled}
                  disabled={isViewMode || isDisabled}
                  showErrors={true}
                />
              ) : (
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <Typography variant="h6" color="error">
                    Component not found for step {activeStep}
                  </Typography>
                </Box>
              )}
            </Box>
          </FormProvider>
        </Box>
      </DialogContent>

      <EmployeeWizardActions
        isEditMode={isEditMode}
        isViewMode={isViewMode}
        isCreateMode={isCreateMode}
        isSubmitting={isDisabled}
        isFirstStep={isFirstStep}
        isLastStep={isLastStep}
        hasErrors={hasErrors}
        handleUpdateAtStep={handleUpdateAtStep}
        handleBack={enhancedHandleBack}
        handleNext={enhancedHandleNext}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        onError={onError}
      />
    </Dialog>
  );
};

export default EmployeeWizardForm;
