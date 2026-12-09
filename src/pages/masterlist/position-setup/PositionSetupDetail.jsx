import { statusChipColors } from "../../../styles/statusChip";
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  Autocomplete,
  Typography,
  IconButton,
  Button,
  Box,
  Chip,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  CircularProgress,
  Alert,
  Tooltip,
  TextField,
  InputAdornment,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import HistoryIcon from "@mui/icons-material/History";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { useSnackbar } from "notistack";
import {
  useGetPositionSetupQuery,
  useGetPositionSetupLogsQuery,
  useExportPositionSetupMutation,
  useFinalizePositionSetupMutation,
  useUnfinalizePositionSetupMutation,
  useApplyPositionSetupMutation,
  useDeletePositionSetupMutation,
} from "../../../features/api/masterlist/positionSetupApi";
import { useGetAllOneRdfQuery } from "../../../features/api/masterlist/realonerdfApi";
import { useGetAllJobLevelsQuery } from "../../../features/api/masterlist/joblevelsApi";
import PositionSetupFileDialog from "./PositionSetupFileDialog";
import PositionSetupEditDialog from "./PositionSetupEditDialog";
import CustomTablePagination from "../../../reusable-components/table-pagination/CustomTablePagination";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";
import { styles } from "../../forms/manpowerform/formSubmissionStyles";
import {
  formatDate,
  formatDateTime,
  getApplyReminderText,
  getErrorMessage,
  getPersonName,
  getResult,
  SETUP_STATUS_CHIP,
} from "./positionSetupUtils";

const primaryButtonSx = {
  backgroundColor: "var(--palette-primary)",
  fontWeight: 600,
  "&:hover": { backgroundColor: "var(--palette-primary-dark)" },
};

const outlinedButtonSx = {
  height: "36px",
  borderRadius: "8px",
  borderColor: "var(--border-color)",
  color: "var(--accent-on-bg)",
  fontSize: "0.75rem",
  fontWeight: 600,
  letterSpacing: "0.5px",
  whiteSpace: "nowrap",
  backgroundColor: "var(--bg-paper)",
  "&:hover": {
    borderColor: "var(--accent-on-bg)",
    backgroundColor: "var(--bg-subtle)",
  },
};

const APPLY_DISABLED_TEXT = {
  NOT_FINAL: "Finalize the setup first before applying it.",
};

const ACTION_OPTIONS = ["NEW", "CHANGED", "REMOVED"].map((name) => ({
  id: name,
  name,
}));

const ACTION_CHIP = {
  NEW: statusChipColors("#1e7a3c"),
  CHANGED: statusChipColors("#8a6100"),
  REMOVED: statusChipColors("#d32f2f"),
  REMOVE: statusChipColors("#d32f2f"),
};

const columns = [
  { id: "code", label: "CODE", minWidth: 100 },
  { id: "title", label: "TITLE", minWidth: 200 },
  { id: "charging", label: "CHARGING", minWidth: 150 },
  { id: "team", label: "TEAM", minWidth: 120 },
  { id: "schedule", label: "SCHEDULE", minWidth: 110 },
  { id: "job_level", label: "JOB LEVEL", minWidth: 160 },
  { id: "job_band", label: "JOB BAND", minWidth: 120 },
  { id: "headcount", label: "HEADCOUNT", align: "right", minWidth: 110 },
  { id: "superior", label: "SUPERIOR", minWidth: 150 },
  { id: "actions", label: "", align: "center", minWidth: 56 },
];

// Keeps the Edit button visible when the table is wider than the dialog.
const pinnedCellSx = {
  position: "sticky",
  right: 0,
  zIndex: 1,
  backgroundColor: "var(--bg-paper)",
};

const emptyRowSx = {
  borderBottom: "none",
  "&:hover": {
    backgroundColor: "transparent !important",
    cursor: "default !important",
  },
};

const emptyCellSx = {
  ...styles.noDataContainer,
  borderBottom: "none",
  "&:hover": {
    backgroundColor: "transparent !important",
  },
};

