import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  Box,
  Alert,
  TextField,
  FormControl,
  InputAdornment,
  Autocomplete,
  Typography,
} from "@mui/material";
import { useLazyGetAllShowSchedulesQuery } from "../../../../../features/api/extras/schedulesApi";
import { formatPeso, getJobLevelLabel } from "../EmployeeUtils";
import { useLazyGetAllJobLevelsQuery } from "../../../../../features/api/masterlist/joblevelsApi";
import { useGetAllPositionsQuery } from "../../../../../features/api/masterlist/positionsApi";
import EmployeeHeader from "./EmployeeHeader";
import "./General.scss";

const toRateNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const getPositionLabel = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  if (item.title_with_unit) return item.title_with_unit;
  if (typeof item.title === "string") return item.title;
  if (item.title && typeof item.title === "object" && item.title.name) {
    return item.title.name;
  }
  if (typeof item.name === "string") return item.name;
  if (typeof item.position_title === "string") return item.position_title;

  return "";
};

const extractPositionSource = (item) => {
  if (!item || typeof item !== "object") return null;

  const positionObject =
    item.position && typeof item.position === "object"
      ? item.position
      : item.mrf_position && typeof item.mrf_position === "object"
        ? item.mrf_position
        : null;

  const id =
    positionObject?.id ?? item.position_id ?? item.mrf_position_id ?? null;

  const title = positionObject
    ? getPositionLabel(positionObject)
    : (typeof item.position === "string" ? item.position : "") ||
      item.position_title ||
      item.mrf_position_title ||
      "";

  if (id == null && !title) return null;
  return { id, title };
};

