import { PreviewSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useFormContext,
} from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Close as CloseIcon,
  Edit as EditIcon,
  Remove as RemoveIcon,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useGetAllShowObjectivesQuery } from "../../../features/api/extras/objectivesApi";
import {
  useGetKpiFileForYearQuery,
  useLazyGetPositionKpisForYearQuery,
} from "../../../features/api/evaluation/kpiApi";
import { kpiModalStyles } from "./KpiModalStyles";
import {
  DETAIL_PAPER_SX,
  DetailHeader,
  FactGrid,
  FormFooter,
} from "../../../reusable-components/detail/DetailParts";

// Missing values come through as "N/A"; facts show a muted dash instead.
const clean = (value) => (value && value !== "N/A" ? value : "");

const NAVY = "rgb(33, 61, 112)";
const CHANGED = "#f05a1a";
const EXTRA_COLUMNS = [1, 2, 3];
const EMPTY_KPI = {
  objective_id: "",
  objective: "",
  distribution: "",
  deliverable: "",
  target: "",
  column_1: "",
  column_2: "",
  column_3: "",
  remarks: "",
};

let newRowCount = 0;
const newRowKey = () => `new-${(newRowCount += 1)}`;

const toFormRow = (kpi) => ({
  row_key: kpi.id ? `kpi-${kpi.id}` : newRowKey(),
  objective_id: kpi.objective_id ?? "",
  objective: kpi.objective_name || "",
  distribution:
    kpi.distribution_percentage != null
      ? String(kpi.distribution_percentage)
      : "",
  deliverable: kpi.deliverable || "",
  target: kpi.target_percentage != null ? String(kpi.target_percentage) : "",
  column_1: kpi.column_1 || "",
  column_2: kpi.column_2 || "",
  column_3: kpi.column_3 || "",
  remarks: kpi.remarks || "",
});

const showText = (value) =>
  value && String(value).trim() ? (
    value
  ) : (
    <Typography component="span" sx={{ color: "#9ca3af" }}>
      —
    </Typography>
  );

const headSx = {
  fontWeight: 600,
  fontSize: "13px",
  backgroundColor: "#f3f4f6",
  whiteSpace: "nowrap",
};
const cellSx = { fontSize: "13px", verticalAlign: "top", lineHeight: 1.45 };

