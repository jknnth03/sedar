import { FormSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useCallback, useState, useRef } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  IconButton,
  TextField,
  Typography,
  createFilterOptions,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { useSnackbar } from "notistack";
import { useGetAllPositionsQuery } from "../../../features/api/masterlist/positionsApi";
import { useGetAllJobbandsQuery } from "../../../features/api/masterlist/jobbandsApi";
import AssessmentTemplateSection from "./AssessmentTemplateSection";
import {
  countRows,
  getErrorMessage,
  newSection,
  sectionHasError,
  toForm,
  toSectionsPayload,
} from "./assessmentTemplateUtils";

const headingSx = {
  color: "var(--accent-on-bg)",
  fontWeight: 700,
  fontSize: "12px",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};
const fullRowSx = { gridColumn: "1 / -1" };
const requiredLabelSx = { "& .MuiFormLabel-asterisk": { color: "#d32f2f" } };
const chipSx = {
  backgroundColor: "var(--palette-primary)",
  color: "white",
  fontWeight: 600,
};
const navyButtonSx = {
  backgroundColor: "var(--palette-primary)",
  fontWeight: 600,
  "&:hover": { backgroundColor: "color-mix(in srgb, var(--palette-primary) 85%, black)" },
};

const plural = (count, word) => `${word}${count === 1 ? "" : "s"}`;

const Detail = ({ label, children }) => (
  <Box>
    <Typography
      sx={{ fontSize: "0.6875rem", fontWeight: 700, color: "#4b5563" }}>
      {label}
    </Typography>
    <Typography
      component="div"
      sx={{ fontSize: "14.5px", mt: 0.5, overflowWrap: "anywhere" }}>
      {children || "—"}
    </Typography>
  </Box>
);

// Many positions share a name, so the chip shows the code too (CASHIER · PO-0121).
const positionLabel = (position) =>
  position.code ? `${position.name} · ${position.code}` : position.name;

// Many positions share a name, so the code, charging and team are shown and searched too.
const filterPositions = createFilterOptions({
  stringify: (option) => `${option.name} ${option.details}`,
});

const PositionsField = ({ value, onChange, error, disabled }) => {
  const [isOpened, setIsOpened] = useState(false);
  const { data, isFetching } = useGetAllPositionsQuery(undefined, {
    skip: !isOpened,
  });
  const options = (data?.result ?? []).map((position) => ({
    id: position.id,
    name: position.title?.name ?? "",
    code: position.code ?? "",
    details: [position.code, position.charging?.name, position.team]
      .filter(Boolean)
      .join(" · "),
  }));

  return (
    <Autocomplete
      multiple
      options={options}
      value={value}
      onChange={(event, positions) => onChange(positions)}
      onOpen={() => setIsOpened(true)}
      loading={isFetching}
      disabled={disabled}
      filterOptions={filterPositions}
      getOptionLabel={(option) => option.name}
      // One template = one title: once a position is picked, other titles are greyed out.
      getOptionDisabled={(option) =>
        value.length > 0 && option.name !== value[0].name
      }
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      renderOption={({ key, ...props }, option) => (
        <li key={key} {...props}>
          <Box>
            <Typography sx={{ fontSize: "14px" }}>{option.name}</Typography>
            <Typography sx={{ fontSize: "12px", color: "#6b7280" }}>
              {option.details}
            </Typography>
          </Box>
        </li>
      )}
      renderTags={(positions, getTagProps) =>
        positions.map((position, index) => {
          const { key, ...tagProps } = getTagProps({ index });
          return (
            <Chip
              key={key}
              {...tagProps}
              size="small"
              label={positionLabel(position)}
              title={position.details}
              sx={{
                ...chipSx,
                "& .MuiChip-deleteIcon": {
                  color: "rgba(255, 255, 255, 0.7)",
                  "&:hover": { color: "white" },
                },
              }}
            />
          );
        })
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label="Position"
          required
          error={error}
          sx={requiredLabelSx}
        />
      )}
    />
  );
};

const JobBandField = ({ value, onChange, error, disabled }) => {
  const [isOpened, setIsOpened] = useState(false);
  const { data, isFetching } = useGetAllJobbandsQuery(undefined, {
    skip: !isOpened,
  });

  return (
    <Autocomplete
      options={data?.result ?? (value ? [value] : [])}
      value={value}
      onChange={(event, jobBand) => onChange(jobBand)}
      onOpen={() => setIsOpened(true)}
      loading={isFetching}
      disabled={disabled}
      getOptionLabel={(option) => option.name ?? ""}
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Job Band"
          required
          error={error}
          sx={requiredLabelSx}
        />
      )}
    />
  );
};

