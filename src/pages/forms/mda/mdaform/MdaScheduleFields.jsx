import React, { useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Autocomplete, TextField } from "@mui/material";
import { useGetAllShowSchedulesQuery } from "../../../../features/api/extras/schedulesApi";

// B39 / B41: the DA MDAs (DA start, FOR PERMANENT, reversion) carry a
// Schedule To that HR can change. Prefill: from.schedule (name, read-only) and
// to.schedule_id (preselected); a saved MDA: to_details.schedule_id. Posted as
// to_schedule_id on create and update.

export const getScheduleLabel = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  if (item.label) return item.label;
  const name = item.name || "";
  const restDay = item.rest_day?.name || "";
  const workWeek = item.work_week?.name || "";
  return [name, restDay, workWeek].filter(Boolean).join(" | ");
};

// A saved MDA sends the schedule name (B41); older responses only had
// work_hours / rest_days / work_weeks.
export const getSavedScheduleLabel = (details) => {
  if (!details) return "";
  if (typeof details.schedule === "string" && details.schedule) {
    return details.schedule;
  }
  return [details.work_hours, details.rest_days, details.work_weeks]
    .filter((part) => part && typeof part === "string")
    .join(" | ");
};

const toList = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.result?.data)) return data.result.data;
  if (Array.isArray(data.result)) return data.result;
  return [];
};

// Editable Schedule To. Writes to_schedule_id and to_schedule (the label).
export const ScheduleToField = ({ disabled = false, sx }) => {
  const { control, setValue } = useFormContext();
  const { data, isLoading } = useGetAllShowSchedulesQuery(undefined, {
    skip: disabled,
  });
  const schedules = useMemo(() => toList(data), [data]);

  return (
    <Controller
      name="to_schedule_id"
      control={control}
      render={({ field: { onChange, value } }) => (
        <Autocomplete
          options={schedules}
          loading={isLoading}
          getOptionLabel={getScheduleLabel}
          isOptionEqualToValue={(option, val) => option?.id === val?.id}
          value={schedules.find((item) => item.id === value) || null}
          onChange={(_, picked) => {
            onChange(picked?.id || null);
            setValue("to_schedule", picked ? getScheduleLabel(picked) : "");
          }}
          disabled={disabled}
          renderOption={(props, option) => (
            <li {...props} key={option.id}>
              {getScheduleLabel(option)}
            </li>
          )}
          renderInput={(params) => (
            <TextField {...params} label="Schedule To" sx={sx} />
          )}
        />
      )}
    />
  );
};
