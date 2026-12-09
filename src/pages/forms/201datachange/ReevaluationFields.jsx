import { useEffect } from "react";
import PropTypes from "prop-types";
import { Controller, useFormContext } from "react-hook-form";
import {
  Alert,
  Autocomplete,
  Box,
  Checkbox,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  createFilterOptions,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  useGetReevaluationEmployeesQuery,
  useGetReevaluationJobLevelsQuery,
  useGetReevaluationPositionsQuery,
} from "../../../features/api/forms/datachangeApi";
import { useGetAllShowSchedulesQuery } from "../../../features/api/extras/schedulesApi";
import { labelWithRequired, textFieldStyles } from "./DataChangeModalStyles";
import { NAVY } from "../../../reusable-components/detail/DetailParts";

const REMARKS_MAX_LENGTH = 5000;

const toList = (data) => {
  const result = data?.result ?? data;
  if (Array.isArray(result)) return result;
  return Array.isArray(result?.data) ? result.data : [];
};

const required = (label) => (
  <span>
    {label} <span style={labelWithRequired}>*</span>
  </span>
);

const getPositionLabel = (position) =>
  [position?.title_with_unit || position?.title_name, position?.code]
    .filter(Boolean)
    .join(" · ");

const filterPositions = createFilterOptions({ limit: 50 });

const getScheduleLabel = (item) =>
  item?.label ||
  [item?.name, item?.rest_day?.name, item?.work_week?.name]
    .filter(Boolean)
    .join(" | ");

const headCellSx = {
  backgroundColor: NAVY,
  color: "white",
  fontSize: "12px",
  fontWeight: 600,
  py: 0.75,
};

