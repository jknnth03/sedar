import { useEffect, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  TextField,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useLazyGetAllShowTitlesQuery } from "../../../features/api/extras/titleApi";
import { useLazyGetAllShowTeamsQuery } from "../../../features/api/extras/teamsApi";
import { useLazyGetAllShowSchedulesQuery } from "../../../features/api/extras/schedulesApi";
import { useLazyGetAllOneRdfQuery } from "../../../features/api/masterlist/realonerdfApi";
import { useLazyGetAllJobLevelsQuery } from "../../../features/api/masterlist/joblevelsApi";
import { useGetAllJobbandsQuery } from "../../../features/api/masterlist/jobbandsApi";
import { useGetSuperiorOptionsQuery } from "../../../features/api/masterlist/positionsApi";
import { useUpdatePositionSetupItemMutation } from "../../../features/api/masterlist/positionSetupApi";
import { getErrorMessage, getResult } from "./positionSetupUtils";

const NAVY = "rgb(33, 61, 112)";
const NAVY_HOVER = "rgb(25, 45, 84)";

const toList = (data) => {
  const result = getResult(data);
  if (Array.isArray(result)) return result;
  return Array.isArray(result?.data) ? result.data : [];
};

const toForm = (item) => ({
  title: item.title ? { name: item.title } : null,
  charging: item.charging ?? null,
  team: item.team ?? null,
  schedule: item.schedule ?? null,
  jobLevel: item.job_level ?? null,
  jobBand: item.job_band ?? null,
  headcount: String(item.headcount ?? 0),
  superior: item.superior_employee ?? null,
  remove: Boolean(item.remove),
});

const getRate = (jobLevel) => jobLevel?.rate ?? jobLevel?.job_rate ?? null;