// One KPI at a time: opened by the pencil or + ADD KPI.
const KpiEditDialog = ({
  open,
  index,
  total,
  initial,
  objectives,
  isLoadingObjectives,
  onCancel,
  onSave,
  onMove,
}) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: EMPTY_KPI });

  useEffect(() => {
    if (open) reset({ ...EMPTY_KPI, ...initial });
  }, [open, initial, reset]);

  const isNew = index === null;
  const distribution = parseFloat(watch("distribution")) || 0;

  const save = (move) =>
    handleSubmit((values) => {
      const objective = objectives.find(
        (item) => item.id === Number(values.objective_id),
      );
      onSave({ ...values, objective: objective?.name || values.objective });
      onMove(move);
    });

  const numberField = (name, label, rules, disabled = false) => (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field }) => (
        <TextField
          {...field}
          label={label}
          required
          fullWidth
          size="small"
          type="number"
          disabled={disabled}
          inputProps={{ step: "any", min: "0", max: "100" }}
          InputProps={{
            endAdornment: <InputAdornment position="end">%</InputAdornment>,
          }}
          error={!!errors[name]}
          helperText={errors[name]?.message}
        />
      )}
    />
  );

  const textField = (name, label, required, rows = 1) => (
    <Controller
      name={name}
      control={control}
      rules={{
        ...(required ? { required: `${label} is required` } : {}),
        maxLength: { value: 255, message: "Max 255 characters" },
      }}
      render={({ field }) => (
        <TextField
          {...field}
          value={field.value ?? ""}
          label={label}
          required={required}
          fullWidth
          size="small"
          multiline
          minRows={rows}
          maxRows={rows === 1 ? 3 : undefined}
          error={!!errors[name]}
          helperText={errors[name]?.message}
        />
      )}
    />
  );

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      fullWidth
      PaperProps={{ sx: { maxWidth: 720 } }}>
      <DialogTitle
        sx={{ display: "flex", alignItems: "center", gap: 1, pb: 1 }}>
        <Typography sx={{ fontWeight: 600, fontSize: "18px", flex: 1 }}>
          {isNew ? "ADD KPI" : `EDIT KPI ${index + 1}`}
        </Typography>
        {!isNew && total > 1 && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Tooltip title="Previous KPI">
              <span>
                <IconButton
                  size="small"
                  aria-label="Previous KPI"
                  disabled={index === 0}
                  onClick={save(-1)}>
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Typography sx={{ fontSize: "13px", color: "#6b7280" }}>
              {index + 1} of {total}
            </Typography>
            <Tooltip title="Next KPI">
              <span>
                <IconButton
                  size="small"
                  aria-label="Next KPI"
                  disabled={index === total - 1}
                  onClick={save(1)}>
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        )}
        <IconButton size="small" onClick={onCancel}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ px: 3 }}>
        <Box
          sx={{
            pt: 1,
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr 1fr", sm: "2fr 1fr 1fr" },
          }}>
          <Box sx={{ gridColumn: { xs: "1 / -1", sm: "auto" } }}>
            <Controller
              name="objective_id"
              control={control}
              rules={{ required: "Objective is required" }}
              render={({ field }) => (
                <FormControl
                  fullWidth
                  size="small"
                  required
                  error={!!errors.objective_id}>
                  <InputLabel>Objective</InputLabel>
                  <Select {...field} label="Objective">
                    {isLoadingObjectives && (
                      <MenuItem disabled>
                        <CircularProgress size={16} sx={{ mr: 1 }} />
                        Loading...
                      </MenuItem>
                    )}
                    {objectives.map((objective) => (
                      <MenuItem key={objective.id} value={objective.id}>
                        {objective.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.objective_id && (
                    <FormHelperText>
                      {errors.objective_id.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Box>
          <Box>
            {numberField("distribution", "Distribution", {
              required: "Required",
              min: { value: 0, message: "0 to 100" },
              max: { value: 100, message: "0 to 100" },
              onChange: (event) => {
                if (!parseFloat(event.target.value)) setValue("target", "");
              },
            })}
          </Box>
          <Box>
            {numberField(
              "target",
              "Target",
              {
                validate: (value) => {
                  if (!distribution) return true;
                  if (value === "" || value == null) return "Required";
                  if (parseFloat(value) > 100) return "Max 100";
                  return true;
                },
              },
              !distribution,
            )}
          </Box>
          <Box sx={{ gridColumn: "1 / -1" }}>
            {textField("deliverable", "Deliverable / KPI", true, 3)}
          </Box>
          {EXTRA_COLUMNS.map((column) => (
            <Box key={column} sx={{ gridColumn: "1 / -1" }}>
              {textField(`column_${column}`, String(column), false)}
            </Box>
          ))}
          <Box sx={{ gridColumn: "1 / -1" }}>
            {textField("remarks", "Remarks", false)}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button variant="outlined" color="inherit" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="contained" color="success" onClick={save(0)}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const KpiModal = ({
  open = false,
  onClose,
  onSave,
  selectedEntry = null,
  isLoading = false,
  positionKpisData = null,
  year,
}) => {
  const { control, reset, watch, handleSubmit } = useFormContext();
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: "kpis",
  });

  const [attachedFile, setAttachedFile] = useState(null);
  const [existingAttachmentUrl, setExistingAttachmentUrl] = useState(null);
  const [existingAttachmentFileName, setExistingAttachmentFileName] =
    useState(null);
  const [fileViewerOpen, setFileViewerOpen] = useState(false);
  const [fetchAttachment, setFetchAttachment] = useState(false);
  const [blobUrl, setBlobUrl] = useState(null);
  const [blobLoading, setBlobLoading] = useState(false);
  const [blobError, setBlobError] = useState(false);
  const fileInputRef = useRef(null);

  const [editing, setEditing] = useState(null); // { index } ; index null = new
  const [changedKeys, setChangedKeys] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [copiedFrom, setCopiedFrom] = useState(null);

  const yearData = positionKpisData?.result;
  const kpiYear = yearData?.year ?? year;
  const isPastYear = yearData?.editable === false;
  const isReadOnly = isPastYear;
  const copyFromYear = yearData?.copy_from_year ?? null;

  const { data: objectivesData, isLoading: isLoadingObjectives } =
    useGetAllShowObjectivesQuery({ status: "active" }, { skip: !open });
  const objectives = useMemo(
    () =>
      (objectivesData?.result?.data || []).map(({ id, name }) => ({
        id,
        name,
      })),
    [objectivesData],
  );

  const [fetchKpisForYear, { isFetching: isCopying }] =
    useLazyGetPositionKpisForYearQuery();

  const {
    data: attachmentData,
    isLoading: attachmentLoading,
    error: attachmentFetchError,
  } = useGetKpiFileForYearQuery(
    { positionId: selectedEntry?.id, year: kpiYear },
    {
      skip: !fetchAttachment || !selectedEntry?.id || !existingAttachmentUrl,
    },
  );

  useEffect(() => {
    if (!fileViewerOpen) {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        setBlobUrl(null);
      }
      setBlobError(false);
      return;
    }
    if (attachmentLoading) {
      setBlobLoading(true);
      return;
    }
    setBlobLoading(false);
    if (attachmentFetchError) {
      setBlobError(true);
      return;
    }
    if (attachmentData instanceof Blob) {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      setBlobUrl(URL.createObjectURL(attachmentData));
    }
  }, [fileViewerOpen, attachmentData, attachmentLoading, attachmentFetchError]);

  // Load the year's KPIs into the form.
  useEffect(() => {
    if (!open || !yearData) return;
    reset({ kpis: (yearData.kpis || []).map(toFormRow) });
    setExistingAttachmentUrl(yearData.kpi_download_url || null);
    setExistingAttachmentFileName(yearData.kpi_attachment_file_name || null);
    setAttachedFile(null);
    setChangedKeys([]);
    setIsDirty(false);
    setCopiedFrom(null);
    setEditing(null);
  }, [open, yearData, reset]);

  const watchedKpis = watch("kpis") || [];
  const totalDistribution = watchedKpis.reduce(
    (sum, kpi) => sum + (parseFloat(kpi?.distribution) || 0),
    0,
  );
  const isDistributionValid =
    totalDistribution <= 100.01 && totalDistribution >= 99.99;
  const canAdd = totalDistribution < 99.9;
  const canSubmit =
    (isDirty || !!attachedFile) && isDistributionValid && fields.length > 0;

  const markChanged = (rowKey) => {
    setChangedKeys((keys) =>
      keys.includes(rowKey) ? keys : [...keys, rowKey],
    );
    setIsDirty(true);
  };

  const handleEditSave = (values) => {
    if (editing.index === null) {
      const row = { ...values, row_key: newRowKey() };
      append(row);
      markChanged(row.row_key);
      return;
    }
    const current = watchedKpis[editing.index];
    const isSame = Object.keys(EMPTY_KPI).every(
      (key) => String(values[key] ?? "") === String(current[key] ?? ""),
    );
    if (isSame) return;
    update(editing.index, { ...values, row_key: current.row_key });
    markChanged(current.row_key);
  };

  const handleEditMove = (step) => {
    if (!step) {
      setEditing(null);
      return;
    }
    setEditing(({ index }) => ({ index: index + step }));
  };

  const handleRemove = (index) => {
    remove(index);
    setIsDirty(true);
  };

  // Fills the list from an earlier year. Ids and the KPI file are not
  // copied; nothing is saved until UPDATE.
  const handleCopyFromYear = async () => {
    try {
      const response = await fetchKpisForYear({
        positionId: selectedEntry.id,
        year: copyFromYear,
      }).unwrap();
      const rows = (response?.result?.kpis || []).map((kpi) => ({
        ...toFormRow(kpi),
        row_key: newRowKey(),
      }));
      if (rows.length === 0) return;
      reset({ kpis: rows });
      setChangedKeys(rows.map((row) => row.row_key));
      setIsDirty(true);
      setCopiedFrom(copyFromYear);
    } catch {
      setCopiedFrom(null);
    }
  };

  const handleViewAttachment = () => {
    if (!existingAttachmentUrl) return;
    setBlobUrl(null);
    setBlobError(false);
    setBlobLoading(true);
    setFetchAttachment(true);
    setFileViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setFileViewerOpen(false);
    setFetchAttachment(false);
    setBlobLoading(false);
    setBlobError(false);
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      setBlobUrl(null);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) setAttachedFile(file);
    event.target.value = "";
  };

  const handleRemoveFile = () => setAttachedFile(null);

  const onSubmit = (data) => {
    onSave?.(
      {
        kpis: data.kpis.map((kpi) => ({
          objective_id: kpi.objective_id || null,
          distribution_percentage: parseFloat(kpi.distribution) || 0,
          deliverable: kpi.deliverable || "",
          target_percentage: parseFloat(kpi.target) || 0,
          remarks: kpi.remarks || "",
          column_1: kpi.column_1 || "",
          column_2: kpi.column_2 || "",
          column_3: kpi.column_3 || "",
        })),
        attachment: attachedFile || null,
      },
      "edit",
    );
  };

  const handleClose = () => {
    setEditing(null);
    setAttachedFile(null);
    setExistingAttachmentUrl(null);
    setExistingAttachmentFileName(null);
    setFetchAttachment(false);
    setFileViewerOpen(false);
    setBlobError(false);
    setBlobLoading(false);
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      setBlobUrl(null);
    }
    onClose();
  };

  const position = yearData?.position || {};
  const getPositionName = () =>
    position.title || selectedEntry?.title || selectedEntry?.name || "N/A";
  const getCharging = () =>
    position.charging || selectedEntry?.charging || "N/A";
  const getImmediateSuperior = () =>
    position.superior_name || selectedEntry?.superior_name || "N/A";

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getAttachmentFilename = () => {
    if (existingAttachmentFileName) return existingAttachmentFileName;
    if (!existingAttachmentUrl) return "Attachment";
    return existingAttachmentUrl.split("/").pop() || "Attachment";
  };

  const editInitial = useMemo(() => {
    if (!editing) return EMPTY_KPI;
    if (editing.index === null) return EMPTY_KPI;
    return watchedKpis[editing.index] || EMPTY_KPI;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  const hasRows = fields.length > 0;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType={["KPI setup", kpiYear].filter(Boolean).join(" · ")}
          title={[!isPastYear && "Edit", clean(getPositionName())]
            .filter(Boolean)
            .join(" · ")}
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        <DialogContent sx={{ px: 3, py: 2.5 }}>
          {isLoading && !positionKpisData ? (
            <Box sx={{ p: 1 }}>
              <Skeleton variant="rounded" height={90} sx={{ mb: 2 }} />
              <Skeleton variant="rounded" height={56} sx={{ mb: 2 }} />
              {[...Array(4)].map((_, index) => (
                <Skeleton key={index} variant="text" height={40} />
              ))}
            </Box>
          ) : (
            <>
              <FactGrid
                facts={[
                  { label: "POSITION", value: clean(getPositionName()) },
                  { label: "CHARGING", value: clean(getCharging()) },
                  {
                    label: "IMMEDIATE SUPERIOR",
                    value: clean(getImmediateSuperior()),
                  },
                ]}
              />
              <Box sx={{ mb: 2 }} />

              {isPastYear && (
                <Alert severity="info" sx={{ mb: 1.5 }}>
                  {kpiYear} is a past year. These KPIs are history and
                  can&apos;t be edited.
                </Alert>
              )}
              {copiedFrom && (
                <Alert severity="success" sx={{ mb: 1.5 }}>
                  Copied from {copiedFrom}. Review and save.
                </Alert>
              )}

              <Box
                sx={{
                  mb: 1.5,
                  border: "1.5px dashed #c8ccd4",
                  borderRadius: 2,
                  py: 1.5,
                  px: 2,
                  textAlign: "center",
                  backgroundColor: "#f9fafb",
                  cursor:
                    !isReadOnly && !existingAttachmentUrl
                      ? "pointer"
                      : "default",
                  display: "block",
                }}
                onClick={
                  !isReadOnly && !existingAttachmentUrl
                    ? () => fileInputRef.current?.click()
                    : undefined
                }>
                <input
                  ref={fileInputRef}
                  id="kpi-file-upload"
                  type="file"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                  disabled={isReadOnly}
                />

                {attachedFile ? (
                  <>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: "#22c55e", mb: 0.3 }}>
                      {attachedFile.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6b7280" }}>
                      {formatFileSize(attachedFile.size)}
                      {!isReadOnly && " · Click to change"}
                    </Typography>
                    {!isReadOnly && (
                      <Box sx={{ mt: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile();
                          }}
                          sx={{ color: "error.main", p: 0.3 }}>
                          <CloseIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Box>
                    )}
                  </>
                ) : existingAttachmentUrl ? (
                  <>
                    <Typography
                      variant="body2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewAttachment();
                      }}
                      sx={{
                        fontWeight: 600,
                        color: "#1976d2",
                        mb: 0.3,
                        cursor: "pointer",
                        "&:hover": { textDecoration: "underline" },
                      }}>
                      {getAttachmentFilename()}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6b7280" }}>
                      {isReadOnly
                        ? "Click to view file"
                        : "Click to view file \u2022 Upload new file to replace"}
                    </Typography>
                    {!isReadOnly && (
                      <Box sx={{ mt: 0.5 }}>
                        <Button
                          size="small"
                          variant="text"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          sx={{
                            fontSize: "0.7rem",
                            color: "#6b7280",
                            p: 0,
                            minWidth: 0,
                            textTransform: "none",
                          }}>
                          Replace
                        </Button>
                      </Box>
                    )}
                  </>
                ) : (
                  <>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color: isReadOnly ? "#9ca3af" : "#374151",
                        mb: 0.3,
                      }}>
                      {isReadOnly ? "No attachment" : "Upload Attachment"}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#9ca3af" }}>
                      {isReadOnly
                        ? "No file was attached"
                        : "Click to browse files"}
                    </Typography>
                  </>
                )}
              </Box>

              {hasRows ? (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ ...headSx, width: 36 }}>#</TableCell>
                        <TableCell sx={{ ...headSx, width: "13%" }}>
                          Objective
                        </TableCell>
                        <TableCell sx={headSx}>Deliverable / KPI</TableCell>
                        <TableCell align="right" sx={{ ...headSx, width: 70 }}>
                          Dist. %
                        </TableCell>
                        <TableCell align="right" sx={{ ...headSx, width: 80 }}>
                          Target %
                        </TableCell>
                        {EXTRA_COLUMNS.map((column) => (
                          <TableCell
                            key={column}
                            sx={{ ...headSx, width: "10%" }}>
                            {column}
                          </TableCell>
                        ))}
                        <TableCell sx={{ ...headSx, width: "12%" }}>
                          Remarks
                        </TableCell>
                        {!isReadOnly && (
                          <TableCell sx={{ ...headSx, width: 84 }} />
                        )}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {fields.map((field, index) => {
                        const kpi = watchedKpis[index] || field;
                        const isChanged = changedKeys.includes(kpi.row_key);
                        return (
                          <TableRow key={field.id} hover>
                            <TableCell
                              sx={{
                                ...cellSx,
                                color: "#6b7280",
                                boxShadow: isChanged
                                  ? `inset 3px 0 0 ${CHANGED}`
                                  : "none",
                              }}>
                              {index + 1}
                            </TableCell>
                            <TableCell sx={cellSx}>
                              {showText(kpi.objective)}
                            </TableCell>
                            <TableCell sx={cellSx}>
                              {showText(kpi.deliverable)}
                            </TableCell>
                            <TableCell align="right" sx={cellSx}>
                              {showText(kpi.distribution)}
                            </TableCell>
                            <TableCell align="right" sx={cellSx}>
                              {showText(kpi.target)}
                            </TableCell>
                            {EXTRA_COLUMNS.map((column) => (
                              <TableCell key={column} sx={cellSx}>
                                {showText(kpi[`column_${column}`])}
                              </TableCell>
                            ))}
                            <TableCell sx={cellSx}>
                              {showText(kpi.remarks)}
                            </TableCell>
                            {!isReadOnly && (
                              <TableCell
                                sx={{ ...cellSx, whiteSpace: "nowrap" }}>
                                <Tooltip title="Edit KPI">
                                  <IconButton
                                    size="small"
                                    aria-label="Edit KPI"
                                    onClick={() => setEditing({ index })}
                                    sx={{ color: "var(--accent-on-bg)" }}>
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Remove KPI">
                                  <IconButton
                                    size="small"
                                    aria-label="Remove KPI"
                                    color="error"
                                    onClick={() => handleRemove(index)}>
                                    <RemoveIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            )}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  <Box
                    sx={{
                      mt: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 2,
                    }}>
                    {isReadOnly ? (
                      <span />
                    ) : (
                      <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        disabled={!canAdd}
                        onClick={() => setEditing({ index: null })}
                        sx={{ color: "var(--accent-on-bg)", borderColor: NAVY }}>
                        Add KPI
                      </Button>
                    )}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                        Total Distribution:{" "}
                        {Number(totalDistribution.toFixed(2))}%
                      </Typography>
                      <Box
                        component="span"
                        sx={{
                          ...kpiModalStyles.distributionStatus(
                            isDistributionValid,
                          ),
                          fontFamily: "Roboto, Helvetica, Arial, sans-serif",
                          fontSize: "13px",
                        }}>
                        {isDistributionValid ? "✓ Valid" : "Must be 100%"}
                      </Box>
                    </Box>
                  </Box>
                </form>
              ) : (
                <Box
                  sx={{
                    border: "2px dashed #d5dae2",
                    borderRadius: 2,
                    py: 4,
                    textAlign: "center",
                    color: "#6b7280",
                  }}>
                  <Typography sx={{ fontSize: "14px" }}>
                    No KPIs for {kpiYear} yet.
                  </Typography>
                  {!isReadOnly && (
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1.5,
                        justifyContent: "center",
                        mt: 1.5,
                      }}>
                      {copyFromYear && (
                        <Button
                          variant="contained"
                          onClick={handleCopyFromYear}
                          disabled={isCopying}
                          startIcon={
                            isCopying ? <CircularProgress size={14} /> : null
                          }
                          sx={{ backgroundColor: NAVY }}>
                          Copy from {copyFromYear}
                        </Button>
                      )}
                      <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={() => setEditing({ index: null })}
                        sx={{ color: "var(--accent-on-bg)", borderColor: NAVY }}>
                        Add KPI
                      </Button>
                    </Box>
                  )}
                </Box>
              )}
            </>
          )}
        </DialogContent>
        {/* A past year is history: no footer, the X closes it. */}
        {!isPastYear && (
          <FormFooter
            reasonText={
              hasRows && !isDistributionValid ? "Total must be 100%" : ""
            }
            onCancel={handleClose}
            onSubmit={handleSubmit(onSubmit)}
            submitLabel="Save"
            submitIcon={<EditIcon />}
            isSubmitting={isLoading}
            submitDisabled={!canSubmit}
          />
        )}
      </Dialog>

      <KpiEditDialog
        open={!!editing}
        index={editing?.index ?? null}
        total={fields.length}
        initial={editInitial}
        objectives={objectives}
        isLoadingObjectives={isLoadingObjectives}
        onCancel={() => setEditing(null)}
        onSave={handleEditSave}
        onMove={handleEditMove}
      />

      <Dialog
        open={fileViewerOpen}
        onClose={handleCloseViewer}
        maxWidth={false}
        PaperProps={{
          sx: {
            width: { xs: "96vw", md: "77vw" },
            height: "92vh",
            maxWidth: { xs: "96vw", md: "80vw" },
            m: { xs: 1, md: 4 },
            maxHeight: "92vh",
            borderRadius: 2,
          },
        }}>
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid",
            borderColor: "divider",
            py: 1.5,
            backgroundColor: "var(--bg-subtle)",
          }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem" }}>
            {getAttachmentFilename()}
          </Typography>
          <IconButton
            aria-label="Close"
            size="small"
            onClick={handleCloseViewer}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, height: "100%", overflow: "hidden" }}>
          {blobLoading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              flexDirection="column"
              gap={2}>
              <PreviewSkeleton height={360} />
            </Box>
          ) : blobError ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              flexDirection="column"
              gap={1}>
              <Typography variant="h6" color="error">
                Error loading attachment
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Unable to load the file. Please try again.
              </Typography>
            </Box>
          ) : blobUrl ? (
            <iframe
              src={blobUrl}
              width="100%"
              height="100%"
              style={{ border: "none" }}
              title="KPI Attachment"
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </LocalizationProvider>
  );
};

KpiModal.displayName = "KpiModal";

export default KpiModal;