// Concern 17 (B37): re-evaluation of existing job. Pick a position, untick
// anyone not part of it, then set the new job level and dates once for all.
// The field names are their own, so the single form's rules don't apply here.
const ReevaluationFields = ({ disabled = false, serverError = null }) => {
  const { control, watch, setValue } = useFormContext();

  const position = watch("reeval_position");
  const selectedIds = watch("reeval_employee_ids") || [];

  const positionsQuery = useGetReevaluationPositionsQuery();
  const employeesQuery = useGetReevaluationEmployeesQuery(position?.id, {
    skip: !position?.id,
  });
  const jobLevelsQuery = useGetReevaluationJobLevelsQuery();
  const schedulesQuery = useGetAllShowSchedulesQuery();

  const positions = toList(positionsQuery.data);
  const employees = position ? toList(employeesQuery.currentData) : [];
  const jobLevels = toList(jobLevelsQuery.data);
  const schedules = toList(schedulesQuery.data);

  // All of the position's employees start ticked.
  useEffect(() => {
    if (!position?.id || !employeesQuery.currentData) return;
    setValue(
      "reeval_employee_ids",
      toList(employeesQuery.currentData).map((employee) => employee.id),
    );
  }, [position?.id, employeesQuery.currentData, setValue]);

  const allTicked =
    employees.length > 0 && selectedIds.length === employees.length;

  const toggle = (id) =>
    setValue(
      "reeval_employee_ids",
      selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id],
    );

  const toggleAll = () =>
    setValue(
      "reeval_employee_ids",
      allTicked ? [] : employees.map((employee) => employee.id),
    );

  const failedIds = serverError?.failedIds || [];

  return (
    <>
      <Controller
        name="reeval_position"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Autocomplete
            value={value || null}
            onChange={(event, item) => {
              setValue("reeval_employee_ids", []);
              onChange(item);
            }}
            options={positions}
            filterOptions={filterPositions}
            loading={positionsQuery.isFetching}
            getOptionLabel={getPositionLabel}
            isOptionEqualToValue={(option, current) => option.id === current.id}
            disabled={disabled}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {getPositionLabel(option)}
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label={required("Position")}
                sx={textFieldStyles.outlinedInput}
              />
            )}
          />
        )}
      />

      {position && (
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 0.75,
              fontSize: "13px",
            }}>
            <Typography sx={{ fontWeight: 700, fontSize: "13px", color: "var(--accent-on-bg)" }}>
              EMPLOYEES IN THIS POSITION
            </Typography>
            <Typography sx={{ fontSize: "13px", color: "var(--text-secondary)" }}>
              {selectedIds.length} of {employees.length} selected
            </Typography>
          </Box>
          {employeesQuery.isError ? (
            <Alert severity="error">
              Failed to load the employees. Please pick the position again.
            </Alert>
          ) : employeesQuery.isFetching ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
              <CircularProgress size={28} sx={{ color: "var(--accent-on-bg)" }} />
            </Box>
          ) : (
            <TableContainer
              sx={{ maxHeight: 280, border: "1px solid var(--border-color)" }}>
              <Table
                size="small"
                stickyHeader
                sx={{
                  "& .MuiTableCell-root": {
                    fontFamily: (theme) => theme.typography.fontFamily,
                  },
                }}>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={headCellSx}>
                      <Checkbox
                        size="small"
                        checked={allTicked}
                        indeterminate={!allTicked && selectedIds.length > 0}
                        onChange={toggleAll}
                        disabled={disabled || employees.length === 0}
                        inputProps={{ "aria-label": "Select all employees" }}
                        sx={{
                          color: "white",
                          "&.Mui-checked, &.MuiCheckbox-indeterminate": {
                            color: "white",
                          },
                        }}
                      />
                    </TableCell>
                    <TableCell sx={headCellSx}>ID NUMBER</TableCell>
                    <TableCell sx={headCellSx}>NAME</TableCell>
                    <TableCell sx={headCellSx}>JOB LEVEL</TableCell>
                    <TableCell sx={headCellSx}>SCHEDULE</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {employees.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5}>
                        No active employees in this position.
                      </TableCell>
                    </TableRow>
                  )}
                  {employees.map((employee) => (
                    <TableRow
                      key={employee.id}
                      onClick={() => !disabled && toggle(employee.id)}
                      sx={{
                        cursor: "pointer",
                        backgroundColor: failedIds.includes(employee.id)
                          ? "#fdeaea"
                          : "white",
                      }}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(employee.id)}
                          disabled={disabled}
                          inputProps={{ "aria-label": employee.full_name }}
                        />
                      </TableCell>
                      <TableCell>{employee.employee_code || "—"}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {employee.full_name}
                      </TableCell>
                      <TableCell>{employee.job_level?.name || "—"}</TableCell>
                      <TableCell>{employee.schedule?.name || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      <Controller
        name="reeval_job_level"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Autocomplete
            value={value || null}
            onChange={(event, item) => onChange(item)}
            options={jobLevels}
            loading={jobLevelsQuery.isFetching}
            // The label is "name | structure | frequency"; no amounts.
            getOptionLabel={(item) => item?.label || item?.name || ""}
            isOptionEqualToValue={(option, current) => option.id === current.id}
            disabled={disabled}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {option.label || option.name}
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label={required("New Job Level")}
                sx={textFieldStyles.outlinedInput}
              />
            )}
          />
        )}
      />

      <Controller
        name="reeval_schedule"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Autocomplete
            value={value || null}
            onChange={(event, item) => onChange(item)}
            options={schedules}
            loading={schedulesQuery.isFetching}
            getOptionLabel={getScheduleLabel}
            isOptionEqualToValue={(option, current) => option.id === current.id}
            disabled={disabled}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {getScheduleLabel(option)}
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Schedule To"
                placeholder="Keep each employee's schedule"
                InputLabelProps={{ shrink: true }}
                sx={textFieldStyles.outlinedInput}
              />
            )}
          />
        )}
      />

      <Controller
        name="effective_date"
        control={control}
        render={({ field: { value, onChange } }) => (
          <DatePicker
            label={required("Effective Date")}
            value={value || null}
            onChange={onChange}
            disabled={disabled}
            slotProps={{
              textField: {
                fullWidth: true,
                sx: textFieldStyles.outlinedInput,
              },
            }}
          />
        )}
      />

      <Box sx={{ gridColumn: "1 / -1" }}>
        <Controller
          name="reeval_remarks"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              value={field.value ?? ""}
              label="Remarks"
              fullWidth
              multiline
              minRows={2}
              disabled={disabled}
              inputProps={{ maxLength: REMARKS_MAX_LENGTH }}
              sx={textFieldStyles.outlinedInput}
            />
          )}
        />
      </Box>
    </>
  );
};

ReevaluationFields.propTypes = {
  disabled: PropTypes.bool,
  serverError: PropTypes.shape({ failedIds: PropTypes.array }),
};

export default ReevaluationFields;
