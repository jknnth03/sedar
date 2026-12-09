import { useEffect, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Autocomplete, Box, CircularProgress, TextField } from "@mui/material";
import dayjs from "dayjs";
import {
  ChangesTable,
  Fact,
  FactGrid,
  Section,
  getFactColumns,
} from "../../../../reusable-components/detail/DetailParts";
import { ToPositionFields } from "./MDAFormModalToPosition";
import {
  labelWithRequired,
  textFieldStyles,
} from "../../201datachange/DataChangeModalStyles";

// F119: the same read layout as the MDA monitoring window (F75): employee
// facts, government IDs, and one From → To table. On create / edit the
// editable To fields sit above the table and the table shows them live.

const shortDate = (value) =>
  value && dayjs(value).isValid() ? dayjs(value).format("MMM D, YYYY") : "";

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === "") return "";
  const number = parseFloat(amount);
  if (Number.isNaN(number)) return "";
  return `₱${number.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getMovementLabel = (option) =>
  option?.employee_name
    ? `${option.employee_name} - ${option.action_type || "N/A"}`
    : "";

const MDAFormModalFields = ({
  isCreate,
  isReadOnly,
  submissionId,
  employeeMovements = [],
  isPrefillLoading,
  setSelectedMovementId,
  currentMode,
  positions = [],
  jobLevels = [],
}) => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const formValues = watch();
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [movementSearchInput, setMovementSearchInput] = useState("");

  const movementOptions = Array.isArray(employeeMovements)
    ? employeeMovements
    : [];

  useEffect(() => {
    if (!isCreate || movementOptions.length === 0) return;
    const movementId = watch("employee_movement_id");
    if (!movementId) return;
    const movement = movementOptions.find((m) => m.id === movementId);
    if (movement) {
      setSelectedMovement(movement);
      setMovementSearchInput(getMovementLabel(movement));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCreate, employeeMovements, watch]);

  const handleMovementChange = (event, newValue) => {
    setSelectedMovement(newValue || null);
    setValue("employee_movement_id", newValue?.id || null);
    setSelectedMovementId(newValue?.id || null);
  };

  const showDetails = Boolean(
    (isCreate && formValues.employee_movement_id) || (!isCreate && submissionId)
  );
  const showMovementPicker = isCreate && !submissionId;

  // Job rate = the job level's rate (job levels list); salary rate = the
  // employee's own rate (from: current, to: the input).
  const levelRate = (jobLevelId) =>
    (Array.isArray(jobLevels) ? jobLevels : []).find(
      (level) => level.id === jobLevelId
    )?.job_rate;

  return (
    <>
      {showMovementPicker && (
        <Box sx={{ maxWidth: { md: "50%" }, mb: showDetails ? 2.5 : 0 }}>
          <Controller
            name="employee_movement_id"
            control={control}
            rules={{ required: "Employee movement is required" }}
            render={({ field }) => (
              <Autocomplete
                {...field}
                options={movementOptions}
                getOptionLabel={getMovementLabel}
                value={selectedMovement}
                onChange={handleMovementChange}
                inputValue={movementSearchInput}
                onInputChange={(event, newInputValue) =>
                  setMovementSearchInput(newInputValue)
                }
                loading={isPrefillLoading}
                isOptionEqualToValue={(option, value) =>
                  option?.id === value?.id
                }
                disabled={isReadOnly}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={
                      <span>
                        Employee Movement{" "}
                        <span style={labelWithRequired}>*</span>
                      </span>
                    }
                    sx={textFieldStyles.outlinedInput}
                    error={!!errors.employee_movement_id}
                    helperText={errors.employee_movement_id?.message}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {isPrefillLoading ? (
                            <CircularProgress size={20} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            )}
          />
        </Box>
      )}

      {showDetails && (
        <>
          <FactGrid
            columns={getFactColumns(4)}
            facts={[
              {
                label: "EMPLOYEE",
                value: formValues.employee_name,
                caption: formValues.employee_number,
              },
              { label: "MOVEMENT TYPE", value: formValues.action_type },
              {
                label: "EFFECTIVE DATE",
                value: shortDate(formValues.effective_date),
              },
              { label: "BIRTH DATE", value: shortDate(formValues.birth_date) },
              { label: "GENDER", value: formValues.gender },
              { label: "CIVIL STATUS", value: formValues.civil_status },
              { label: "NATIONALITY", value: formValues.nationality },
              { label: "BIRTH PLACE", value: formValues.birth_place },
              { label: "SSS NUMBER", value: formValues.sss_number },
              {
                label: "PHILHEALTH NUMBER",
                value: formValues.philhealth_number,
              },
              { label: "PAG-IBIG NUMBER", value: formValues.pag_ibig_number },
              { label: "TIN NUMBER", value: formValues.tin_number },
            ]}>
            <Fact
              label="ADDRESS"
              value={formValues.address}
              sx={{ gridColumn: "1 / -1" }}
            />
          </FactGrid>

          <Section title="Changes">
            <ToPositionFields
              control={control}
              errors={errors}
              isReadOnly={isReadOnly}
              formValues={formValues}
              currentMode={currentMode}
              positions={positions}
              jobLevels={jobLevels}
            />
            <ChangesTable
              rows={[
                {
                  label: "Position",
                  from: formValues.from_position_title,
                  to: formValues.to_position_title,
                },
                {
                  label: "Department",
                  from: formValues.from_department,
                  to: formValues.to_department,
                },
                {
                  label: "Sub unit",
                  from: formValues.from_sub_unit,
                  to: formValues.to_sub_unit,
                },
                {
                  label: "Job level",
                  from: formValues.from_job_level,
                  to: formValues.to_job_level,
                },
                (formValues.from_schedule || formValues.to_schedule) && {
                  label: "Schedule",
                  from: formValues.from_schedule,
                  to: formValues.to_schedule,
                },
                {
                  label: "Job rate",
                  from: formatCurrency(levelRate(formValues.from_job_level_id)),
                  to: formatCurrency(levelRate(formValues.to_job_level_id)),
                },
                {
                  label: "Salary rate",
                  from: formatCurrency(formValues.from_salary_rate),
                  to: formatCurrency(formValues.to_salary_rate),
                },
                {
                  label: "Allowance",
                  from: formatCurrency(formValues.from_allowance),
                  to: formatCurrency(formValues.to_allowance),
                },
              ]}
            />
          </Section>
        </>
      )}
    </>
  );
};

export default MDAFormModalFields;