// Mounts after the template is loaded and keeps its own copy, so a refetch never overwrites what was typed.
const TemplateBody = ({
  config,
  template,
  mode,
  canEdit,
  setMode,
  onSave,
  onClose,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const { type, phase, target, countBy, childLabel, ratingScale } = config;
  const { hasSections = true, titleSetsWeight = false } = config;
  const [form, setForm] = useState(() => toForm(template, ratingScale));
  const [showErrors, setShowErrors] = useState(false);
  const detailsRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);

  const readOnly = mode === "view";
  const { sections } = form;
  const note = config.note ?? config.jobBandNotes?.[form.jobBand?.id];

  const setField = (field) => (value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const updateSection = useCallback(
    (key, getSection) =>
      setForm((prev) => ({
        ...prev,
        sections: prev.sections.map((section) =>
          section.key === key ? getSection(section) : section,
        ),
      })),
    [],
  );

  const removeSection = useCallback(
    (key) =>
      setForm((prev) => ({
        ...prev,
        sections: prev.sections.filter((section) => section.key !== key),
      })),
    [],
  );

  const addSection = () => {
    const added = newSection();
    setForm((prev) => ({ ...prev, sections: [...prev.sections, added] }));
  };

  const nameMissing = !form.name.trim();
  const positionMissing = target === "positions" && !form.positions.length;
  const jobBandMissing = target === "jobBand" && !form.jobBand;

  const getProblem = () => {
    if (nameMissing) return "Template name is required";
    if (positionMissing) return "Please select at least one position";
    if (jobBandMissing) return "Job Band is required";
    if (hasSections && !sections.length)
      return "Please add at least one section";
    if (sections.some(sectionHasError))
      return "Please fill in the section titles and items marked in red";
    return null;
  };

  const handleSave = async () => {
    const problem = getProblem();
    if (problem) {
      setShowErrors(true);
      // A closed section would hide its red fields.
      setForm((prev) => ({
        ...prev,
        sections: prev.sections.map((section) =>
          sectionHasError(section) ? { ...section, isOpen: true } : section,
        ),
      }));
      if (nameMissing || positionMissing || jobBandMissing)
        detailsRef.current.scrollIntoView({ behavior: "smooth" });
      enqueueSnackbar(problem, { variant: "error" });
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        name: form.name,
        type,
        phase,
        description: form.description,
        ...(target === "positions" && {
          position_ids: form.positions.map((position) => position.id),
        }),
        ...(target === "jobBand" && { job_band_id: form.jobBand.id }),
        rating_scale: form.ratingScale,
        sections: toSectionsPayload(sections),
      });
      enqueueSnackbar(
        `Template ${mode === "create" ? "created" : "updated"} successfully!`,
        { variant: "success" },
      );
      onClose();
    } catch (error) {
      enqueueSnackbar(getErrorMessage(error), { variant: "error" });
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (mode === "create") {
      onClose();
      return;
    }
    setForm(toForm(template, ratingScale));
    setShowErrors(false);
    setMode("view");
  };

  const rowCount = sections.reduce(
    (total, section) => total + countRows(section, countBy),
    0,
  );

  return (
    <>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          p: 2.5,
          backgroundColor: "#f6f7f9",
        }}>
        <Typography ref={detailsRef} sx={{ ...headingSx, lineHeight: "32px" }}>
          Details
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: hasSections ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)",
            },
            gap: 2,
            alignItems: "start",
            mt: 0.5,
            p: 2,
            backgroundColor: "white",
            border: "1px solid #d9dde5",
            borderRadius: "8px",
          }}>
          {readOnly ? (
            <>
              <Detail label="TEMPLATE NAME">{form.name}</Detail>
              {target === "positions" && (
                <Detail label="POSITION">
                  {form.positions.length > 0 && (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                      {form.positions.map((position) => (
                        <Chip
                          key={position.id}
                          size="small"
                          label={positionLabel(position)}
                          title={position.details}
                          sx={chipSx}
                        />
                      ))}
                    </Box>
                  )}
                </Detail>
              )}
              {target === "jobBand" && (
                <Detail label="JOB BAND">{form.jobBand?.name}</Detail>
              )}
              <Box sx={fullRowSx}>
                <Detail label="DESCRIPTION">{form.description}</Detail>
              </Box>
            </>
          ) : (
            <>
              <TextField
                name="name"
                label="Template Name"
                required
                fullWidth
                value={form.name}
                onChange={(event) => setField("name")(event.target.value)}
                error={showErrors && nameMissing}
                disabled={isSaving}
                sx={requiredLabelSx}
              />
              {target === "positions" && (
                <PositionsField
                  value={form.positions}
                  onChange={setField("positions")}
                  error={showErrors && positionMissing}
                  disabled={isSaving}
                />
              )}
              {target === "jobBand" && (
                <JobBandField
                  value={form.jobBand}
                  onChange={setField("jobBand")}
                  error={showErrors && jobBandMissing}
                  disabled={isSaving}
                />
              )}
              <TextField
                name="description"
                label="Description"
                fullWidth
                multiline
                minRows={2}
                value={form.description}
                onChange={(event) =>
                  setField("description")(event.target.value)
                }
                disabled={isSaving}
                sx={fullRowSx}
              />
            </>
          )}
          {note && (
            <Typography
              sx={{ ...fullRowSx, fontSize: "13px", color: "#6b7280" }}>
              {note}
            </Typography>
          )}
        </Box>

        {hasSections && (
          <Box sx={{ mt: 2.5 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                minHeight: "32px",
              }}>
              <Typography sx={headingSx}>Assessment sections</Typography>
              {!readOnly && sections.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={addSection}
                  disabled={isSaving}
                  sx={{
                    color: "var(--accent-on-bg)",
                    borderColor: "var(--accent-on-bg)",
                    backgroundColor: "white",
                    fontWeight: 600,
                    textTransform: "none",
                  }}>
                  Add section
                </Button>
              )}
            </Box>

            {sections.length === 0 && (
              <Box
                sx={{
                  mt: 1.5,
                  py: 6,
                  px: 2,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  backgroundColor: "white",
                  borderRadius: "8px",
                  border: `1px dashed ${showErrors ? "#d32f2f" : "#c4c8d0"}`,
                }}>
                <Typography sx={{ fontSize: "14px", color: "#6b7280" }}>
                  No sections yet
                </Typography>
                {!readOnly && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={addSection}
                    sx={{ ...navyButtonSx, textTransform: "none" }}>
                    Add section
                  </Button>
                )}
              </Box>
            )}

            {sections.map((section) => (
              <AssessmentTemplateSection
                key={section.key}
                section={section}
                readOnly={readOnly}
                disabled={isSaving}
                showErrors={showErrors}
                countBy={countBy}
                childLabel={childLabel}
                titleSetsWeight={titleSetsWeight}
                onChange={updateSection}
                onRemove={removeSection}
              />
            ))}
          </Box>
        )}
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          px: 2.5,
          py: 1.5,
          borderTop: "1px solid #e5e7eb",
        }}>
        <Typography sx={{ flex: 1, fontSize: "13px", color: "#6b7280" }}>
          {hasSections && (
            <>
              <b>{sections.length}</b> {plural(sections.length, "section")} ·{" "}
              <b>{rowCount}</b> {plural(rowCount, "row")} to rate
            </>
          )}
        </Typography>
        <Button
          onClick={readOnly ? onClose : handleCancel}
          disabled={isSaving}
          sx={{ color: "var(--accent-on-bg)", fontWeight: 600 }}>
          {readOnly ? "Close" : "Cancel"}
        </Button>
        {readOnly && canEdit && (
          <Button
            variant="contained"
            onClick={() => setMode("edit")}
            sx={navyButtonSx}>
            Edit
          </Button>
        )}
        {!readOnly && (
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={isSaving}
            startIcon={
              isSaving ? (
                <CircularProgress size={16} sx={{ color: "white" }} />
              ) : null
            }
            sx={{
              backgroundColor: "#4caf50",
              fontWeight: 600,
              "&:hover": { backgroundColor: "#43a047" },
            }}>
            {mode === "create" ? "Create" : "Update"}
          </Button>
        )}
      </Box>
    </>
  );
};

