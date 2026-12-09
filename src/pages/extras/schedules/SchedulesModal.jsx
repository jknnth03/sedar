import { useState, useEffect } from "react";
import {
  TextField,
  Alert,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";
import { useSnackbar } from "notistack";
import {
  usePostSchedulesMutation,
  useUpdateSchedulesMutation,
} from "../../../features/api/extras/schedulesApi";
import { useGetAllShowWorkHoursQuery } from "../../../features/api/extras/workHoursApi";
import { useGetAllShowRestDaysQuery } from "../../../features/api/extras/restDaysApi";
import { useGetAllShowWorkWeeksQuery } from "../../../features/api/extras/workWeeksApi";

export default function SchedulesModal({
  open,
  handleClose,
  selectedSchedule,
}) {
  const [scheduleName, setScheduleName] = useState("");
  const [code, setCode] = useState("");
  const [workHour, setWorkHour] = useState(null);
  const [restDay, setRestDay] = useState(null);
  const [workWeek, setWorkWeek] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    scheduleName: false,
    code: false,
    workHour: false,
    restDay: false,
    workWeek: false,
  });

  const [workHourOpen, setWorkHourOpen] = useState(false);
  const [restDayOpen, setRestDayOpen] = useState(false);
  const [workWeekOpen, setWorkWeekOpen] = useState(false);

  const [postSchedule, { isLoading: adding }] = usePostSchedulesMutation();
  const [updateSchedule, { isLoading: updating }] =
    useUpdateSchedulesMutation();
  const { enqueueSnackbar } = useSnackbar();

  const { data: workHoursData, isLoading: loadingWorkHours } =
    useGetAllShowWorkHoursQuery(
      { pagination: "none", status: "active" },
      { skip: !workHourOpen },
    );

  const { data: restDaysData, isLoading: loadingRestDays } =
    useGetAllShowRestDaysQuery(
      { pagination: "none", status: "active" },
      { skip: !restDayOpen },
    );

  const { data: workWeeksData, isLoading: loadingWorkWeeks } =
    useGetAllShowWorkWeeksQuery(
      { pagination: "none", status: "active" },
      { skip: !workWeekOpen },
    );

  const workHoursList = workHoursData?.result || workHoursData?.data || [];
  const restDaysList = restDaysData?.result || restDaysData?.data || [];
  const workWeeksList = workWeeksData?.result || workWeeksData?.data || [];

  useEffect(() => {
    if (open) {
      setScheduleName(selectedSchedule?.name || "");
      setCode(selectedSchedule?.code || "");
      setWorkHour(null);
      setRestDay(null);
      setWorkWeek(null);
      setWorkHourOpen(false);
      setRestDayOpen(false);
      setWorkWeekOpen(false);
      setErrorMessage(null);
      setErrors({
        scheduleName: false,
        code: false,
        workHour: false,
        restDay: false,
        workWeek: false,
      });
    }
  }, [open, selectedSchedule]);

  useEffect(() => {
    if (
      selectedSchedule?.work_hour_id &&
      workHoursList.length > 0 &&
      !workHour
    ) {
      const found = workHoursList.find(
        (w) => w.id === selectedSchedule.work_hour_id,
      );
      if (found) setWorkHour(found);
    }
  }, [workHoursList]);

  useEffect(() => {
    if (selectedSchedule?.rest_day_id && restDaysList.length > 0 && !restDay) {
      const found = restDaysList.find(
        (r) => r.id === selectedSchedule.rest_day_id,
      );
      if (found) setRestDay(found);
    }
  }, [restDaysList]);

  useEffect(() => {
    if (
      selectedSchedule?.work_week_id &&
      workWeeksList.length > 0 &&
      !workWeek
    ) {
      const found = workWeeksList.find(
        (wk) => wk.id === selectedSchedule.work_week_id,
      );
      if (found) setWorkWeek(found);
    }
  }, [workWeeksList]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    let newErrors = {
      scheduleName: false,
      code: false,
      workHour: false,
      restDay: false,
      workWeek: false,
    };

    if (!code.trim()) newErrors.code = true;
    if (!workHour) newErrors.workHour = true;
    if (!restDay) newErrors.restDay = true;
    if (!workWeek) newErrors.workWeek = true;

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: scheduleName.trim(),
      code: code.trim(),
      work_hour_id: workHour.id,
      rest_day_id: restDay.id,
      work_week_id: workWeek.id,
      status: selectedSchedule ? selectedSchedule.status : "active",
    };

    try {
      if (selectedSchedule) {
        await updateSchedule({ id: selectedSchedule.id, ...payload }).unwrap();
        enqueueSnackbar("Schedule updated successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });
      } else {
        await postSchedule(payload).unwrap();
        enqueueSnackbar("Schedule added successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });
      }

      handleClose();
    } catch (error) {
      const errorMsg = error?.data?.errors?.code
        ? "The code has already been taken. Please use a different code."
        : error?.data?.message || "An error occurred. Please try again.";
      setErrorMessage(errorMsg);
    }
  };

  const isDisabled = adding || updating;

  const optionLabel = (option) =>
    option.name ? `(${option.code}) - ${option.name}` : option.code || "";

  // Dropdown in the Aurora field look: label on the border, small size.
  const renderSelect = ({
    label,
    options,
    value,
    setValue,
    loading,
    isOpen,
    setOpen,
    error,
  }) => (
    <Autocomplete
      className="app-modal__select-field"
      options={options}
      getOptionLabel={optionLabel}
      value={value}
      onChange={(_, newValue) => setValue(newValue)}
      disabled={isDisabled}
      loading={loading}
      open={isOpen}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      isOptionEqualToValue={(option, v) => option.id === v?.id}
      renderInput={(params) => (
        <TextField
          {...params}
          label={
            <>
              {label}
              <span className="app-modal__required">*</span>
            </>
          }
          size="small"
          fullWidth
          error={error}
          helperText={error ? `${label} is required` : ""}
          InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? (
                  <CircularProgress color="inherit" size={16} />
                ) : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );

  return (
    <AppModal
      open={open}
      onClose={!isDisabled ? handleClose : undefined}
      icon={
        selectedSchedule ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedSchedule ? "Edit Schedule" : "Add Schedule"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Schedule Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={isDisabled}
            error={errors.code}
            helperText="Code is required"
          />
          <ModalField
            label="Schedule Name"
            required={false}
            value={scheduleName}
            onChange={(e) => setScheduleName(e.target.value)}
            disabled={isDisabled}
            error={errors.scheduleName}
            helperText="Schedule Name is required"
          />
        </div>
      </div>

      <div className="app-modal__group">
        <p className="app-modal__group-label">Work Setup</p>
        <div className="app-modal__stack">
          {renderSelect({
            label: "Work Hour",
            options: workHoursList,
            value: workHour,
            setValue: setWorkHour,
            loading: loadingWorkHours,
            isOpen: workHourOpen,
            setOpen: setWorkHourOpen,
            error: errors.workHour,
          })}
          {renderSelect({
            label: "Rest Day",
            options: restDaysList,
            value: restDay,
            setValue: setRestDay,
            loading: loadingRestDays,
            isOpen: restDayOpen,
            setOpen: setRestDayOpen,
            error: errors.restDay,
          })}
          {renderSelect({
            label: "Work Week",
            options: workWeeksList,
            value: workWeek,
            setValue: setWorkWeek,
            loading: loadingWorkWeeks,
            isOpen: workWeekOpen,
            setOpen: setWorkWeekOpen,
            error: errors.workWeek,
          })}
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={isDisabled}
        isEdit={!!selectedSchedule}
      />
    </AppModal>
  );
}
