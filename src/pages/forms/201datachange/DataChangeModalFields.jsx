import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  TextField,
  Typography,
  FormControl,
  Autocomplete,
  CircularProgress,
  Skeleton,
  Alert,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useFormContext, Controller } from "react-hook-form";
import dayjs from "dayjs";
import { useGetAllApprovalFormsQuery } from "../../../features/api/approvalsetting/formSubmissionApi";
import { useGetAllPositionsQuery } from "../../../features/api/employee/mainApi";
import { useLazyGetAllDataChangeEmployeeQuery } from "../../../features/api/forms/datachangeApi";
import { useGetAllMovementTypesQuery } from "../../../features/api/extras/movementTypesApi";
import { useGetAllMrfSubmissionsQuery } from "../../../features/api/forms/mrfApi";
import DataChangeAttachmentFields from "./DataChangeAttachmentFields";
import DataChangeReadView from "./DataChangeReadView";
import ReevaluationFields from "./ReevaluationFields";
import {
  textFieldStyles,
  labelWithRequired,
  containerStyles,
} from "./DataChangeModalStyles";
import { useGetAllShowSchedulesQuery } from "../../../features/api/extras/schedulesApi";
import { ChangesTable, FactGrid } from "../../../reusable-components/detail/DetailParts";

const JUSTIFICATION_MAX_LENGTH = 5000;

const EXCLUDED_MOVEMENT_TYPES = [
  "position alignment",
  "merit increase",
  "re-evaluation of existing job",
  "upgrading",
];

const movementTypeRequiresMrf = (type) => {
  if (!type) return false;

  if (type.requires_mrf !== undefined && type.requires_mrf !== null) {
    return [1, true, "1", "true"].includes(type.requires_mrf);
  }

  const name = type.name || type.type_name;
  if (!name) return false;

  return !EXCLUDED_MOVEMENT_TYPES.includes(name.toLowerCase());
};

// Concern 17: filed for many employees of a position at once (create only).
export const isReevaluationType = (type) =>
  (type?.name || type?.type_name || "").toLowerCase() ===
  "re-evaluation of existing job";

const movementTypeKeepsPosition = (type) => {
  const name = type?.name || type?.type_name;
  if (!name) return false;
  return name.toLowerCase() === "merit increase";
};

const getPositionTitle = (position) => {
  if (!position) return "";
  if (typeof position === "string") return position;
  return (
    position.title_with_unit ||
    (typeof position.title === "string"
      ? position.title
      : position.title?.name) ||
    position.name ||
    position.position_name ||
    ""
  );
};

// The employee and Position to an MRF fills (also the Pending tab's preset).
export const getMrfFormValues = (item) => ({
  employee_id: item
    ? {
        id: item.employee_id,
        employee_name: item.employee_name,
        full_name: item.employee_name,
        position_id: item.from_position?.id,
        position_title: getPositionTitle(item.from_position) || "N/A",
        from_mrf: true,
      }
    : null,
  to_position_id: item?.to_position
    ? { ...item.to_position, name: getPositionTitle(item.to_position) }
    : null,
});

const getLockedEmployeeValue = (employee) => {
  if (!employee) return "";
  const name = employee.employee_name || employee.full_name || "";
  const title =
    employee.position_title && employee.position_title !== "N/A"
      ? employee.position_title
      : "";
  return title ? `${name} · ${title}` : name;
};

// Missing values come through as "N/A"; facts show a muted dash instead.
const clean = (value) => (value && value !== "N/A" ? value : "");