// One form for the CAT I, CAT II, PDP and Bi-Annual templates; `config` holds what differs.
const AssessmentTemplateDialog = ({
  open,
  config,
  selectedTemplate,
  templateQuery,
  onSave,
  onClose,
}) => {
  const [mode, setMode] = useState(selectedTemplate ? "view" : "create");
  const [isLoaded, setIsLoaded] = useState(!selectedTemplate);
  const template = templateQuery.currentData?.result;

  // Stays true afterwards, so a later background refetch can't close the form while someone is typing.
  if (!isLoaded && template && !templateQuery.isFetching) setIsLoaded(true);

  const handleClose = (event, reason) => {
    // A click outside must not throw away what was entered; use Cancel (or Esc).
    if (reason === "backdropClick" && mode !== "view") return;
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth={false}
      PaperProps={{
        sx: {
          ...(config.hasSections === false
            ? { maxWidth: "560px" }
            : { maxWidth: "880px", height: "min(820px, calc(100% - 64px))" }),
          borderRadius: "10px",
        },
      }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2.5,
          py: 1.5,
          borderBottom: "1px solid #e5e7eb",
        }}>
        <Typography
          component="h2"
          sx={{
            color: "var(--accent-on-bg)",
            fontWeight: 700,
            fontSize: "17px",
            textTransform: "uppercase",
          }}>
          {mode} {config.title} template
        </Typography>
        <IconButton onClick={onClose} aria-label="Close" size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      {isLoaded ? (
        <TemplateBody
          config={config}
          template={template}
          mode={mode}
          canEdit={!selectedTemplate?.deleted_at}
          setMode={setMode}
          onSave={onSave}
          onClose={onClose}
        />
      ) : (
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 3,
          }}>
          {templateQuery.isError ? (
            <Alert severity="error">This template could not be loaded.</Alert>
          ) : (
            <FormSkeleton fields={6} />
          )}
        </Box>
      )}
    </Dialog>
  );
};

export default AssessmentTemplateDialog;
