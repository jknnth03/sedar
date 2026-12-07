import React, { useState, useMemo, useCallback } from "react";
import {
  Typography,
  IconButton,
  Button,
  Box,
  Tooltip,
  Alert,
  CircularProgress,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { useSnackbar } from "notistack";
import {
  useGetPositionSetupsQuery,
  useExportCurrentPositionsMutation,
} from "../../../features/api/masterlist/positionSetupApi";
import PositionSetupTable from "./PositionSetupTable";
import PositionSetupFileDialog from "./PositionSetupFileDialog";
import PositionSetupDetail from "./PositionSetupDetail";
import CustomTablePagination from "../../../pages/zzzreusable/CustomTablePagination";
import { styles } from "../../forms/manpowerform/formSubmissionStyles";
import {
  getApplyReminderText,
  getErrorMessage,
  getResult,
} from "./positionSetupUtils";
import "../../../pages/GeneralStyle.scss";

const NAVY = "rgb(33, 61, 112)";
const NAVY_HOVER = "rgb(25, 45, 84)";

const PositionSetup = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");
  const { enqueueSnackbar } = useSnackbar();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [createTarget, setCreateTarget] = useState({
    year: null,
    appliesNow: false,
  });
  const [detailYear, setDetailYear] = useState(null);

  const queryParams = useMemo(
    () => ({ page, per_page: rowsPerPage }),
    [page, rowsPerPage],
  );

  const { data, isFetching, error, refetch } = useGetPositionSetupsQuery(
    queryParams,
    { refetchOnMountOrArgChange: true },
  );

  const [exportCurrentPositions, { isLoading: isExporting }] =
    useExportCurrentPositionsMutation();

  const result = useMemo(() => getResult(data) ?? {}, [data]);
  const meta = Array.isArray(result) ? (data ?? {}) : result;

  const setupList = useMemo(
    () => (Array.isArray(result) ? result : (result.data ?? [])),
    [result],
  );
  const totalCount = Array.isArray(result)
    ? result.length
    : (result.total ?? setupList.length);

  const canCreate = meta.can_create ?? data?.can_create ?? null;
  const createYear =
    typeof canCreate === "number" ? canCreate : (canCreate?.year ?? null);
  const createAppliesNow = Boolean(
    canCreate?.is_current_year ??
    canCreate?.applied_on_create ??
    canCreate?.applies_now,
  );
  const applyReminderText = getApplyReminderText(
    meta.apply_reminder ?? data?.apply_reminder,
  );

  const handleRowClick = useCallback((setup) => {
    setDetailYear(setup.year);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailYear(null);
  }, []);

  const handleOpenCreate = () => {
    if (!createYear) return;
    setCreateTarget({ year: createYear, appliesNow: createAppliesNow });
    setCreateOpen(true);
  };

  const handleCloseCreate = () => {
    setCreateOpen(false);
  };

  const handleCreateSuccess = (year) => {
    setCreateOpen(false);
    refetch();
    const targetYear = year ?? createTarget.year;
    if (targetYear) setDetailYear(targetYear);
  };

  const handleExport = async () => {
    try {
      await exportCurrentPositions().unwrap();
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

  const createDisabled = !createYear;
  const createTooltip = createDisabled
    ? "A new setup can't be created right now."
    : `Create the ${createYear} Position Setup`;

  return (
    <>
      <Box sx={styles.mainContainer}>
        <Box
          sx={{
            ...styles.headerContainer,
            ...(isMobile && styles.headerContainerMobile),
            ...(isTablet && styles.headerContainerTablet),
          }}>
          <Box
            sx={{
              ...styles.headerTitle,
              ...(isMobile && styles.headerTitleMobile),
            }}>
            <Box sx={styles.headerLeftSection}>
              <Typography
                className="header"
                sx={{
                  ...styles.headerTitleText,
                  ...(isMobile && styles.headerTitleTextMobile),
                  ...(isVerySmall && styles.headerTitleTextVerySmall),
                }}>
                POSITION SETUP
              </Typography>
              <Tooltip title={createTooltip} arrow placement="top">
                <span>
                  {isVerySmall ? (
                    <IconButton
                      onClick={handleOpenCreate}
                      disabled={createDisabled}
                      sx={{
                        width: "36px",
                        height: "36px",
                        backgroundColor: "var(--palette-primary)",
                        color: "white",
                        borderRadius: "8px",
                        "&:hover": { backgroundColor: "var(--palette-primary-dark)" },
                        "&:disabled": {
                          backgroundColor: "var(--bg-subtle)",
                          color: "white",
                        },
                      }}>
                      <AddIcon sx={{ fontSize: "1.125rem" }} />
                    </IconButton>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleOpenCreate}
                      disabled={createDisabled}
                      startIcon={<AddIcon />}
                      sx={{
                        ...styles.createButton,
                        backgroundColor: "var(--palette-primary)",
                        "&:hover": { backgroundColor: "var(--palette-primary-dark)" },
                      }}>
                      CREATE
                    </Button>
                  )}
                </span>
              </Tooltip>
            </Box>
          </Box>

          <Button
            variant="outlined"
            onClick={handleExport}
            disabled={isExporting}
            startIcon={
              isExporting ? (
                <CircularProgress size={16} sx={{ color: "var(--accent-on-bg)" }} />
              ) : (
                <FileDownloadOutlinedIcon />
              )
            }
            sx={{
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
            }}>
            {isVerySmall ? "EXPORT" : "EXPORT CURRENT POSITIONS"}
          </Button>
        </Box>

        {applyReminderText && (
          <Alert severity="warning" sx={{ mb: 1, borderRadius: "6px" }}>
            {applyReminderText}
          </Alert>
        )}

        <Box sx={styles.tabsContainer}>
          <PositionSetupTable
            setupList={setupList}
            isLoadingState={isFetching}
            error={error}
            isMobile={isMobile}
            handleRowClick={handleRowClick}
          />

          <CustomTablePagination
            count={totalCount}
            page={Math.max(0, page - 1)}
            rowsPerPage={rowsPerPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Box>
      </Box>

      {createOpen && (
        <PositionSetupFileDialog
          open={createOpen}
          mode="create"
          year={createTarget.year}
          appliesNow={createTarget.appliesNow}
          onClose={handleCloseCreate}
          onSuccess={handleCreateSuccess}
        />
      )}

      {detailYear && (
        <PositionSetupDetail
          open={Boolean(detailYear)}
          year={detailYear}
          onClose={handleCloseDetail}
        />
      )}
    </>
  );
};

export default PositionSetup;