const PositionForm = ({
  selectedPosition,
  isLoading = false,
  mode = "create",
  employeeData,
}) => {
  const {
    control,
    formState: { errors },
    watch,
    setValue,
    getValues,
  } = useFormContext();

  const [dropdownsLoaded, setDropdownsLoaded] = useState({
    schedules: false,
    jobLevels: false,
  });

  const lastLevelRef = useRef(undefined);
  const lastRateRef = useRef(null);
  const lastDefaultLevelRef = useRef(null);

  const {
    data: positionsApiData,
    isLoading: positionsLoading,
    error: positionsError,
  } = useGetAllPositionsQuery({ page: 1, per_page: 1000, status: "active" });

  const [
    triggerSchedules,
    {
      data: schedulesApiData,
      isLoading: schedulesLoading,
      error: schedulesError,
    },
  ] = useLazyGetAllShowSchedulesQuery();

  const [
    triggerJobLevels,
    {
      data: jobLevelsApiData,
      isLoading: jobLevelsLoading,
      error: jobLevelsError,
    },
  ] = useLazyGetAllJobLevelsQuery();

  const storedApprovalForm = useSelector((state) => {
    const slice = state.form;
    if (!slice || typeof slice !== "object") return null;
    if (slice.approvalForm && typeof slice.approvalForm === "object") {
      return slice.approvalForm;
    }
    return (
      Object.values(slice).find(
        (v) =>
          v &&
          typeof v === "object" &&
          !Array.isArray(v) &&
          ("position_id" in v || "position_title" in v),
      ) ?? null
    );
  });

  const isReadOnly = mode === "view";
  const watchedMrf = watch("submission_title");
  const watchedJobLevel = watch("job_level_id");
  const watchedJobRate = watch("job_rate");

  const normalizeApiData = useCallback((data) => {
    if (!data) return [];
    if (data.result && Array.isArray(data.result.data)) {
      return data.result.data;
    }
    return Array.isArray(data)
      ? data
      : data.result || data.data || data.items || data.results || [];
  }, []);

  const mrfItem = useMemo(() => {
    if (watchedMrf && typeof watchedMrf === "object") return watchedMrf;
    if (storedApprovalForm && typeof storedApprovalForm === "object") {
      return storedApprovalForm;
    }
    return null;
  }, [watchedMrf, storedApprovalForm]);

  const mrfSource = useMemo(() => {
    const fromSelected = extractPositionSource(mrfItem);
    if (fromSelected) return fromSelected;

    if (mode === "create") return null;

    const fromEmployeeMrf = extractPositionSource(
      employeeData?.mrf || employeeData?.manpower_request || null,
    );
    if (fromEmployeeMrf) return fromEmployeeMrf;

    const fallbackId = employeeData?.position_id ?? null;
    const fallbackTitle = employeeData?.position_title || "";
    if (fallbackId == null && !fallbackTitle) return null;

    return { id: fallbackId, title: fallbackTitle };
  }, [mrfItem, employeeData, mode]);

  const resolvedId = mrfSource?.id ?? null;
  const resolvedTitle = mrfSource?.title ?? "";

  const resolvedPosition = useMemo(() => {
    if (resolvedId == null && !resolvedTitle) return null;

    const apiPositions = normalizeApiData(positionsApiData);

    const matchedById =
      resolvedId != null
        ? apiPositions.find((p) => String(p.id) === String(resolvedId))
        : null;
    if (matchedById) return matchedById;

    if (resolvedTitle) {
      const matchedByTitle = apiPositions.find(
        (p) => getPositionLabel(p) === resolvedTitle,
      );
      if (matchedByTitle) return matchedByTitle;
    }

    return {
      id: resolvedId,
      name: resolvedTitle,
      title_with_unit: resolvedTitle,
    };
  }, [resolvedId, resolvedTitle, positionsApiData, normalizeApiData]);

  const resolvedLabel = useMemo(
    () => getPositionLabel(resolvedPosition),
    [resolvedPosition],
  );

  useEffect(() => {
    if (!resolvedPosition || !resolvedLabel) {
      if (mode === "create") {
        if (getValues("position_title")) {
          setValue("position_title", "", { shouldDirty: true });
        }
        if (getValues("position_id")) {
          setValue("position_id", null);
        }
        if (getValues("position")) {
          setValue("position", null);
        }
      }
      return;
    }

    if (getValues("position_title") !== resolvedLabel) {
      setValue("position_title", resolvedLabel, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    if (
      resolvedPosition.id != null &&
      String(getValues("position_id")) !== String(resolvedPosition.id)
    ) {
      setValue("position_id", resolvedPosition.id);
    }

    setValue("position", resolvedPosition);
  }, [resolvedPosition, resolvedLabel, mode, getValues, setValue]);

  useEffect(() => {
    if (mode !== "create") return;

    const positionLevel = resolvedPosition?.job_level;
    if (
      !positionLevel ||
      typeof positionLevel !== "object" ||
      positionLevel.id == null
    ) {
      return;
    }

    const current = getValues("job_level_id");
    const currentId =
      current && typeof current === "object" ? current.id : null;

    const isEmpty = currentId == null;
    const followsPreviousDefault =
      !isEmpty && String(currentId) === String(lastDefaultLevelRef.current);

    if (isEmpty || followsPreviousDefault) {
      if (String(currentId) !== String(positionLevel.id)) {
        setValue("job_level_id", positionLevel, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }

      lastDefaultLevelRef.current = positionLevel.id;
    }
  }, [resolvedPosition, mode, getValues, setValue]);

  useEffect(() => {
    if (isReadOnly) return;

    const levelId = watchedJobLevel?.id ?? null;
    if (levelId === lastLevelRef.current) return;

    const isFirstRun = lastLevelRef.current === undefined;
    const previousRate = lastRateRef.current;
    const levelRate = toRateNumber(watchedJobLevel?.job_rate);

    lastLevelRef.current = levelId;
    lastRateRef.current = levelRate;

    if (levelRate === null) {
      if (!isFirstRun) {
        setValue("job_rate", "", { shouldValidate: true, shouldDirty: true });
      }
      return;
    }

    setValue("job_rate", levelRate, {
      shouldValidate: true,
      shouldDirty: !isFirstRun,
    });

    const currentSalary = getValues("salary_rate");
    const salaryIsEmpty =
      currentSalary === "" ||
      currentSalary === null ||
      currentSalary === undefined;
    const salaryFollowsRate =
      previousRate !== null && Number(currentSalary) === previousRate;

    if (salaryIsEmpty || salaryFollowsRate) {
      setValue("salary_rate", levelRate, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [watchedJobLevel, isReadOnly, getValues, setValue]);

  const schedules = useMemo(() => {
    if (mode === "view" && employeeData?.schedule_id) {
      return [employeeData.schedule_id];
    }
    if (mode === "edit" && employeeData?.schedule_id) {
      const existingSchedule = employeeData.schedule_id;
      const apiSchedules = normalizeApiData(schedulesApiData);
      if (!schedulesApiData) return [existingSchedule];
      const hasExisting = apiSchedules.some(
        (s) => s.id === existingSchedule.id,
      );
      return hasExisting ? apiSchedules : [existingSchedule, ...apiSchedules];
    }
    return normalizeApiData(schedulesApiData);
  }, [mode, schedulesApiData, employeeData?.schedule_id, normalizeApiData]);

  const jobLevels = useMemo(() => {
    let list;

    if (mode === "view" && employeeData?.job_level_id) {
      list = [employeeData.job_level_id];
    } else if (mode === "edit" && employeeData?.job_level_id) {
      const existingJobLevel = employeeData.job_level_id;
      const apiJobLevels = normalizeApiData(jobLevelsApiData);
      if (!jobLevelsApiData) {
        list = [existingJobLevel];
      } else {
        const hasExisting = apiJobLevels.some(
          (j) => j.id === existingJobLevel.id,
        );
        list = hasExisting ? apiJobLevels : [existingJobLevel, ...apiJobLevels];
      }
    } else {
      list = normalizeApiData(jobLevelsApiData);
    }

    if (
      watchedJobLevel &&
      typeof watchedJobLevel === "object" &&
      watchedJobLevel.id != null &&
      !list.some((j) => j.id === watchedJobLevel.id)
    ) {
      return [watchedJobLevel, ...list];
    }

    return list;
  }, [
    mode,
    jobLevelsApiData,
    employeeData?.job_level_id,
    watchedJobLevel,

    normalizeApiData,
  ]);

  const handleDropdownFocus = useCallback(
    (dropdownName) => {
      if (mode === "view" || dropdownsLoaded[dropdownName]) return;

      const fetchParams = { page: 1, per_page: 1000, status: "active" };

      switch (dropdownName) {
        case "schedules":
          triggerSchedules(fetchParams);
          break;
        case "jobLevels":
          triggerJobLevels(fetchParams);
          break;
      }

      setDropdownsLoaded((prev) => ({ ...prev, [dropdownName]: true }));
    },
    [dropdownsLoaded, triggerSchedules, triggerJobLevels, mode],
  );

  const levelRateValue = watchedJobLevel?.job_rate;
  const rateSource =
    levelRateValue !== undefined &&
    levelRateValue !== null &&
    levelRateValue !== ""
      ? levelRateValue
      : watchedJobRate;
  const jobRateDisplay = Number(rateSource) > 0 ? formatPeso(rateSource) : "";

  return (
    <Box
      className="general-form"
      sx={{ width: "100%", maxWidth: "1200px", overflow: "0" }}>
      <EmployeeHeader getValues={getValues} selectedGeneral={employeeData} />

      {positionsError && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          Failed to load positions from server.
        </Alert>
      )}
      {schedulesError && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          Failed to load schedules from server.
        </Alert>
      )}
      {jobLevelsError && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          Failed to load job levels from server.
        </Alert>
      )}

      <Box sx={{ px: 2 }}>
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
            <Controller
              name="position_title"
              control={control}
              render={({ field: { value, onBlur }, fieldState: { error } }) => (
                <TextField
                  onBlur={onBlur}
                  value={resolvedLabel || value || ""}
                  fullWidth
                  variant="outlined"
                  label={
                    <>
                      Position Title <span style={{ color: "red" }}>*</span>
                    </>
                  }
                  disabled
                  error={!!error}
                  helperText={
                    error?.message ||
                    (positionsLoading && !resolvedLabel ? "Loading..." : "")
                  }
                  InputProps={{ readOnly: true }}
                />
              )}
            />
          </Box>

          <Box>
            <Controller
              name="schedule_id"
              control={control}
              render={({
                field: { onChange, value, onBlur },
                fieldState: { error },
              }) => (
                <FormControl
                  fullWidth
                  variant="outlined"
                  error={!!error}
                  disabled={isLoading || schedulesLoading || isReadOnly}>
                  <Autocomplete
                    onChange={(event, item) => {
                      if (!isReadOnly) {
                        onChange(item);
                      }
                    }}
                    onBlur={onBlur}
                    value={value || null}
                    disabled={isLoading || isReadOnly}
                    options={schedules ?? []}
                    loading={schedulesLoading}
                    getOptionLabel={(item) => {
                      if (!item) return "";
                      return (
                        item?.name ||
                        item?.title ||
                        item?.schedule_name ||
                        item?.schedule_title ||
                        ""
                      );
                    }}
                    isOptionEqualToValue={(option, value) => {
                      if (!option || !value) return false;
                      return option.id === value.id;
                    }}
                    onOpen={() => {
                      if (!isReadOnly) handleDropdownFocus("schedules");
                    }}
                    onFocus={() => {
                      if (!isReadOnly) handleDropdownFocus("schedules");
                    }}
                    readOnly={isReadOnly}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={
                          <>
                            Schedule <span style={{ color: "red" }}>*</span>
                          </>
                        }
                        error={!!error}
                        helperText={error?.message || ""}
                        onBlur={params.InputProps.onBlur}
                        onFocus={() => {
                          params.InputProps.onFocus?.();
                          if (!isReadOnly) handleDropdownFocus("schedules");
                        }}
                        InputProps={{
                          ...params.InputProps,
                          readOnly: isReadOnly,
                        }}
                      />
                    )}
                  />
                </FormControl>
              )}
            />
          </Box>

          <Box>
            <Controller
              name="job_level_id"
              control={control}
              render={({
                field: { onChange, value, onBlur },
                fieldState: { error },
              }) => (
                <FormControl
                  fullWidth
                  variant="outlined"
                  error={!!error}
                  disabled={isLoading || isReadOnly}>
                  <Autocomplete
                    onChange={(event, item) => {
                      if (!isReadOnly) {
                        onChange(item);
                      }
                    }}
                    onBlur={onBlur}
                    value={value || null}
                    options={jobLevels ?? []}
                    loading={jobLevelsLoading}
                    disabled={isLoading || isReadOnly}
                    getOptionLabel={getJobLevelLabel}
                    isOptionEqualToValue={(option, value) => {
                      if (!option || !value) return false;
                      return option.id === value.id;
                    }}
                    onOpen={() => {
                      if (!isReadOnly) handleDropdownFocus("jobLevels");
                    }}
                    onFocus={() => {
                      if (!isReadOnly) handleDropdownFocus("jobLevels");
                    }}
                    readOnly={isReadOnly}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={
                          <>
                            Job Level <span style={{ color: "red" }}>*</span>
                          </>
                        }
                        error={!!error}
                        helperText={
                          error?.message ||
                          (isReadOnly
                            ? ""
                            : "Defaults to the position's job level.")
                        }
                        onBlur={params.InputProps.onBlur}
                        onFocus={() => {
                          params.InputProps.onFocus?.();
                          if (!isReadOnly) handleDropdownFocus("jobLevels");
                        }}
                        InputProps={{
                          ...params.InputProps,
                          readOnly: isReadOnly,
                        }}
                      />
                    )}
                  />
                </FormControl>
              )}
            />
          </Box>

          <Box />

          <Box
            sx={{
              gridColumn: "1 / -1",
              border: "1px solid var(--border-color)",
              borderRadius: "8px",
              backgroundColor: "var(--bg-subtle)",
              p: 2,
            }}>
            <Typography
              sx={{
                fontSize: "0.6875rem",
                fontWeight: 700,
                letterSpacing: "0.5px",
                color: "var(--accent-on-bg)",
                textTransform: "uppercase",
                mb: 1.5,
              }}>
              Pay
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, 1fr)",
                },
                gap: 2,
              }}>
              <Box>
                <Controller
                  name="job_rate"
                  control={control}
                  render={({ fieldState: { error } }) => (
                    <TextField
                      value={jobRateDisplay}
                      fullWidth
                      variant="outlined"
                      label={
                        <>
                          Job Rate <span style={{ color: "red" }}>*</span>
                        </>
                      }
                      disabled
                      error={!!error}
                      helperText={
                        error?.message ||
                        (isReadOnly ? "" : "From the job level — not editable")
                      }
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        readOnly: true,
                        startAdornment: (
                          <InputAdornment position="start">₱</InputAdornment>
                        ),
                      }}
                      sx={{
                        "& .MuiFormHelperText-root:not(.Mui-error)": {
                          color: "#2e7d32",
                        },
                      }}
                    />
                  )}
                />
              </Box>

              <Box>
                <Controller
                  name="salary_rate"
                  control={control}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error },
                  }) => (
                    <TextField
                      onChange={onChange}
                      onBlur={onBlur}
                      value={value === null || value === undefined ? "" : value}
                      fullWidth
                      variant="outlined"
                      label={
                        <>
                          Salary Rate <span style={{ color: "red" }}>*</span>
                        </>
                      }
                      disabled={isLoading || isReadOnly}
                      error={!!error}
                      helperText={
                        error?.message ||
                        (isReadOnly
                          ? ""
                          : "Starts at the job rate. Can be higher (tenure).")
                      }
                      type="number"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">₱</InputAdornment>
                        ),
                        readOnly: isReadOnly,
                      }}
                      inputProps={{ min: 0, step: "any" }}
                    />
                  )}
                />
              </Box>

              <Box>
                <Controller
                  name="allowance"
                  control={control}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error },
                  }) => (
                    <TextField
                      onChange={onChange}
                      onBlur={onBlur}
                      value={value ?? ""}
                      fullWidth
                      variant="outlined"
                      label="Allowance (Optional)"
                      disabled={isLoading || isReadOnly}
                      error={!!error}
                      helperText={error?.message || ""}
                      type="number"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">₱</InputAdornment>
                        ),
                        readOnly: isReadOnly,
                      }}
                      inputProps={{ min: 0, step: "any" }}
                    />
                  )}
                />
              </Box>

              <Box>
                <Controller
                  name="da_allowance"
                  control={control}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error },
                  }) => (
                    <TextField
                      onChange={onChange}
                      onBlur={onBlur}
                      value={value ?? ""}
                      fullWidth
                      variant="outlined"
                      label="DA Allowance (Optional)"
                      disabled={isLoading || isReadOnly}
                      error={!!error}
                      helperText={error?.message || ""}
                      type="number"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">₱</InputAdornment>
                        ),
                        readOnly: isReadOnly,
                      }}
                      inputProps={{ min: 0, step: "any" }}
                    />
                  )}
                />
              </Box>

              <Box sx={{ gridColumn: "1 / -1" }}>
                <Controller
                  name="da_allowance_remarks"
                  control={control}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error },
                  }) => (
                    <TextField
                      onChange={onChange}
                      onBlur={onBlur}
                      value={value || ""}
                      fullWidth
                      variant="outlined"
                      label="Remarks (Optional)"
                      disabled={isLoading || isReadOnly}
                      error={!!error}
                      helperText={error?.message || ""}
                      multiline
                      rows={2}
                      InputProps={{
                        readOnly: isReadOnly,
                      }}
                    />
                  )}
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

PositionForm.displayName = "PositionForm";

export default PositionForm;