const toText = (entry) => {
  if (entry === null || entry === undefined) return "";
  if (typeof entry === "string" || typeof entry === "number") {
    return String(entry);
  }
  if (typeof entry === "object") {
    if (entry.code && (entry.title || entry.name)) {
      return `${entry.code} – ${entry.title ?? entry.name}`;
    }
    return (
      entry.message ??
      entry.reason ??
      entry.title ??
      entry.name ??
      entry.code ??
      JSON.stringify(entry)
    );
  }
  return String(entry);
};

const isBlank = (value) =>
  value === null || value === undefined || value === "";

// The "Removed" switch is logged as No → Yes, and Yes → No when it is switched back.
const getLogAction = ({ field, to }) =>
  field === "Removed" && to === "No" ? "Restored" : (field ?? "—");

// "PO-0001 KITCHEN SUPERVISOR · 3 → 4"; only "to" when there was no old value; "Added" has neither.
const getLogDetails = ({ field, position, from, to }) => {
  const positionText = [position?.code, position?.title]
    .filter(Boolean)
    .join(" ");
  // "Removed" / "Restored" already says it; no "No → Yes".
  if (field === "Removed") return positionText;
  let change = "";
  if (!isBlank(from)) {
    change = `${toText(from)} → ${isBlank(to) ? "—" : toText(to)}`;
  } else if (!isBlank(to)) {
    change = toText(to);
  }
  return [positionText, change].filter(Boolean).join(" · ");
};

const toList = (value) => (Array.isArray(value) ? value : []);