const DataChangeModalFields = ({
  isLoading = false,
  mode = "create",
  onFormDataCreate,
  selectedEntry = null,
  presetMrf = null,
  batchError = null,
}) => {
  const {
    control,
    formState: { errors },
    setValue,
    watch,
    getValues,
  } = useFormContext();

  const watchedEmployee = watch("employee_id");
  const watchedMovementType = watch("movement_type_id");
  const watchedJustification = watch("justification");

  const shouldLoadDropdowns = mode === "create" || mode === "edit";

  const [dropdownsLoaded, setDropdownsLoaded] = useState({
    forms: false,
    employees: false,
    movementTypes: false,
    positions: false,
    mrfSubmissions: false,
    schedules: false,
  });
  const [showSkeleton, setShowSkeleton] = useState(false);

  const { data: formsData } = useGetAllApprovalFormsQuery(
    { page: 1, per_page: 1000, status: "active" },
    { skip: !shouldLoadDropdowns || mode !== "create" },
  );

  const [
    triggerGetEmployees,
    { data: employeesData, isLoading: employeesLoading },
  ] = useLazyGetAllDataChangeEmployeeQuery();

  const { data: movementTypesData, isLoading: movementTypesLoading } =
    useGetAllMovementTypesQuery(
      { page: 1, per_page: 1000, status: "active" },
      { skip: !shouldLoadDropdowns || !dropdownsLoaded.movementTypes },
    );

  const { data: positionsData, isLoading: positionsLoading } =
    useGetAllPositionsQuery(
      { page: 1, per_page: 1000, status: "active" },
      { skip: !shouldLoadDropdowns || !dropdownsLoaded.positions },
    );

  const { data: mrfSubmissionsData, isLoading: mrfSubmissionsLoading } =
    useGetAllMrfSubmissionsQuery(
      {
        pagination: "none",
        form_type: "data-change",
        status: "active",
        approval_status: "approved",
      },
      { skip: !shouldLoadDropdowns || !dropdownsLoaded.mrfSubmissions },
    );

  const { data: schedulesData, isLoading: schedulesLoading } =
    useGetAllShowSchedulesQuery(undefined, {
      skip: !shouldLoadDropdowns || !dropdownsLoaded.schedules,
    });

  const normalizeApiData = useCallback((data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.result && Array.isArray(data.result.data)) return data.result.data;
    if (data.result && Array.isArray(data.result)) return data.result;
    if (Array.isArray(data.data)) return data.data;
    return [];
  }, []);

  const employees = useMemo(() => {
    return normalizeApiData(employeesData);
  }, [employeesData, normalizeApiData]);

  const movementTypes = useMemo(
    () => normalizeApiData(movementTypesData),
    [movementTypesData, normalizeApiData],
  );

  const positions = useMemo(
    () => normalizeApiData(positionsData),
    [positionsData, normalizeApiData],
  );

  const mrfSubmissions = useMemo(
    () => normalizeApiData(mrfSubmissionsData),
    [mrfSubmissionsData, normalizeApiData],
  );

  const schedules = useMemo(
    () => normalizeApiData(schedulesData),
    [schedulesData, normalizeApiData],
  );

  const getScheduleLabel = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item;
    if (item?.label) return item.label;
    const name = item?.name || "";
    const restDay = item?.rest_day?.name || "";
    const workWeek = item?.work_week?.name || "";
    if (restDay && workWeek) return `${name} | ${restDay} | ${workWeek}`;
    if (restDay) return `${name} | ${restDay}`;
    return name;
  };

  const getMovementTypeLabel = (item) => {
    const name = item?.name || item?.type_name || "";
    if (!name) return "";
    return movementTypeRequiresMrf(item) ? `${name} · needs MRF` : name;
  };

  // From the Pending tab the MRF is already picked, so only movement types
  // that use an MRF are offered.
  const showMrfField = useMemo(
    () =>
      Boolean(presetMrf) ||
      // Nothing picked yet: start like the Pending dialog (Movement Type | MRF).
      !watchedMovementType ||
      movementTypeRequiresMrf(watchedMovementType),
    [presetMrf, watchedMovementType],
  );

  const movementTypeOptions = useMemo(
    () =>
      presetMrf ? movementTypes.filter(movementTypeRequiresMrf) : movementTypes,
    [presetMrf, movementTypes],
  );

  const keepsPosition = useMemo(
    () => movementTypeKeepsPosition(watchedMovementType),
    [watchedMovementType],
  );

  const attachmentInstructions = useMemo(() => {
    const movementTypeName =
      watchedMovementType?.name || watchedMovementType?.type_name;

    if (!movementTypeName) return null;

    const normalizedName = movementTypeName.toLowerCase();

    const instructionMap = {
      "lateral transfer": ["1. Updated job description / Job Profiling"],
      "merit increase": ["1. Updated performance evaluation"],
      "position alignment": [
        "1. Updated organizational structure",
        "2. Updated job description / Job Profiling",
      ],
      downgrading: [
        "1. Employee's intent letter requesting a voluntary downgrade in job level, position, and salary.",
        "2. Updated job description / Job Profiling",
      ],
      promotion: ["1. CAT 1, 2 and PDP (from OD unit)"],
      "re-evaluation of existing job": [
        "1. Prior to processing the data change, a job evaluation must be conducted to determine the appropriate job level.",
      ],
      upgrading: [
        "1. Prior to processing the data change, a job evaluation must be conducted to determine the appropriate job level.",
      ],
    };

    return instructionMap[normalizedName] || null;
  }, [watchedMovementType]);

  const shouldHideAttachmentField = useMemo(() => {
    const movementTypeName =
      watchedMovementType?.name || watchedMovementType?.type_name;

    if (!movementTypeName) return false;

    const normalizedName = movementTypeName.toLowerCase();

    return normalizedName === "transfer due to promotion";
  }, [watchedMovementType]);

  useEffect(() => {
    if (!showMrfField) {
      setValue("approved_mrf_id", null, { shouldValidate: false });
    }
  }, [showMrfField, setValue]);

  const handleDropdownFocus = useCallback(
    (dropdownName) => {
      if (!shouldLoadDropdowns) return;

      if (!dropdownsLoaded[dropdownName]) {
        setDropdownsLoaded((prev) => ({ ...prev, [dropdownName]: true }));

        if (dropdownName === "employees") {
          const params = {
            page: 1,
            per_page: 1000,
            status: "active",
          };

          triggerGetEmployees(params);
        }
      }
    },
    [dropdownsLoaded, triggerGetEmployees, shouldLoadDropdowns],
  );

  const applyCurrentPosition = (employee) => {
    if (!employee?.position_id) {
      setValue("to_position_id", null, { shouldValidate: false });
      return;
    }

    setValue(
      "to_position_id",
      {
        id: employee.position_id,
        name: employee.position_title || "",
      },
      { shouldValidate: true },
    );
  };

  const handleEmployeeChange = (item, onChange) => {
    onChange(item);

    if (keepsPosition) {
      applyCurrentPosition(item);
    }
  };

  const handleMovementTypeChange = (item, onChange) => {
    const previousType = getValues("movement_type_id");
    // No type yet = the MRF layout, so an MRF picked first is kept.
    const requiredBefore =
      !previousType || movementTypeRequiresMrf(previousType);
    const requiredAfter = movementTypeRequiresMrf(item);
    const keepsBefore = movementTypeKeepsPosition(previousType);
    const keepsAfter = movementTypeKeepsPosition(item);

    onChange(item);

    if (presetMrf) return;

    if (requiredBefore !== requiredAfter) {
      setValue("approved_mrf_id", null, { shouldValidate: false });
      setValue("employee_id", null, { shouldValidate: false });
      setValue("to_position_id", null, { shouldValidate: false });
    } else if (keepsAfter) {
      applyCurrentPosition(getValues("employee_id"));
    } else if (keepsBefore) {
      setValue("to_position_id", null, { shouldValidate: false });
    }

    if (!requiredAfter && dropdownsLoaded.employees) {
      triggerGetEmployees({ page: 1, per_page: 1000, status: "active" }, true);
    }
  };

  const handleMrfChange = (item, onChange) => {
    onChange(item);

    // B44: the MRF carries its movement type; it fills (and locks) the field.
    if (item?.movement_type) {
      setValue("movement_type_id", item.movement_type, {
        shouldValidate: true,
      });
    }

    const values = getMrfFormValues(item);
    setValue("employee_id", values.employee_id, { shouldValidate: !!item });
    setValue("to_position_id", values.to_position_id, {
      shouldValidate: !!item,
    });
  };

  useEffect(() => {
    if (mode === "create") {
      setValue("form_id", { id: 4 });
    }
  }, [setValue, mode]);

  useEffect(() => {
    if (mode === "edit" && selectedEntry?.result?.submittable) {
      setDropdownsLoaded({
        forms: true,
        employees: true,
        movementTypes: true,
        positions: true,
        mrfSubmissions: true,
        schedules: true,
      });

      const submittable = selectedEntry.result.submittable;

      if (!movementTypeRequiresMrf(submittable.movement_type)) {
        triggerGetEmployees({ page: 1, per_page: 1000, status: "active" });
      }

      if (submittable.employee_id) {
        // No job_rate here: the requestor never sees a salary.
        const singleEmployee = {
          id: submittable.employee_id,
          employee_name:
            submittable.employee?.full_name ||
            submittable.employee?.employee_name ||
            selectedEntry.result.submitted_by?.full_name ||
            "Unknown Employee",
          position_id: submittable.from_position?.id,
          position_title: submittable.from_position?.title?.name || "N/A",
          charging: submittable.from_position?.charging?.name || "N/A",
          department:
            submittable.from_position?.charging?.department_name || "N/A",
          sub_unit: submittable.from_position?.charging?.sub_unit_name || "N/A",
          location: submittable.from_position?.charging?.location_name || "N/A",
          schedule:
            submittable.from_schedule?.label ||
            submittable.from_schedule?.name ||
            "N/A",
        };

        setValue("employee_id", singleEmployee, { shouldValidate: false });
      }

      if (submittable.movement_type) {
        setValue("movement_type_id", submittable.movement_type, {
          shouldValidate: false,
        });
      }

      if (submittable.effective_date) {
        setValue("effective_date", dayjs(submittable.effective_date), {
          shouldValidate: false,
        });
      }

      if (submittable.to_position) {
        setValue("to_position_id", submittable.to_position, {
          shouldValidate: false,
        });
      }

      if (submittable.to_schedule?.id) {
        setValue("to_schedule_id", submittable.to_schedule.id, {
          shouldValidate: false,
        });
      }

      if (submittable.approved_mrf_id) {
        setValue(
          "approved_mrf_id",
          { id: submittable.approved_mrf_id },
          {
            shouldValidate: false,
          },
        );
      }

      if (submittable.justification !== undefined) {
        setValue("justification", submittable.justification ?? "", {
          shouldValidate: false,
        });
      }
    }
  }, [mode, selectedEntry, setValue, triggerGetEmployees]);

  const isBatch =
    mode === "create" && isReevaluationType(watchedMovementType);

  const savedBatch = Boolean(
    selectedEntry?.result?.submittable?.batch_reference,
  );

  const createFormData = useCallback(() => {
    const formData = new FormData();
    const values = getValues();

    if (isBatch) {
      formData.append("position_id", values.reeval_position?.id ?? "");
      (values.reeval_employee_ids || []).forEach((id) =>
        formData.append("employee_ids[]", id),
      );
      formData.append("to_job_level_id", values.reeval_job_level?.id ?? "");
      if (values.reeval_schedule?.id) {
        formData.append("to_schedule_id", values.reeval_schedule.id);
      }
      formData.append(
        "effective_date",
        values.effective_date
          ? dayjs(values.effective_date).format("YYYY-MM-DD")
          : "",
      );
      const remarks = String(values.reeval_remarks ?? "").trim();
      if (remarks) formData.append("justification", remarks);
      (values.attachments || []).forEach((attachment) => {
        if (attachment?.file_attachment instanceof File) {
          formData.append("attachments[]", attachment.file_attachment);
        }
      });
      return formData;
    }

    formData.append("form_id", 4);

    if (values.employee_id?.id) {
      formData.append("employee_id", values.employee_id.id);
    }

    if (values.movement_type_id?.id) {
      formData.append("movement_type_id", values.movement_type_id.id);
    }

    if (values.effective_date) {
      const formattedDate = dayjs(values.effective_date).format("YYYY-MM-DD");
      formData.append("effective_date", formattedDate);
    }

    if (values.to_position_id?.id) {
      formData.append("to_position_id", values.to_position_id.id);
    }

    if (values.to_schedule_id) {
      formData.append("to_schedule_id", values.to_schedule_id);
    }

    if (values.approved_mrf_id?.id && showMrfField) {
      formData.append("approved_mrf_id", values.approved_mrf_id.id);
    }

    // A re-evaluation record may have blank remarks: leave it out on edit
    // (the update rejects an empty justification).
    const justification = String(values.justification ?? "")
      .trim()
      .slice(0, JUSTIFICATION_MAX_LENGTH);
    if (justification || !savedBatch) {
      formData.append("justification", justification);
    }

    if (values.attachments && Array.isArray(values.attachments)) {
      values.attachments.forEach((attachment, index) => {
        if (attachment) {
          if (attachment.file_attachment instanceof File) {
            formData.append("attachments[]", attachment.file_attachment);
          } else if (attachment.existing_file_id) {
            formData.append(
              "existing_attachments[]",
              attachment.existing_file_id,
            );
          }
        }
      });
    }

    return formData;
  }, [getValues, showMrfField, isBatch, savedBatch]);

  useEffect(() => {
    if (onFormDataCreate) {
      onFormDataCreate(createFormData);
    }
  }, [createFormData, onFormDataCreate]);

  const isReadOnly = mode === "view";
  const isLoadingEmployeeData = mode === "edit" && showSkeleton;

  const displayEmployee =
    mode === "view" && selectedEntry?.result?.submittable
      ? watchedEmployee
      : watchedEmployee;

  const displayCharging =
    mode === "view" && selectedEntry?.result?.submittable
      ? selectedEntry.result.submittable.from_position?.charging?.name || "N/A"
      : displayEmployee?.charging || "N/A";

  const displayDepartment =
    mode === "view" && selectedEntry?.result?.submittable
      ? selectedEntry.result.submittable.from_position?.charging
          ?.department_name || "N/A"
      : displayEmployee?.department || "N/A";

  const displayLocation =
    mode === "view" && selectedEntry?.result?.submittable
      ? selectedEntry.result.submittable.from_position?.charging
          ?.location_name || "N/A"
      : displayEmployee?.location || "N/A";

  const displaySchedule =
    mode === "view" && selectedEntry?.result?.submittable
      ? selectedEntry.result.submittable.from_schedule?.label ||
        selectedEntry.result.submittable.from_schedule?.name ||
        "N/A"
      : displayEmployee?.schedule || "N/A";

  const displayPositionFrom =
    mode === "view" && selectedEntry?.result?.submittable
      ? selectedEntry.result.submittable.from_position?.title?.name || "N/A"
      : displayEmployee?.position_title || "N/A";

  const displaySubUnit =
    mode === "view" && selectedEntry?.result?.submittable
      ? selectedEntry.result.submittable.from_position?.charging
          ?.sub_unit_name || "N/A"
      : displayEmployee?.sub_unit || "N/A";

  const showEmployeeInfo =
    (watchedEmployee &&
      watchedEmployee.employee_name &&
      !watchedEmployee.from_mrf) ||
    isLoadingEmployeeData;

  // When the MRF fills Employee and Position to (create / edit), show them as
  // facts + a From → To table. The MRF row has the departments; an edit that
  // only knows the MRF id falls back to the form values.
  const watchedMrf = watch("approved_mrf_id");
  const watchedToPosition = watch("to_position_id");
  const watchedToScheduleId = watch("to_schedule_id");
  const savedSubmittable = selectedEntry?.result?.submittable;
  // Nothing picked yet = no To schedule (don't match undefined to undefined).
  const toScheduleItem = watchedToScheduleId
    ? schedules.find((item) => item.id === watchedToScheduleId) ||
      (savedSubmittable?.to_schedule?.id === watchedToScheduleId
        ? savedSubmittable.to_schedule
        : null)
    : null;
  // The MRF fills them, so the inputs are hidden in MRF mode (create / edit).
  const mrfMode = showMrfField && !isReadOnly;
  const mrfFillsMove = mrfMode && !!watchedMrf;
  const mrfMove = {
    employee:
      watchedMrf?.employee_name ||
      watchedEmployee?.employee_name ||
      watchedEmployee?.full_name ||
      "",
    fromPosition:
      watchedMrf?.from_position?.title ||
      clean(watchedEmployee?.position_title) ||
      "",
    toPosition:
      watchedMrf?.to_position?.title || getPositionTitle(watchedToPosition),
    fromDepartment: watchedMrf?.from_position?.department || "",
    toDepartment: watchedMrf?.to_position?.department || "",
    // B34: the employee's current schedule; an edit falls back to the saved one.
    fromSchedule: getScheduleLabel(
      watchedMrf?.from_schedule || savedSubmittable?.from_schedule || null,
    ),
    toSchedule: getScheduleLabel(toScheduleItem),
  };

  // Opened from the Pending tab and the MRF already has a movement type.
  // Same when an MRF with a movement type is picked in the dialog; clearing the
  // MRF unlocks it.
  const lockedByMrf =
    Boolean(presetMrf?.movement_type) ||
    (mrfMode && Boolean(watchedMrf?.movement_type));

  // Normal create / edit: the move as a From → To table, same as the MRF
  // version above (the top facts are only for view).
  const showMoveTable = !mrfMode && !isReadOnly && !!watchedEmployee;
  const toCharging =
    watchedToPosition && typeof watchedToPosition === "object"
      ? watchedToPosition.charging?.name || ""
      : "";

  const showJustificationField =
    !isReadOnly || String(watchedJustification ?? "").trim() !== "";

  // View mode: a read layout (facts, From -> To table, files), not the form's
  // greyed-out inputs (STYLE.md 3).
  if (isReadOnly) {
    return (
      <DataChangeReadView
        selectedEntry={selectedEntry}
        mrfTitle={watchedMrf?.submission_title || ""}
      />
    );
  }

  return (
    <Box>
      {/* Filled in from the employee, so read facts, not inputs (STYLE.md 3b). */}
      {showEmployeeInfo && isReadOnly ? (
        <Box sx={{ mb: 3, px: 2 }}>
          <FactGrid
            facts={[
              { label: "POSITION FROM", value: clean(displayPositionFrom) },
              { label: "DEPARTMENT", value: clean(displayDepartment) },
              { label: "SUB UNIT", value: clean(displaySubUnit) },
              { label: "CHARGING", value: clean(displayCharging) },
              { label: "LOCATION", value: clean(displayLocation) },
              { label: "SCHEDULE", value: clean(displaySchedule) },
            ]}
          />
        </Box>
      ) : null}

      <Box sx={containerStyles.main}>
        <Controller
          name="form_id"
          control={control}
          render={({ field }) => (
            <input type="hidden" {...field} value={field.value?.id || 4} />
          )}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr",
              md: "repeat(2, 1fr)",
            },
            "@media (min-width: 750px)": {
              gridTemplateColumns: "repeat(2, 1fr)",
            },
            gap: 2,
          }}>
          <Box>
            {isLoadingEmployeeData ? (
              <Skeleton variant="rounded" width="100%" height={56} />
            ) : (
              <Controller
                name="movement_type_id"
                control={control}
                rules={{ required: "Movement type is required" }}
                render={({ field: { onChange, value } }) => (
                  <FormControl fullWidth error={!!errors.movement_type_id}>
                    {isReadOnly || lockedByMrf ? (
                      <TextField
                        label="Movement Type"
                        value={value?.name || value?.type_name || ""}
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : (
                      <Autocomplete
                        value={value || null}
                        onChange={(event, item) =>
                          handleMovementTypeChange(item, onChange)
                        }
                        options={movementTypeOptions}
                        loading={movementTypesLoading}
                        getOptionLabel={getMovementTypeLabel}
                        isOptionEqualToValue={(option, value) =>
                          option?.id === value?.id
                        }
                        onOpen={() => handleDropdownFocus("movementTypes")}
                        disabled={isLoading}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={
                              <span>
                                Movement Type{" "}
                                <span style={labelWithRequired}>*</span>
                              </span>
                            }
                            error={!!errors.movement_type_id}
                            helperText={errors.movement_type_id?.message}
                            fullWidth
                            sx={textFieldStyles.outlinedInput}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {movementTypesLoading && (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  )}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                        noOptionsText={
                          movementTypesLoading
                            ? "Loading movement types..."
                            : "No movement types found"
                        }
                      />
                    )}
                  </FormControl>
                )}
              />
            )}
          </Box>

          {isBatch && (
            <ReevaluationFields
              disabled={isLoading}
              serverError={batchError}
            />
          )}

          {showMrfField && (
            <Box>
              {isLoadingEmployeeData ? (
                <Skeleton variant="rounded" width="100%" height={56} />
              ) : (
                <Controller
                  name="approved_mrf_id"
                  control={control}
                  rules={{ required: showMrfField ? "MRF is required" : false }}
                  render={({ field: { onChange, value } }) => (
                    <FormControl fullWidth error={!!errors.approved_mrf_id}>
                      {isReadOnly ? (
                        <TextField
                          label="MRF"
                          value={value?.submission_title || ""}
                          fullWidth
                          disabled
                          sx={textFieldStyles.outlinedInput}
                        />
                      ) : (
                        <Autocomplete
                          value={value || null}
                          onChange={(event, item) =>
                            handleMrfChange(item, onChange)
                          }
                          options={mrfSubmissions}
                          loading={mrfSubmissionsLoading}
                          getOptionLabel={(item) => {
                            return item?.submission_title || "";
                          }}
                          isOptionEqualToValue={(option, value) =>
                            option?.id === value?.id
                          }
                          onOpen={() => handleDropdownFocus("mrfSubmissions")}
                          disabled={isLoading}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label={
                                <span>
                                  MRF <span style={labelWithRequired}>*</span>
                                </span>
                              }
                              error={!!errors.approved_mrf_id}
                              helperText={errors.approved_mrf_id?.message}
                              fullWidth
                              sx={textFieldStyles.outlinedInput}
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {mrfSubmissionsLoading && (
                                      <CircularProgress
                                        color="inherit"
                                        size={20}
                                      />
                                    )}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                            />
                          )}
                          noOptionsText={
                            mrfSubmissionsLoading
                              ? "Loading MRF submissions..."
                              : "No MRF submissions found"
                          }
                          renderOption={(props, option) => (
                            <li {...props} key={option.id}>
                              {option?.submission_title || ""}
                            </li>
                          )}
                        />
                      )}
                    </FormControl>
                  )}
                />
              )}
            </Box>
          )}

          {/* Filled in by the MRF: read facts and a From → To table instead of
              greyed-out inputs (STYLE.md 3b). */}
          {mrfFillsMove && (
            <Box sx={{ gridColumn: "1 / -1", mt: 0.5, mb: 1 }}>
              <FactGrid
                facts={[{ label: "EMPLOYEE", value: mrfMove.employee }]}
              />
              <Box sx={{ mt: 2 }}>
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: mrfMove.fromPosition,
                      to: mrfMove.toPosition,
                    },
                    (mrfMove.fromDepartment || mrfMove.toDepartment) && {
                      label: "Department",
                      from: mrfMove.fromDepartment,
                      to: mrfMove.toDepartment,
                    },
                    // "—" and greyed until a Schedule To is picked.
                    (mrfMove.fromSchedule || mrfMove.toSchedule) && {
                      label: "Schedule",
                      from: mrfMove.fromSchedule,
                      to: mrfMove.toSchedule,
                      unchanged: !mrfMove.toSchedule,
                    },
                  ]}
                />
              </Box>
            </Box>
          )}

          {!mrfMode && !isBatch && (
          <Box>
            {isLoadingEmployeeData ? (
              <Skeleton variant="rounded" width="100%" height={56} />
            ) : (
              <Controller
                name="employee_id"
                control={control}
                rules={{ required: "Employee is required" }}
                render={({ field: { onChange, value } }) => (
                  <FormControl fullWidth error={!!errors.employee_id}>
                    {isReadOnly ? (
                      <TextField
                        label="Employee"
                        value={value?.employee_name || value?.full_name || ""}
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : showMrfField ? (
                      <TextField
                        label={
                          <span>
                            Employee <span style={labelWithRequired}>*</span>
                          </span>
                        }
                        value={getLockedEmployeeValue(value)}
                        error={!!errors.employee_id}
                        helperText={
                          errors.employee_id?.message ||
                          (value
                            ? "From the MRF (employee to be hired)"
                            : "Pick the MRF first")
                        }
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : (
                      <Autocomplete
                        value={value || null}
                        onChange={(event, item) =>
                          handleEmployeeChange(item, onChange)
                        }
                        options={employees}
                        loading={employeesLoading}
                        getOptionLabel={(item) => {
                          return item?.employee_name || "Unknown Employee";
                        }}
                        isOptionEqualToValue={(option, value) => {
                          return option?.id === value?.id;
                        }}
                        onOpen={() => handleDropdownFocus("employees")}
                        disabled={isLoading}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={
                              <span>
                                Employee{" "}
                                <span style={labelWithRequired}>*</span>
                              </span>
                            }
                            error={!!errors.employee_id}
                            helperText={errors.employee_id?.message}
                            fullWidth
                            sx={textFieldStyles.outlinedInput}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {employeesLoading && (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  )}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                        noOptionsText={
                          employeesLoading
                            ? "Loading employees..."
                            : "No employees found"
                        }
                        renderOption={(props, option) => (
                          <li {...props} key={option.id}>
                            {option?.employee_name || "Unknown Employee"}
                          </li>
                        )}
                      />
                    )}
                  </FormControl>
                )}
              />
            )}
          </Box>
          )}

          {!mrfMode && !isBatch && (
          <Box sx={{ gridColumn: "1 / -1" }}>
            {isLoadingEmployeeData ? (
              <Skeleton variant="rounded" width="100%" height={56} />
            ) : (
              <Controller
                name="to_position_id"
                control={control}
                rules={{ required: "Position is required" }}
                render={({ field: { onChange, value } }) => (
                  <FormControl fullWidth error={!!errors.to_position_id}>
                    {isReadOnly ? (
                      <TextField
                        label="Position to"
                        value={getPositionTitle(value)}
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : showMrfField ? (
                      <TextField
                        label={
                          <span>
                            Position to <span style={labelWithRequired}>*</span>
                          </span>
                        }
                        value={getPositionTitle(value)}
                        error={!!errors.to_position_id}
                        helperText={
                          errors.to_position_id?.message ||
                          (value
                            ? "From the MRF (its position)"
                            : "Pick the MRF first")
                        }
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : keepsPosition ? (
                      <TextField
                        label={
                          <span>
                            Position to <span style={labelWithRequired}>*</span>
                          </span>
                        }
                        value={
                          value ? `${getPositionTitle(value)} (current)` : ""
                        }
                        error={!!errors.to_position_id}
                        helperText={
                          errors.to_position_id?.message ||
                          (value
                            ? "From the employee's current position"
                            : "Pick the employee first")
                        }
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : (
                      <Autocomplete
                        value={value || null}
                        onChange={(event, item) => onChange(item)}
                        options={positions}
                        loading={positionsLoading}
                        getOptionLabel={(item) => {
                          if (typeof item === "string") return item;
                          return (
                            item?.title_with_unit ||
                            item?.title?.name ||
                            item?.name ||
                            item?.position_name ||
                            item?.title ||
                            ""
                          );
                        }}
                        isOptionEqualToValue={(option, value) =>
                          option?.id === value?.id
                        }
                        onOpen={() => handleDropdownFocus("positions")}
                        disabled={isLoading}
                        renderOption={(props, option) => (
                          <li {...props} key={option.id || option}>
                            <Box
                              sx={{ display: "flex", flexDirection: "column" }}>
                              <span style={{ fontSize: "0.875rem" }}>
                                {typeof option === "string"
                                  ? option
                                  : option?.title_with_unit ||
                                    option?.title?.name ||
                                    option?.name ||
                                    option?.position_name ||
                                    ""}
                              </span>
                              {option?.code && (
                                <span
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "var(--text-muted)",
                                  }}>
                                  {option.code}
                                  {option?.charging?.name
                                    ? ` • ${option.charging.name}`
                                    : ""}
                                  {option?.team ? ` • ${option.team}` : ""}
                                </span>
                              )}
                            </Box>
                          </li>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={
                              <span>
                                Position to{" "}
                                <span style={labelWithRequired}>*</span>
                              </span>
                            }
                            error={!!errors.to_position_id}
                            helperText={errors.to_position_id?.message}
                            fullWidth
                            sx={textFieldStyles.outlinedInput}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {positionsLoading && (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  )}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                        noOptionsText={
                          positionsLoading
                            ? "Loading positions..."
                            : "No positions found"
                        }
                      />
                    )}
                  </FormControl>
                )}
              />
            )}
          </Box>
          )}

          {showMoveTable && !isBatch && (
            <Box sx={{ gridColumn: "1 / -1", mt: 0.5, mb: 1 }}>
              <ChangesTable
                rows={[
                  {
                    label: "Position",
                    from: clean(displayPositionFrom),
                    to: getPositionTitle(watchedToPosition),
                    unchanged: !watchedToPosition,
                  },
                  {
                    label: "Department",
                    from: clean(displayCharging),
                    to: toCharging,
                    unchanged: !toCharging,
                  },
                  {
                    label: "Schedule",
                    from: clean(displaySchedule),
                    to: getScheduleLabel(toScheduleItem),
                    unchanged: !toScheduleItem,
                  },
                ]}
              />
            </Box>
          )}

          {!isBatch && (
          <Box>
            {isLoadingEmployeeData ? (
              <Skeleton variant="rounded" width="100%" height={56} />
            ) : (
              <Controller
                name="effective_date"
                control={control}
                rules={{ required: "Effective date is required" }}
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    label={
                      <span>
                        Effective Date <span style={labelWithRequired}>*</span>
                      </span>
                    }
                    value={value}
                    onChange={onChange}
                    disabled={isLoading || isReadOnly}
                    readOnly={isReadOnly}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.effective_date,
                        helperText: errors.effective_date?.message,
                        sx: textFieldStyles.outlinedInput,
                      },
                    }}
                  />
                )}
              />
            )}
          </Box>

          )}

          {!isBatch && (
          <Box>
            {isLoadingEmployeeData ? (
              <Skeleton variant="rounded" width="100%" height={56} />
            ) : (
              <Controller
                name="to_schedule_id"
                control={control}
                rules={{ required: "Schedule to is required" }}
                render={({ field: { onChange, value } }) => (
                  <FormControl fullWidth error={!!errors.to_schedule_id}>
                    {isReadOnly ? (
                      <TextField
                        label="Schedule To"
                        value={getScheduleLabel(
                          schedules.find((s) => s.id === value) ||
                            selectedEntry?.result?.submittable?.to_schedule ||
                            null,
                        )}
                        fullWidth
                        disabled
                        sx={textFieldStyles.outlinedInput}
                      />
                    ) : (
                      <Autocomplete
                        value={
                          schedules.find((s) => s.id === value) ||
                          (value &&
                          selectedEntry?.result?.submittable?.to_schedule
                            ?.id === value
                            ? selectedEntry.result.submittable.to_schedule
                            : null)
                        }
                        onChange={(event, item) => onChange(item?.id || null)}
                        options={schedules}
                        loading={schedulesLoading}
                        getOptionLabel={getScheduleLabel}
                        isOptionEqualToValue={(option, val) =>
                          option?.id === val?.id
                        }
                        onOpen={() => handleDropdownFocus("schedules")}
                        disabled={isLoading}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={
                              <span>
                                Schedule To{" "}
                                <span style={labelWithRequired}>*</span>
                              </span>
                            }
                            error={!!errors.to_schedule_id}
                            helperText={errors.to_schedule_id?.message}
                            fullWidth
                            sx={textFieldStyles.outlinedInput}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {schedulesLoading && (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  )}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                        noOptionsText={
                          schedulesLoading
                            ? "Loading schedules..."
                            : "No schedules found"
                        }
                        renderOption={(props, option) => (
                          <li {...props} key={option.id}>
                            {getScheduleLabel(option)}
                          </li>
                        )}
                      />
                    )}
                  </FormControl>
                )}
              />
            )}
          </Box>

          )}

          {showJustificationField && !isBatch && (
            <Box sx={{ gridColumn: "1 / -1" }}>
              {isLoadingEmployeeData ? (
                <Skeleton variant="rounded" width="100%" height={90} />
              ) : (
                <Controller
                  name="justification"
                  control={control}
                  defaultValue=""
                  rules={{
                    // B48: required on create / edit / resubmit. Not in view,
                    // so older read-only records don't block other forms.
                    validate: (value) =>
                      isReadOnly ||
                      savedBatch ||
                      String(value ?? "").trim() !== "" ||
                      "A justification is required for a data change.",
                    maxLength: {
                      value: JUSTIFICATION_MAX_LENGTH,
                      message: `Justification must not exceed ${JUSTIFICATION_MAX_LENGTH} characters.`,
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      value={field.value ?? ""}
                      label={
                        isReadOnly || savedBatch ? (
                          "Justification"
                        ) : (
                          <span>
                            Justification{" "}
                            <span style={labelWithRequired}>*</span>
                          </span>
                        )
                      }
                      fullWidth
                      multiline
                      minRows={3}
                      disabled={isLoading}
                      error={!!error}
                      helperText={error?.message || ""}
                      inputProps={{ maxLength: JUSTIFICATION_MAX_LENGTH }}
                      InputProps={{ readOnly: isReadOnly }}
                      sx={textFieldStyles.outlinedInput}
                    />
                  )}
                />
              )}
            </Box>
          )}

          {attachmentInstructions && (
            <Box sx={{ gridColumn: "1 / -1", mb: 1 }}>
              <Alert
                severity="info"
                sx={{
                  backgroundColor:
                    "color-mix(in srgb, var(--palette-primary) 8%, transparent)",
                  border:
                    "1px solid color-mix(in srgb, var(--palette-primary) 20%, transparent)",
                  "& .MuiAlert-icon": {
                    color: "var(--accent-on-bg)",
                  },
                  "& .MuiAlert-message": {
                    color: "var(--accent-on-bg)",
                  },
                }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, mb: 0.5 }}>
                  Required Attachments:
                </Typography>
                {attachmentInstructions.map((instruction, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    sx={{ fontSize: "0.8125rem" }}>
                    {instruction}
                  </Typography>
                ))}
              </Alert>
            </Box>
          )}

          {!shouldHideAttachmentField && (
            <Box sx={{ gridColumn: "1 / -1" }}>
              <DataChangeAttachmentFields
                isLoading={isLoading}
                mode={mode}
                selectedEntry={selectedEntry}
              />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default DataChangeModalFields;