const formatRate = (jobLevel) => {
  const rate = getRate(jobLevel);
  return rate === null
    ? ""
    : `₱${Number(rate).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
};

const withCurrent = (options, current) =>
  current?.id && !options.some((option) => option.id === current.id)
    ? [current, ...options]
    : options;

// Edits one row of a draft setup. Only the fields that changed are sent; no change just closes.
const PositionSetupEditDialog = ({ year, item, onClose }) => {
  const { enqueueSnackbar } = useSnackbar();
  const [form, setForm] = useState(() => toForm(item));
  const [superiorInput, setSuperiorInput] = useState("");
  const [superiorSearch, setSuperiorSearch] = useState("");
  const [superiorOpened, setSuperiorOpened] = useState(false);

  const [loadTitles, titles] = useLazyGetAllShowTitlesQuery();
  const [loadChargings, chargings] = useLazyGetAllOneRdfQuery();
  const [loadTeams, teams] = useLazyGetAllShowTeamsQuery();
  const [loadSchedules, schedules] = useLazyGetAllShowSchedulesQuery();
  const [loadJobLevels, jobLevels] = useLazyGetAllJobLevelsQuery();
  const jobBands = useGetAllJobbandsQuery();
  const superiors = useGetSuperiorOptionsQuery(
    { search: superiorSearch },
    { skip: !superiorOpened },
  );
  const [updateItem, { isLoading: isSaving }] =
    useUpdatePositionSetupItemMutation();

  useEffect(() => {
    const timer = setTimeout(() => setSuperiorSearch(superiorInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [superiorInput]);

  const isNewRow = item.action === "NEW";
  const setField = (field) => (value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const headcount = Number(form.headcount);
  const headcountIsValid =
    form.headcount !== "" && Number.isInteger(headcount) && headcount >= 0;
  // Agency positions have no charging: it can stay empty there, but an existing one can't be cleared.
  const chargingRequired = Boolean(item.charging);
  const isComplete =
    form.title &&
    (form.charging || !chargingRequired) &&
    form.team &&
    form.jobBand &&
    headcountIsValid;

  const getChanges = () => {
    const before = toForm(item);
    const changes = {};
    const compareId = (field, key) => {
      const value = form[field]?.id ?? null;
      if (value !== (before[field]?.id ?? null)) changes[key] = value;
    };
    // The row has no title id, only the name, which the API also accepts.
    if (form.title.name !== before.title?.name) changes.title = form.title.name;
    compareId("charging", "charging_id");
    compareId("team", "team_id");
    compareId("schedule", "schedule_id");
    compareId("jobLevel", "job_level_id");
    compareId("jobBand", "job_band_id");
    compareId("superior", "superior_employee_id");
    if (headcount !== Number(before.headcount)) changes.headcount = headcount;
    if (form.remove !== before.remove) changes.remove = form.remove;
    return changes;
  };

  const handleClose = (event, reason) => {
    // A click outside must not throw away what was entered; use Cancel (or Esc).
    if (reason === "backdropClick") return;
    if (!isSaving) onClose();
  };

  const handleSave = async () => {
    const body = getChanges();
    if (Object.keys(body).length === 0) {
      onClose();
      return;
    }
    try {
      await updateItem({ year, id: item.id, body }).unwrap();
      enqueueSnackbar("Position updated!", {
        variant: "success",
        autoHideDuration: 2000,
      });
      onClose();
    } catch (error) {
      enqueueSnackbar(getErrorMessage(error), {
        variant: "error",
        autoHideDuration: 3000,
      });
    }
  };

  const renderSelect = ({
    field,
    label,
    query,
    load,
    getLabel = (option) => option.name ?? "",
    getKey = (option) => option.id,
    required = false,
    ...props
  }) => (
    <Autocomplete
      size="small"
      options={withCurrent(toList(query.data), form[field])}
      value={form[field]}
      onChange={(event, value) => setField(field)(value)}
      onOpen={() => load?.(undefined, true)}
      loading={query.isFetching}
      disabled={isSaving}
      getOptionLabel={getLabel}
      getOptionKey={getKey}
      isOptionEqualToValue={(option, value) => getKey(option) === getKey(value)}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required={required}
          error={required && !form[field]}
        />
      )}
      {...props}
    />
  );

  return (
    <Dialog
      open
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: "10px" } }}>
      <DialogTitle sx={{ color: "var(--accent-on-bg)", fontWeight: 700, fontSize: "1rem" }}>
        Edit {[item.code, item.title].filter(Boolean).join(" – ")}
      </DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
            pt: 1,
          }}>
          {renderSelect({
            field: "title",
            label: "Title",
            query: titles,
            load: loadTitles,
            getKey: (option) => option.name,
            required: true,
          })}
          {renderSelect({
            field: "charging",
            label: "Charging",
            query: chargings,
            load: loadChargings,
            required: chargingRequired,
          })}
          {renderSelect({
            field: "team",
            label: "Team",
            query: teams,
            load: loadTeams,
            required: true,
          })}
          {renderSelect({
            field: "schedule",
            label: "Schedule",
            query: schedules,
            load: loadSchedules,
            getLabel: (option) => option.label ?? option.name ?? "",
          })}
          {renderSelect({
            field: "jobLevel",
            label: "Job level",
            query: jobLevels,
            load: loadJobLevels,
            getLabel: (option) => option.label ?? option.name ?? "",
          })}
          <TextField
            label="Job rate"
            size="small"
            value={formatRate(form.jobLevel)}
            disabled
          />
          {renderSelect({
            field: "jobBand",
            label: "Job Band",
            query: jobBands,
            required: true,
          })}
          <TextField
            label="Headcount"
            type="number"
            size="small"
            required
            value={form.headcount}
            onChange={(event) => setField("headcount")(event.target.value)}
            error={!headcountIsValid}
            disabled={isSaving}
            inputProps={{ min: 0, step: 1 }}
          />
          {renderSelect({
            field: "superior",
            label: "Superior",
            sx: { gridColumn: "1 / -1" },
            query: superiors,
            getLabel: (option) => option.full_name ?? option.name ?? "",
            onOpen: () => setSuperiorOpened(true),
            filterOptions: (options) => options, // searched on the server
            onInputChange: (event, value, reason) =>
              setSuperiorInput(reason === "input" ? value : ""),
          })}
          <FormControlLabel
            sx={{ gridColumn: "1 / -1" }}
            control={
              <Switch
                checked={form.remove}
                onChange={(event) => setField("remove")(event.target.checked)}
                disabled={isSaving}
              />
            }
            label={
              isNewRow
                ? "Delete this new position from the setup"
                : "Remove this position"
            }
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={isSaving}
          sx={{ color: "var(--accent-on-bg)", fontWeight: 600 }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={isSaving || !isComplete}
          startIcon={
            isSaving ? (
              <CircularProgress size={16} sx={{ color: "white" }} />
            ) : null
          }
          sx={{
            backgroundColor: "var(--palette-primary)",
            fontWeight: 600,
            "&:hover": { backgroundColor: "var(--palette-primary-dark)" },
          }}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PositionSetupEditDialog;