const PositionSetupDetail = ({ open, year, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { enqueueSnackbar } = useSnackbar();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [importOpen, setImportOpen] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [logsPage, setLogsPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState(null);
  const [editItem, setEditItem] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState(null);
  const [chargingFilter, setChargingFilter] = useState(null);
  const [jobLevelFilter, setJobLevelFilter] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryParams = useMemo(
    () => ({
      year,
      page,
      per_page: rowsPerPage,
      search: search || undefined,
      action: actionFilter?.id,
      charging_id: chargingFilter?.id,
      job_level_id: jobLevelFilter?.id,
    }),
    [
      year,
      page,
      rowsPerPage,
      search,
      actionFilter,
      chargingFilter,
      jobLevelFilter,
    ],
  );

  const { data, isLoading, isFetching, error, refetch } =
    useGetPositionSetupQuery(queryParams, {
      refetchOnMountOrArgChange: true,
      skip: !open || !year,
    });

  const {
    data: logsData,
    isFetching: isLogsFetching,
    error: logsError,
  } = useGetPositionSetupLogsQuery(
    { year, page: logsPage },
    { skip: !open || !year || !logsOpen },
  );

  // The filters list every charging / job level, not only those of the rows loaded so far.
  const chargings = useGetAllOneRdfQuery(undefined, { skip: !open });
  const jobLevels = useGetAllJobLevelsQuery(undefined, { skip: !open });

  const [exportSetup, { isLoading: isExporting }] =
    useExportPositionSetupMutation();
  const [finalizeSetup, { isLoading: isFinalizing }] =
    useFinalizePositionSetupMutation();
  const [unfinalizeSetup, { isLoading: isUnfinalizing }] =
    useUnfinalizePositionSetupMutation();
  const [applySetup, { isLoading: isApplying }] =
    useApplyPositionSetupMutation();
  const [deleteSetup, { isLoading: isDeleting }] =
    useDeletePositionSetupMutation();

  const isWorking = isFinalizing || isUnfinalizing || isApplying || isDeleting;

  const result = useMemo(() => getResult(data) ?? {}, [data]);
  const setup = result.setup ?? {};
  const items = useMemo(
    () => (Array.isArray(result.data) ? result.data : []),
    [result],
  );
  const totalCount = result.total ?? items.length;

  const flags = toList(result.flags);
  const notMrfReady = toList(result.not_mrf_ready);
  const willArchive = toList(result.apply_preview?.will_archive);
  const willRestore = toList(result.apply_preview?.will_restore);
  const hasNotices =
    flags.length > 0 ||
    notMrfReady.length > 0 ||
    willArchive.length > 0 ||
    willRestore.length > 0;

  const logs = useMemo(() => {
    const logResult = getResult(logsData);
    if (Array.isArray(logResult)) return logResult;
    if (Array.isArray(logResult?.data)) return logResult.data;
    if (Array.isArray(logResult?.logs)) return logResult.logs;
    return [];
  }, [logsData]);

  const logsLastPage = getResult(logsData)?.last_page ?? 1;

  const statusKey = String(setup.status || "").toUpperCase();
  const statusColors = SETUP_STATUS_CHIP[statusKey] || SETUP_STATUS_CHIP.DRAFT;
  const applyReminderText = getApplyReminderText(setup.apply_reminder);
  const applyDisabledText = setup.can_apply
    ? "Apply this setup to the live positions"
    : (APPLY_DISABLED_TEXT[setup.apply_disabled_reason] ??
      "This setup can't be applied right now.");

  const canEditRows = Boolean(setup.can_edit) && !setup.is_read_only;
  const hasActiveFilters = Boolean(
    searchInput || actionFilter || chargingFilter || jobLevelFilter,
  );

  const handleClose = () => {
    if (isWorking) return;
    onClose?.();
  };

  const handleImportSuccess = () => {
    setImportOpen(false);
    refetch();
  };

  const handleExport = async () => {
    try {
      await exportSetup(year).unwrap();
    } catch (exportError) {
      enqueueSnackbar(getErrorMessage(exportError, "Export failed."), {
        variant: "error",
        autoHideDuration: 2000,
      });
    }
  };

  const handlePageChange = useCallback((event, newPage) => {
    setPage(newPage + 1);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  }, []);

  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setActionFilter(null);
    setChargingFilter(null);
    setJobLevelFilter(null);
    setPage(1);
  };

  const actionConfig = {
    finalize: {
      title: `Finalize the ${year} Position Setup?`,
      body: "Once finalized, the setup can no longer be edited or imported over.",
      confirmLabel: "Finalize",
      run: () => finalizeSetup(year).unwrap(),
      successMessage: `${year} Position Setup finalized!`,
    },
    unfinalize: {
      title: `Unfinalize the ${year} Position Setup?`,
      body: "The setup goes back to DRAFT so it can be edited again.",
      confirmLabel: "Unfinalize",
      run: () => unfinalizeSetup(year).unwrap(),
      successMessage: `${year} Position Setup moved back to draft.`,
    },
    apply: {
      title: `Apply the ${year} Position Setup?`,
      body: "The live positions will be updated with the values from this setup.",
      confirmLabel: "Apply",
      run: () => applySetup(year).unwrap(),
      successMessage: `${year} Position Setup applied!`,
    },
    delete: {
      title: `Delete the ${year} Position Setup?`,
      body: "This cannot be undone.",
      confirmLabel: "Delete",
      run: () => deleteSetup(year).unwrap(),
      successMessage: `${year} Position Setup deleted.`,
    },
  };

  const handleConfirm = async () => {
    const config = actionConfig[confirmAction];
    if (!config) return;
    try {
      const response = await config.run();
      enqueueSnackbar(response?.message || config.successMessage, {
        variant: "success",
        autoHideDuration: 2000,
      });
      const wasDelete = confirmAction === "delete";
      setConfirmAction(null);
      if (wasDelete) {
        onClose?.();
      }
    } catch (actionError) {
      setConfirmAction(null);
      enqueueSnackbar(getErrorMessage(actionError), {
        variant: "error",
        autoHideDuration: 3000,
      });
    }
  };

  const infoItems = [
    { label: "POSITIONS", value: setup.items_count ?? 0 },
    { label: "HEADCOUNT", value: setup.headcount_total ?? 0 },
    {
      label: "CREATED BY",
      value: getPersonName(setup.created_by),
      sub: formatDate(setup.created_at),
    },
    {
      label: "FINALIZED BY",
      value: getPersonName(setup.finalized_by),
      sub: formatDate(setup.finalized_at),
    },
    {
      label: "APPLIED BY",
      value: getPersonName(setup.applied_by),
      sub: formatDate(setup.applied_at),
    },
  ];

  const renderActionChip = (item) => {
    const rawAction = item.action
      ? String(item.action).toUpperCase()
      : item.remove
        ? "REMOVE"
        : null;
    if (!rawAction) return null;
    const colors = ACTION_CHIP[rawAction] || {
      backgroundColor: "var(--bg-subtle)",
      color: "var(--accent-on-bg)",
    };
    return (
      <Chip
        label={rawAction}
        size="small"
        sx={{
          ml: 1,
          height: "20px",
          fontSize: "0.625rem",
          fontWeight: 700,
          ...colors,
        }}
      />
    );
  };

  const renderCell = (column, item) => {
    switch (column.id) {
      case "code":
        return <span style={styles.cellContentStyles}>{item.code}</span>;

      case "title":
        return (
          <>
            <span style={styles.cellContentStyles}>{item.title}</span>
            {renderActionChip(item)}
          </>
        );

      case "charging":
        return item.charging?.name ?? "—";

      case "team":
        return item.team?.name ?? "—";

      case "schedule":
        return item.schedule?.name ?? "—";

      case "job_level":
        return item.job_level?.label ?? "—";

      case "job_band":
        return item.job_band?.name ?? "—";

      case "headcount": {
        const changed =
          item.live_headcount !== undefined &&
          item.live_headcount !== null &&
          item.live_headcount !== item.headcount;
        return (
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <span>{item.headcount ?? 0}</span>
            {changed && (
              <Typography
                sx={{ fontSize: "0.6875rem", color: "text.secondary" }}>
                prev {item.live_headcount}
              </Typography>
            )}
          </Box>
        );
      }

      case "superior":
        return item.superior_employee?.name ?? "—";

      case "actions":
        return canEditRows ? (
          <Tooltip title="Edit" arrow>
            <IconButton
              size="small"
              onClick={() => setEditItem(item)}
              sx={{ color: "var(--accent-on-bg)" }}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : null;

      default:
        return null;
    }
  };

  const summaryGridSx = {
    display: "grid",
    gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(5, 1fr)",
    gap: 2,
    mb: 2,
    flexShrink: 0,
  };

  const renderSummary = () => {
    if (isLoading) {
      return (
        <Box sx={summaryGridSx}>
          {[...Array(5)].map((_, index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={62}
              animation="wave"
            />
          ))}
        </Box>
      );
    }

    return (
      <Box sx={summaryGridSx}>
        {infoItems.map((item) => (
          <Box
            key={item.label}
            sx={{
              border: "1px solid #e0e4eb",
              borderRadius: "8px",
              backgroundColor: "var(--bg-paper)",
              px: 2,
              py: 1,
              minWidth: 0,
            }}>
            <Typography
              sx={{
                fontSize: "0.6875rem",
                fontWeight: 600,
                color: "text.secondary",
                letterSpacing: "0.5px",
              }}>
              {item.label}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 1,
              }}>
              <Typography
                sx={{
                  fontSize: "1.125rem",
                  fontWeight: 700,
                  color: "var(--accent-on-bg)",
                }}>
                {item.value ?? "—"}
              </Typography>
              {item.sub && (
                <Typography
                  sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
                  {item.sub}
                </Typography>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    );
  };

  const renderNotices = () => {
    if (!hasNotices) return null;
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          mb: 1.5,
          maxHeight: 150,
          overflowY: "auto",
          flexShrink: 0,
        }}>
        {flags.length > 0 && (
          <Alert severity="warning" sx={{ borderRadius: "6px" }}>
            <strong>{flags.length} flag(s):</strong>{" "}
            {flags.map(toText).filter(Boolean).join(" • ")}
          </Alert>
        )}
        {notMrfReady.length > 0 && (
          <Alert severity="info" sx={{ borderRadius: "6px" }}>
            <strong>{notMrfReady.length} position(s) not MRF-ready:</strong>{" "}
            {notMrfReady.map(toText).filter(Boolean).join(" • ")}
          </Alert>
        )}
        {(willArchive.length > 0 || willRestore.length > 0) && (
          <Alert severity="info" sx={{ borderRadius: "6px" }}>
            <strong>On Apply:</strong>{" "}
            {willArchive.length > 0 && (
              <span>
                {willArchive.length} will be archived (
                {willArchive.map(toText).filter(Boolean).join(", ")})
              </span>
            )}
            {willArchive.length > 0 && willRestore.length > 0 && " • "}
            {willRestore.length > 0 && (
              <span>
                {willRestore.length} will be restored (
                {willRestore.map(toText).filter(Boolean).join(", ")})
              </span>
            )}
          </Alert>
        )}
      </Box>
    );
  };

  const renderFilter = ({
    label,
    query,
    options = toList(getResult(query?.data)),
    value,
    onChange,
    width,
  }) => (
    <Autocomplete
      size="small"
      options={options}
      value={value}
      onChange={(event, option) => {
        onChange(option);
        setPage(1);
      }}
      loading={Boolean(query?.isFetching)}
      getOptionLabel={(option) => option.label ?? option.name ?? ""}
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      renderInput={(params) => <TextField {...params} label={label} />}
      sx={{ width }}
    />
  );

  const renderFilters = () => (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 1,
        mb: 1.5,
        flexShrink: 0,
      }}>
      <TextField
        size="small"
        placeholder="Search code or title"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        sx={{ minWidth: 240 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />
      {renderFilter({
        label: "Charging",
        query: chargings,
        value: chargingFilter,
        onChange: setChargingFilter,
        width: 300,
      })}
      {renderFilter({
        label: "Job level",
        query: jobLevels,
        value: jobLevelFilter,
        onChange: setJobLevelFilter,
        width: 280,
      })}
      {renderFilter({
        label: "Action",
        options: ACTION_OPTIONS,
        value: actionFilter,
        onChange: setActionFilter,
        width: 180,
      })}
      {hasActiveFilters && (
        <Button
          onClick={handleClearFilters}
          sx={{ color: "var(--accent-on-bg)", fontWeight: 600 }}>
          Clear
        </Button>
      )}
    </Box>
  );

  const renderItemsTable = () => (
    <TableContainer
      sx={{
        flex: 1,
        minHeight: 0,
        overflow: "auto",
        backgroundColor: "var(--bg-paper)",
      }}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                key={column.id}
                align={column.align || "left"}
                sx={{
                  minWidth: column.minWidth,
                  borderBottom: "none",
                  ...(column.id === "actions" && {
                    ...pinnedCellSx,
                    zIndex: 3,
                  }),
                }}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {isFetching ? (
            [...Array(8)].map((_, index) => (
              <TableRow key={index}>
                {columns.map((column) => (
                  <TableCell key={column.id} align={column.align || "left"}>
                    <Skeleton animation="wave" height={30} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : items.length > 0 ? (
            items.map((item) => (
              <TableRow key={item.id}>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    align={column.align || "left"}
                    sx={{
                      fontWeight: 400,
                      ...(column.id === "actions" && pinnedCellSx),
                    }}>
                    {renderCell(column, item)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow sx={emptyRowSx}>
              <TableCell
                colSpan={columns.length}
                align="center"
                sx={emptyCellSx}>
                <NoDataFound
                  message=""
                  subMessage={
                    hasActiveFilters
                      ? "No positions match your filters"
                      : "No positions in this setup"
                  }
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderLogs = () => {
    if (isLogsFetching) {
      return [...Array(5)].map((_, index) => (
        <Skeleton key={index} animation="wave" height={40} />
      ));
    }
    if (logsError) {
      return (
        <NoDataFound
          message="Error loading data"
          subMessage={getErrorMessage(logsError, "Unknown error")}
        />
      );
    }
    if (logs.length === 0) {
      return <NoDataFound message="" subMessage="No changes logged yet" />;
    }
    return (
      <Table size="small">
        <TableHead>
          <TableRow>
            {["WHEN", "WHO", "ACTION", "DETAILS"].map((label) => (
              <TableCell
                key={label}
                sx={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "var(--accent-on-bg)",
                  backgroundColor: "var(--bg-subtle)",
                }}>
                {label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {logs.map((log, index) => (
            <TableRow key={log.id ?? index}>
              <TableCell sx={{ fontSize: "0.8125rem", whiteSpace: "nowrap" }}>
                {formatDateTime(log.at) ?? "—"}
              </TableCell>
              <TableCell sx={{ fontSize: "0.8125rem" }}>
                {getPersonName(log.user) ?? "—"}
              </TableCell>
              <TableCell sx={{ fontSize: "0.8125rem" }}>
                {getLogAction(log)}
              </TableCell>
              <TableCell sx={{ fontSize: "0.8125rem" }}>
                {getLogDetails(log) || "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  const canAct = !isLoading && !error;
  const activeConfig = confirmAction ? actionConfig[confirmAction] : null;

  const showApply = canAct && statusKey === "FINAL" && !setup.applied_at;
  const hasFooterActions =
    canAct &&
    (setup.can_delete ||
      setup.can_finalize ||
      setup.can_unfinalize ||
      showApply);

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="xl"
        PaperProps={{
          sx: {
            borderRadius: "10px",
            height: "90vh",
            maxHeight: "90vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          },
        }}>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
            pb: 1,
            flexShrink: 0,
          }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Typography
              className="header"
              sx={{
                ...styles.headerTitleText,
                ...(isMobile && styles.headerTitleTextMobile),
              }}>
              POSITION SETUP {year}
            </Typography>
            {canAct && (
              <Chip
                label={statusKey || "—"}
                size="small"
                sx={{
                  ...statusColors,
                  fontWeight: 700,
                  fontSize: "0.6875rem",
                  height: "22px",
                  borderRadius: "11px",
                  "& .MuiChip-label": { padding: "0 10px" },
                }}
              />
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
            }}>
            <Button
              variant="outlined"
              onClick={() => {
                setLogsPage(1);
                setLogsOpen(true);
              }}
              disabled={!canAct}
              startIcon={<HistoryIcon />}
              sx={outlinedButtonSx}>
              HISTORY
            </Button>

            <Button
              variant="outlined"
              onClick={handleExport}
              disabled={!canAct || isExporting}
              startIcon={
                isExporting ? (
                  <CircularProgress
                    size={16}
                    sx={{ color: "var(--accent-on-bg)" }}
                  />
                ) : (
                  <FileDownloadOutlinedIcon />
                )
              }
              sx={outlinedButtonSx}>
              EXPORT
            </Button>

            {canAct && setup.can_import && (
              <Button
                variant="outlined"
                onClick={() => setImportOpen(true)}
                startIcon={<FileUploadOutlinedIcon />}
                sx={outlinedButtonSx}>
                IMPORT
              </Button>
            )}

            <Divider orientation="vertical" flexItem sx={{ mx: 1.5 }} />
            <IconButton
              aria-label="Close"
              onClick={handleClose}
              disabled={isWorking}
              sx={{ color: "var(--accent-on-bg)" }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            pt: 1,
            pb: 0,
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}>
          {error ? (
            <NoDataFound
              message="Error loading data"
              subMessage={getErrorMessage(error, "Unknown error")}
            />
          ) : (
            <>
              {applyReminderText && (
                <Alert
                  severity="warning"
                  sx={{ mb: 1.5, borderRadius: "6px", flexShrink: 0 }}>
                  {applyReminderText}
                </Alert>
              )}

              {renderSummary()}
              {renderNotices()}
              {renderFilters()}
              {/* Pages are centered, away from Delete (left) and Finalize / Apply (right) below. */}
              <Box
                sx={{
                  flex: 1,
                  minHeight: 0,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  border: "1px solid #e0e4eb",
                  borderRadius: "8px",
                  mb: 2,
                }}>
                {renderItemsTable()}
                <CustomTablePagination
                  sx={{
                    // GeneralTable.scss forces it to the right with !important.
                    "& .MuiTablePagination-root": {
                      justifyContent: "center !important",
                      color: "var(--accent-on-bg)",
                    },
                  }}
                  count={totalCount}
                  page={Math.max(0, page - 1)}
                  rowsPerPage={rowsPerPage}
                  onPageChange={handlePageChange}
                  onRowsPerPageChange={handleRowsPerPageChange}
                />
              </Box>
            </>
          )}
        </DialogContent>

        {hasFooterActions && (
          <DialogActions
            sx={{
              px: 3,
              py: 1.5,
              gap: 2,
              flexShrink: 0,
              borderTop: "1px solid #e0e4eb",
              backgroundColor: "#f8f9fb",
            }}>
            {setup.can_delete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setConfirmAction("delete")}
                sx={{ ...outlinedButtonSx, color: "#d32f2f", mr: "auto" }}>
                DELETE
              </Button>
            )}

            {setup.can_unfinalize && (
              <Button
                variant="outlined"
                onClick={() => setConfirmAction("unfinalize")}
                sx={outlinedButtonSx}>
                UNFINALIZE
              </Button>
            )}

            {showApply && (
              <Tooltip title={applyDisabledText} arrow placement="top">
                <span>
                  <Button
                    variant="contained"
                    onClick={() => setConfirmAction("apply")}
                    disabled={!setup.can_apply}
                    sx={{
                      ...styles.createButton,
                      ...primaryButtonSx,
                      "&:disabled": {
                        backgroundColor: "var(--bg-subtle)",
                        color: "white",
                      },
                    }}>
                    APPLY
                  </Button>
                </span>
              </Tooltip>
            )}

            {setup.can_finalize && (
              <Button
                variant="contained"
                onClick={() => setConfirmAction("finalize")}
                sx={{ ...styles.createButton, ...primaryButtonSx }}>
                FINALIZE
              </Button>
            )}
          </DialogActions>
        )}
      </Dialog>

      {importOpen && (
        <PositionSetupFileDialog
          open={importOpen}
          mode="import"
          year={year}
          onClose={() => setImportOpen(false)}
          onSuccess={handleImportSuccess}
        />
      )}

      {editItem && (
        <PositionSetupEditDialog
          key={editItem.id}
          year={year}
          item={editItem}
          onClose={() => setEditItem(null)}
        />
      )}

      <Dialog
        open={logsOpen}
        onClose={() => setLogsOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: "10px" } }}>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "var(--accent-on-bg)",
            fontWeight: 700,
            fontSize: "1rem",
          }}>
          Change log – {year}
          <IconButton
            onClick={() => setLogsOpen(false)}
            size="small"
            sx={{ color: "var(--accent-on-bg)" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ maxHeight: "60vh" }}>{renderLogs()}</DialogContent>
        {logsLastPage > 1 && (
          <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
            <Pagination
              count={logsLastPage}
              page={logsPage}
              onChange={(event, value) => setLogsPage(value)}
              size="small"
            />
          </DialogActions>
        )}
      </Dialog>

      <Dialog
        open={Boolean(activeConfig)}
        onClose={() => !isWorking && setConfirmAction(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: "10px" } }}>
        <DialogTitle
          sx={{
            color: "var(--accent-on-bg)",
            fontWeight: 700,
            fontSize: "1rem",
          }}>
          {activeConfig?.title}
        </DialogTitle>
        <DialogContent>
          <Typography
            sx={{ fontSize: "0.875rem", color: "#3c4858", lineHeight: 1.6 }}>
            {activeConfig?.body}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setConfirmAction(null)}
            disabled={isWorking}
            sx={{ color: "var(--accent-on-bg)", fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirm}
            disabled={isWorking}
            color={confirmAction === "delete" ? "error" : "primary"}
            startIcon={
              isWorking ? (
                <CircularProgress size={16} sx={{ color: "white" }} />
              ) : null
            }
            sx={
              confirmAction === "delete" ? { fontWeight: 600 } : primaryButtonSx
            }>
            {activeConfig?.confirmLabel}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PositionSetupDetail;
