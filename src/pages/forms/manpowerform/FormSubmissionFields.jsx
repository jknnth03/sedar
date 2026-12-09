import { useEffect, useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  Autocomplete,
  Box,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { useGetManpowerOptionsQuery } from "../../../features/api/masterlist/positionsApi";
import { useGetAllRequisitionsQuery } from "../../../features/api/extras/requisitionsApi";
import { useGetPersonMovementTypesQuery } from "../../../features/api/extras/movementtypesApi";
import {
  useGetMrfMovementSourcesQuery,
  useGetMrfReplacementOptionsQuery,
} from "../../../features/api/forms/mrfApi";
import FileViewerDialog from "./FileViewerDialog";
import AttachmentField from "./AttachmentField";
import MrfReadinessAlert from "./MrfReadinessAlert";
import { formStyles } from "./FormSubmissionFieldStyles";
import { Fact } from "../../../reusable-components/detail/DetailParts";
import {
  getMrfIssues,
  getPickedRow,
  isAdditionalManpower,
  isReplacementDueToEmployeeMovement,
} from "./formSubmissionUtils";

const EMPLOYMENT_TYPES = ["PROBATIONARY", "PROJECT BASED", "AGENCY HIRED"];

const MOVE_STATUS_INFO = {
  IN_PROGRESS: {
    status: "DA in progress",
    hrCanReceive: "Only after the move is final (MDA approved)",
  },
  FINAL: {
    status: "Final (MDA approved)",
    hrCanReceive: "Now, the move is final",
  },
};

const fullRowSx = { gridColumn: "1 / -1" };
const asteriskSx = { "& .MuiFormLabel-asterisk": { color: "red" } };
// Same input look as the data change and MDA forms (F121): full size, 8px corners.
const roundedSx = { "& .MuiOutlinedInput-root": { borderRadius: "8px" } };

const toList = (data) => {
  const result = data?.result ?? data;
  if (Array.isArray(result)) return result;
  return Array.isArray(result?.data) ? result.data : [];
};

const formatPeso = (value) =>
  value === null || value === undefined || value === ""
    ? ""
    : `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

// Movement picker: "NAME · MRF-0040" (the panel below shows the rest).
const getMoveLabel = (source) =>
  [source.employee?.full_name, source.source_mrf?.reference_number]
    .filter(Boolean)
    .join(" · ");

const getEmployeeLabel = (employee) =>
  [employee.full_name, employee.position_to_fill?.title]
    .filter(Boolean)
    .join(" · ");

// What the locked fields show: from the picked row on create, from the saved MRF on view and edit.
const getDetails = (form, entry) => {
  if (entry) {
    const { request, replacement } = entry;
    return {
      employee: replacement?.employee?.full_name,
      position: request.position?.title_with_unit,
      department: request.position?.department,
      charging: request.position?.charging,
      newPosition: replacement?.to_position?.title_with_unit,
      jobLevel: request.job_level?.label,
      salary: request.expected_salary,
    };
  }

  const row = isReplacementDueToEmployeeMovement(form.requisition_type_id)
    ? form.movement_source
    : getPickedRow(form);
  const position = row?.position_to_fill ?? row?.position;
  return {
    position: position?.title,
    department: position?.department,
    charging: position?.charging,
    newPosition: row?.new_position?.title,
    jobLevel: row?.job_level?.label,
    salary: row?.expected_salary,
  };
};

// Values the form fills in by itself are read facts, not grey inputs (STYLE.md 3b).
// Inset 14px so the text lines up with the text inside the inputs.
const LockedField = ({ label, value, sx }) => (
  <Fact label={label.toUpperCase()} value={value} sx={{ px: "14px", ...sx }} />
);

const TWO_COLUMNS = "repeat(2, minmax(0, 1fr))";

const FormSubmissionFields = ({ mode, selectedEntry }) => {
  const { clearErrors, control, reset, setValue, watch } = useFormContext();
  const [viewedIndex, setViewedIndex] = useState(null);

  const isCreate = mode === "create";
  const isEdit = mode === "edit";
  const canEdit = isCreate || isEdit;

  const entryRoot = selectedEntry?.result || selectedEntry;
  const entry = !isCreate && entryRoot?.request ? entryRoot : null;

  const form = watch();
  const type = form.requisition_type_id;
  const isAdditional = isAdditionalManpower(type);
  const isMovement = isReplacementDueToEmployeeMovement(type);
  // Before a type is picked, the form shows this layout with everything locked.
  const isSeparation = !isAdditional && !isMovement;
  const isLocked = !canEdit || !type;
  const details = getDetails(form, entry);

  const requisitions = useGetAllRequisitionsQuery(undefined, {
    skip: !isCreate,
  });
  const employees = useGetMrfReplacementOptionsQuery(type?.id, {
    skip: !isCreate || !type || !isSeparation,
    refetchOnMountOrArgChange: true,
  });
  const moves = useGetMrfMovementSourcesQuery(undefined, {
    skip: !isCreate || !isMovement,
    refetchOnMountOrArgChange: true,
  });
  // On edit it only tells whether the MRF's position is still ready.
  // On edit the MRF itself isn't counted against its position's headcount.
  const positions = useGetManpowerOptionsQuery(isEdit ? entry?.id : undefined, {
    skip: !(isCreate && isAdditional) && !(isEdit && !isMovement),
    refetchOnMountOrArgChange: true,
  });
  const movementTypes = useGetPersonMovementTypesQuery(undefined, {
    skip: !canEdit || !isMovement,
  });

  // Cancelling an edit comes back here too, so the saved values return.
  useEffect(() => {
    if (!entry) return;
    const { request, replacement } = entry;
    reset({
      requisition_type_id: request.requisition_type,
      position_id: request.position,
      employee_to_be_replaced_id: null,
      movement_source: null,
      movement_type_id: replacement?.movement_type?.id ?? "",
      old_reason_for_change: replacement?.movement_type
        ? ""
        : (replacement?.reason_for_change ?? ""),
      employment_type: request.employment_type ?? "",
      justification: request.justification ?? "",
      remarks: request.remarks ?? "",
      attachments: (request.attachments ?? []).map((attachment) => ({
        file_attachment: null,
        existing_file_id: attachment.id,
        existing_file_name: attachment.filename,
      })),
    });
  }, [entry, mode, reset]);

  const handleTypeChange = (onChange) => (event, value) => {
    onChange(value);
    setValue("position_id", null);
    setValue("employee_to_be_replaced_id", null);
    setValue("movement_source", null);
    setValue("movement_type_id", "");
    clearErrors();
  };

  const pickedRow = isCreate
    ? getPickedRow(form)
    : isEdit
      ? toList(positions.currentData).find(
          (position) => position.id === entry?.request.position?.id,
        )
      : null;

  const moveStatus = isCreate
    ? MOVE_STATUS_INFO[form.movement_source?.move_status]
    : null;

  const savedMovementType = entry?.replacement?.movement_type;
  const movementTypeOptions = toList(movementTypes.currentData);
  const reasonOptions =
    savedMovementType &&
    !movementTypeOptions.some(({ id }) => id === savedMovementType.id)
      ? [savedMovementType, ...movementTypeOptions]
      : movementTypeOptions;
  const employmentTypes =
    !form.employment_type || EMPLOYMENT_TYPES.includes(form.employment_type)
      ? EMPLOYMENT_TYPES
      : [form.employment_type, ...EMPLOYMENT_TYPES];

  const renderPicker = ({
    name,
    label,
    query,
    getLabel,
    getKey = (option) => option.id,
    disabled = false,
    getOnChange = (onChange) => (event, value) => onChange(value),
  }) => (
    <Controller
      key={name}
      name={name}
      control={control}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Autocomplete
          disabled={disabled}
          options={toList(query.currentData)}
          loading={query.isFetching}
          value={value || null}
          onChange={getOnChange(onChange)}
          getOptionLabel={getLabel}
          getOptionKey={getKey}
          isOptionEqualToValue={(option, picked) =>
            getKey(option) === getKey(picked)
          }
          renderOption={({ key, ...props }, option) => (
            <Box
              component="li"
              key={key}
              {...props}
              sx={{
                color:
                  option.mrf_ready === false ||
                  getMrfIssues(option, true).length > 0
                    ? "#9ca3af"
                    : undefined,
              }}>
              {getLabel(option)}
            </Box>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              required
              label={label}
              error={Boolean(error)}
              helperText={error?.message}
              sx={{
                ...(disabled && formStyles.textField(true)),
                ...roundedSx,
                ...asteriskSx,
              }}
            />
          )}
        />
      )}
    />
  );

  const renderSelect = ({ name, label, options }) => (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          select
          fullWidth
          required={canEdit}
          label={label}
          value={field.value ?? ""}
          disabled={isLocked}
          error={Boolean(error)}
          helperText={error?.message}
          sx={{
            ...formStyles.textField(isLocked),
            ...roundedSx,
            ...(canEdit && asteriskSx),
          }}>
          {options.map(({ id, name: optionName }) => (
            <MenuItem key={id} value={id}>
              {optionName}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );

  const renderText = ({ name, label, required = false, locked = false }) => (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          multiline
          minRows={2}
          label={label}
          required={required && canEdit}
          value={field.value ?? ""}
          disabled={isLocked || locked}
          error={Boolean(error)}
          helperText={error?.message}
          sx={{
            ...formStyles.textField(isLocked || locked),
            ...roundedSx,
            ...fullRowSx,
            ...(canEdit && asteriskSx),
          }}
        />
      )}
    />
  );

  // Filled in by the form itself (STYLE.md 3b, Q16). Two facts line up under
  // the two inputs above instead of squeezing into quarter-width columns.
  const autoFacts = [
    !isAdditional && { label: "POSITION", value: details.position },
    isMovement && { label: "NEW POSITION", value: details.newPosition },
    isSeparation && { label: "DEPARTMENT", value: details.department },
    { label: "JOB LEVEL", value: details.jobLevel },
    { label: "EXPECTED SALARY", value: formatPeso(details.salary) },
    isSeparation && { label: "CHARGING", value: details.charging },
  ].filter(Boolean);

  return (
    <>
      <Box sx={formStyles.container}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}>
          {isCreate ? (
            <>
              {renderPicker({
                name: "requisition_type_id",
                label: "Requisition Type",
                query: requisitions,
                getLabel: (option) => option.name,
                getOnChange: handleTypeChange,
              })}
              {isAdditional &&
                renderPicker({
                  name: "position_id",
                  label: "Position",
                  query: positions,
                  getLabel: (option) => option.title_with_unit,
                })}
              {isSeparation &&
                renderPicker({
                  name: "employee_to_be_replaced_id",
                  label: "Employee to be Replaced",
                  query: employees,
                  getLabel: getEmployeeLabel,
                  disabled: !type,
                })}
              {isMovement &&
                renderPicker({
                  name: "movement_source",
                  label: "Select Employee",
                  query: moves,
                  getLabel: getMoveLabel,
                  getKey: (option) => option.source_mrf_submission_id,
                })}
            </>
          ) : (
            <>
              <LockedField label="Requisition Type" value={type?.name} />
              {isAdditional ? (
                <LockedField label="Position" value={details.position} />
              ) : (
                <LockedField
                  label={isMovement ? "Employee" : "Employee to be Replaced"}
                  value={details.employee}
                />
              )}
            </>
          )}

          {(isCreate || type) && (
            <>
              {!isMovement && (
                <MrfReadinessAlert
                  row={pickedRow}
                  isAdditional={isAdditional}
                  footer={`Ask HR - OD to fix these before ${isEdit ? "resubmitting" : "creating"}.`}
                />
              )}

              {/* Grey = filled in by the form. Same 2 columns as the inputs:
                  14px inset like the input text, and a 44px gap so the right
                  column starts where the right input's text starts. */}
              <Box
                sx={{
                  ...fullRowSx,
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: TWO_COLUMNS,
                  },
                  columnGap: "44px",
                  rowGap: 2,
                  px: "14px",
                  py: 1.5,
                  backgroundColor: "#f8f9fb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}>
                {autoFacts.map((fact) => (
                  <Fact key={fact.label} {...fact} />
                ))}
              </Box>

              {renderSelect({
                name: "employment_type",
                label: "Employment Type",
                options: employmentTypes.map((name) => ({ id: name, name })),
              })}
              {isMovement &&
                (form.old_reason_for_change ? (
                  <LockedField
                    label="Reason for Change"
                    value={form.old_reason_for_change}
                  />
                ) : (
                  renderSelect({
                    name: "movement_type_id",
                    label: "Reason for Change",
                    options: reasonOptions,
                  })
                ))}

              {/* Replacement MRFs no longer ask for one, but old ones keep theirs. */}
              {(isAdditional || (entry && form.justification)) &&
                renderText({
                  name: "justification",
                  label: "Justification",
                  required: isAdditional,
                  locked: !isAdditional,
                })}
              {renderText({ name: "remarks", label: "Remarks" })}

              {moveStatus && (
                <Box
                  sx={{
                    ...fullRowSx,
                    display: "grid",
                    gridTemplateColumns: "max-content 1fr",
                    columnGap: 3,
                    rowGap: 0.5,
                    p: 2,
                    border: "1px dashed",
                    borderColor: "divider",
                    borderRadius: 1,
                  }}>
                  <Typography variant="body2" color="text.secondary">
                    Move status
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {moveStatus.status}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    When HR can receive
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {moveStatus.hrCanReceive}
                  </Typography>
                </Box>
              )}
            </>
          )}
        </Box>

        {(isCreate || type) && (
          <AttachmentField
            requisitionName={type?.name}
            disabled={!type}
            readOnly={!canEdit}
            onView={setViewedIndex}
          />
        )}
      </Box>

      <FileViewerDialog
        open={viewedIndex !== null}
        onClose={() => setViewedIndex(null)}
        selectedEntry={selectedEntry}
        attachmentIndex={viewedIndex}
      />
    </>
  );
};

export default FormSubmissionFields;
