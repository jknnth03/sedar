import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { TextField } from "@mui/material";
import dayjs from "dayjs";
import {
  ChangesTable,
  Fact,
  FactGrid,
  Section,
  getFactColumns,
} from "../../../../reusable-components/detail/DetailParts";
import {
  AMOUNT_INPUT_PROPS,
  ToPositionFields,
  toAmountInput,
} from "../mdaform/MDAFormModalToPosition";
import {
  ScheduleToField,
  getScheduleLabel,
} from "../mdaform/MdaScheduleFields";
import { useGetAllShowSchedulesQuery } from "../../../../features/api/extras/schedulesApi";
import { textFieldStyles } from "../../201datachange/DataChangeModalStyles";

// Same read layout as the regular MDA window (F119): employee facts, then one
// From → To table. On create / edit the To inputs sit above the table; a DA
// MDA also has Schedule To and DA Allowance To.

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

const MDADAModalFields = ({
  isReadOnly = false,
  currentMode = "create",
  positions = [],
  jobLevels = [],
}) => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();

  const formValues = watch();

  // The prefill and a saved MDA send only the schedule name; show the same
  // full label as the Schedule To dropdown on both sides.
  const { data: schedulesData } = useGetAllShowSchedulesQuery();
  const schedules = Array.isArray(schedulesData?.result?.data)
    ? schedulesData.result.data
    : Array.isArray(schedulesData?.result)
      ? schedulesData.result
      : Array.isArray(schedulesData)
        ? schedulesData
        : [];
  const scheduleLabel = (scheduleId, fallback) => {
    const schedule = schedules.find((item) => item.id === scheduleId);
    return schedule ? getScheduleLabel(schedule) : fallback;
  };
  const fromSchedule = scheduleLabel(
    formValues.from_schedule_id,
    formValues.from_schedule,
  );
  const toSchedule = scheduleLabel(
    formValues.to_schedule_id,
    formValues.to_schedule,
  );

  const levelRate = (jobLevelId) =>
    (Array.isArray(jobLevels) ? jobLevels : []).find(
      (level) => level.id === jobLevelId,
    )?.job_rate;

  return (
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
          { label: "PHILHEALTH NUMBER", value: formValues.philhealth_number },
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
          lockPosition>
          <ScheduleToField
            disabled={isReadOnly}
            sx={textFieldStyles.outlinedInput}
          />
          <Controller
            name="to_da_allowance"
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
                label="DA Allowance To"
                sx={textFieldStyles.outlinedInput}
                fullWidth
                onChange={(e) =>
                  field.onChange(toAmountInput(e.target.value))
                }
                error={!!errors.to_da_allowance}
                helperText={errors.to_da_allowance?.message}
                disabled={isReadOnly}
                inputProps={AMOUNT_INPUT_PROPS}
              />
            )}
          />
        </ToPositionFields>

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
            (fromSchedule || toSchedule) && {
              label: "Schedule",
              from: fromSchedule,
              to: toSchedule,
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
            {
              label: "DA allowance",
              from: formatCurrency(formValues.from_da_allowance),
              to: formatCurrency(formValues.to_da_allowance),
            },
          ]}
        />
      </Section>
    </>
  );
};

export default MDADAModalFields;
