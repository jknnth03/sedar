import { useEffect, useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { TextField, Autocomplete, Box } from "@mui/material";
import {
  labelWithRequired,
  textFieldStyles,
} from "../../201datachange/DataChangeModalStyles";

// Money inputs: digits and one decimal point, up to 2 decimals. A number
// input let "-" / "e" through, which empties the value while the text stays.
export const toAmountInput = (text) => {
  const cleaned = String(text ?? "").replace(/[^\d.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join("").slice(0, 2)}`;
};

export const AMOUNT_INPUT_PROPS = { inputMode: "decimal" };

// Same input look as the data change form: default size, red *, rounded.
const requiredLabel = (text) => (
  <span>
    {text} <span style={labelWithRequired}>*</span>
  </span>
);

export const ToPositionFields = ({
  control,
  errors,
  isReadOnly,
  formValues,
  currentMode,
  positions = [],
  jobLevels = [],
  lockPosition = false,
  children,
}) => {
  const { setValue, watch } = useFormContext();

  const toPositionId = watch("to_position_id");
  const toJobLevelId = watch("to_job_level_id");

  const getPositionLabel = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item;

    if (item?.title) {
      if (typeof item.title === "object" && item.title?.name) {
        return String(item.title.name);
      }
      if (typeof item.title === "string") {
        return String(item.title);
      }
    }

    return "";
  };

  const getJobLevelLabel = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item;
    return item?.label || item?.name || "";
  };

  useEffect(() => {
    if (
      (currentMode === "create" || currentMode === "edit") &&
      toPositionId &&
      positions.length > 0
    ) {
      const selectedPosition = positions.find((p) => p.id === toPositionId);
      if (selectedPosition) {
        const positionTitle =
          typeof selectedPosition.title === "object"
            ? selectedPosition.title?.name || ""
            : selectedPosition.title || "";
        const deptName = selectedPosition.charging?.department_name || "";
        const subUnitName = selectedPosition.charging?.sub_unit_name || "";

        setValue("to_position_title", positionTitle, { shouldValidate: true });
        setValue("to_department", deptName, { shouldValidate: true });
        setValue("to_sub_unit", subUnitName, { shouldValidate: true });
      }
    }
  }, [toPositionId, positions, setValue, currentMode]);

  // Job Level To follows Position To (user, 2026-12-09). A locked position
  // (MDA (DA)) sets it once on create and locks it too.
  const jobLevelSynced = useRef(false);
  useEffect(() => {
    if (!lockPosition || currentMode !== "create" || jobLevelSynced.current) {
      return;
    }
    const position = positions.find((p) => p.id === toPositionId);
    if (!position) return;
    jobLevelSynced.current = true;
    if (position.job_level?.id) {
      setValue("to_job_level_id", position.job_level.id, {
        shouldValidate: true,
      });
    }
  }, [lockPosition, currentMode, toPositionId, positions, setValue]);

  useEffect(() => {
    if (
      (currentMode === "create" || currentMode === "edit") &&
      toJobLevelId &&
      jobLevels.length > 0
    ) {
      const selectedJobLevel = jobLevels.find((jl) => jl.id === toJobLevelId);
      if (selectedJobLevel) {
        // Full label (S1 | MINIMUM | MONTHLY PAID), same as the From side.
        setValue("to_job_level", getJobLevelLabel(selectedJobLevel), {
          shouldValidate: true,
        });
      }
    }
  }, [toJobLevelId, jobLevels, setValue, currentMode]);

  useEffect(() => {
    if (currentMode === "edit" && !toJobLevelId && formValues.to_job_level) {
      const jobLevel = jobLevels.find(
        (jl) =>
          getJobLevelLabel(jl) === formValues.to_job_level ||
          jl.name === formValues.to_job_level,
      );
      if (jobLevel) {
        setValue("to_job_level_id", jobLevel.id, { shouldValidate: false });
      }
    }
  }, [currentMode, toJobLevelId, formValues.to_job_level, jobLevels, setValue]);

  useEffect(() => {
    if (
      currentMode === "edit" &&
      !toPositionId &&
      formValues.to_position_title
    ) {
      const position = positions.find((p) => {
        const titleName = typeof p.title === "object" ? p.title?.name : p.title;
        return titleName === formValues.to_position_title;
      });
      if (position) {
        setValue("to_position_id", position.id, { shouldValidate: false });
      }
    }
  }, [
    currentMode,
    toPositionId,
    formValues.to_position_title,
    positions,
    setValue,
  ]);

  // View mode: the Changes table below shows every To value.
  if (currentMode === "view") return null;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
        columnGap: 2,
        rowGap: 2,
        mb: 2,
      }}>
      {lockPosition ? (
        <TextField
          label={requiredLabel("Position To")}
          value={formValues.to_position_title || ""}
          sx={textFieldStyles.outlinedInput}
          fullWidth
          disabled
        />
      ) : (
        <Controller
          name="to_position_id"
          control={control}
          rules={{ required: "Position is required" }}
          render={({ field: { onChange, value } }) => {
            const selectedPosition =
              positions.find((p) => p.id === value) || null;

            return (
              <Autocomplete
                options={positions}
                getOptionLabel={getPositionLabel}
                isOptionEqualToValue={(option, val) => {
                  if (!option || !val) return false;
                  return option.id === val.id;
                }}
                filterOptions={(options, state) => {
                  const inputValue = state.inputValue.toLowerCase().trim();
                  if (!inputValue) return options;
                  return options.filter((option) =>
                    getPositionLabel(option).toLowerCase().includes(inputValue),
                  );
                }}
                value={selectedPosition}
                onChange={(_, newValue) => {
                  onChange(newValue?.id || null);
                  if (newValue?.job_level?.id) {
                    setValue("to_job_level_id", newValue.job_level.id, {
                      shouldValidate: true,
                    });
                  }
                }}
                disabled={isReadOnly}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={requiredLabel("Position To")}
                    sx={textFieldStyles.outlinedInput}
                    error={!!errors.to_position_id}
                    helperText={errors.to_position_id?.message}
                  />
                )}
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {getPositionLabel(option)}
                  </li>
                )}
              />
            );
          }}
        />
      )}

      <Controller
        name="to_salary_rate"
        control={control}
        rules={{
          required: "Salary rate is required",
          pattern: {
            value: /^\d+(\.\d{1,2})?$/,
            message: "Please enter a valid amount",
          },
        }}
        render={({ field }) => (
          <TextField
            {...field}
            value={field.value || ""}
            label={requiredLabel("Salary Rate To")}
            sx={textFieldStyles.outlinedInput}
            fullWidth
            onChange={(e) => field.onChange(toAmountInput(e.target.value))}
            error={!!errors.to_salary_rate}
            helperText={errors.to_salary_rate?.message}
            disabled={isReadOnly}
            inputProps={AMOUNT_INPUT_PROPS}
          />
        )}
      />

      <Controller
        name="to_job_level_id"
        control={control}
        rules={{ required: "Job level is required" }}
        render={({ field: { onChange, value } }) => {
          const selectedJobLevel =
            jobLevels.find((jl) => jl.id === value) || null;

          return (
            <Autocomplete
              options={jobLevels}
              getOptionLabel={getJobLevelLabel}
              isOptionEqualToValue={(option, val) => {
                if (!option || !val) return false;
                return option.id === val.id;
              }}
              filterOptions={(options, state) => {
                const inputValue = state.inputValue.toLowerCase().trim();
                if (!inputValue) return options;
                return options.filter((option) =>
                  getJobLevelLabel(option).toLowerCase().includes(inputValue),
                );
              }}
              value={selectedJobLevel}
              onChange={(_, newValue) => {
                onChange(newValue?.id || null);
              }}
              disabled={isReadOnly || lockPosition}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={requiredLabel("Job Level To")}
                  sx={textFieldStyles.outlinedInput}
                  error={!!errors.to_job_level_id}
                  helperText={errors.to_job_level_id?.message}
                />
              )}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {getJobLevelLabel(option)}
                </li>
              )}
            />
          );
        }}
      />

      <Controller
        name="to_allowance"
        control={control}
        rules={{
          pattern: {
            value: /^\d+(\.\d{1,2})?$/,
            message: "Please enter a valid amount",
          },
        }}
        render={({ field }) => (
          <TextField
            {...field}
            value={field.value || ""}
            label="Allowance To"
            sx={textFieldStyles.outlinedInput}
            fullWidth
            onChange={(e) => field.onChange(toAmountInput(e.target.value))}
            error={!!errors.to_allowance}
            helperText={errors.to_allowance?.message}
            disabled={isReadOnly}
            inputProps={AMOUNT_INPUT_PROPS}
          />
        )}
      />
      {children}
    </Box>
  );
};
