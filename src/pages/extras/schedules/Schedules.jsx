import SearchBar from "../../../reusable-components/table-search/TableSearch";
import ConfirmDialog from "../../../reusable-components/confirm-dialog/ConfirmDialog";
import React, { useState, useMemo, useCallback } from "react";
import { Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, Button, IconButton, Menu, MenuItem, useTheme, useMediaQuery, Chip, Skeleton, Tooltip } from "@mui/material";
import ArchiveIcon from "@mui/icons-material/Archive";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import RestoreIcon from "@mui/icons-material/Restore";
import EditIcon from "@mui/icons-material/Edit";
import { useSnackbar } from "notistack";
import "../../GeneralStyle.scss";
import { useDeleteSchedulesMutation, useGetShowSchedulesQuery } from "../../../features/api/extras/schedulesApi";
import ScheduleModal from "./SchedulesModal";
import CustomTablePagination from "../../../reusable-components/table-pagination/CustomTablePagination";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";
import { styles } from "../../forms/manpowerform/formSubmissionStyles";
import { getApiErrorMessage } from "../../../utils/apiError";

const CustomSearchBar = (props) => (
  <SearchBar {...props} placeholder="Search schedules..." />
);

const Schedule = () => {
  const theme = useTheme();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearchQuery,
      page,
      per_page: rowsPerPage,
      status: showArchived ? "inactive" : "active",
    }),
    [debouncedSearchQuery, page, rowsPerPage, showArchived],
  );

  const {
    data: backendData,
    isFetching: backendFetching,
    refetch,
    error,
  } = useGetShowSchedulesQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  });

  const [deleteSchedule] = useDeleteSchedulesMutation();
  const schedules = useMemo(
    () => backendData?.result?.data || [],
    [backendData],
  );
  const totalCount = backendData?.result?.total || 0;

  const handleSearchChange = useCallback((newSearchQuery) => {
    setSearchQuery(newSearchQuery);
    setPage(1);
  }, []);

  const handleChangeArchived = useCallback((newShowArchived) => {
    setShowArchived(newShowArchived);
    setPage(1);
  }, []);

  const handleMenuOpen = useCallback((event, schedule) => {
    event.stopPropagation();
    setMenuAnchor((prev) => ({ ...prev, [schedule.id]: event.currentTarget }));
  }, []);

  const handleMenuClose = useCallback((scheduleId) => {
    setMenuAnchor((prev) => ({ ...prev, [scheduleId]: null }));
  }, []);

  const handleArchiveRestoreClick = useCallback(
    (schedule, event) => {
      if (event) {
        event.stopPropagation();
      }
      setSelectedSchedule(schedule);
      setConfirmOpen(true);
      handleMenuClose(schedule.id);
    },
    [handleMenuClose],
  );

  const handleArchiveRestoreConfirm = async () => {
    if (!selectedSchedule) return;

    setIsLoading(true);
    try {
      await deleteSchedule(selectedSchedule.id).unwrap();
      enqueueSnackbar(
        selectedSchedule.deleted_at
          ? "Schedule restored successfully!"
          : "Schedule archived successfully!",
        { variant: "success", autoHideDuration: 2000 },
      );
      refetch();
    } catch (error) {
      enqueueSnackbar(getApiErrorMessage(error, "Action failed. Please try again."), {
        variant: "error",
        autoHideDuration: 2000,
      });
    } finally {
      setConfirmOpen(false);
      setSelectedSchedule(null);
      setIsLoading(false);
    }
  };

  const handleAddSchedule = useCallback(() => {
    setSelectedSchedule(null);
    setModalOpen(true);
  }, []);

  const handleEditClick = useCallback(
    (schedule) => {
      setSelectedSchedule(schedule);
      setModalOpen(true);
      handleMenuClose(schedule.id);
    },
    [handleMenuClose],
  );

  const handlePageChange = useCallback((event, newPage) => {
    setPage(newPage + 1);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  }, []);

  const renderStatusChip = useCallback((schedule) => {
    const isActive = !schedule.deleted_at;

    return (
      <Chip
        label={isActive ? "ACTIVE" : "INACTIVE"}
        size="small"
        sx={{
          backgroundColor: isActive ? "#e8f5e8" : "#fff7f7ff",
          color: isActive ? "#2e7d32" : "#d32f2f",
          border: `1px solid ${isActive ? "#4caf50" : "#d32f2f"}`,
          fontWeight: 600,
          fontSize: "0.6875rem",
          height: "24px",
          borderRadius: "12px",
          "& .MuiChip-label": {
            padding: "0 8px",
          },
        }}
      />
    );
  }, []);

  const formatRelatedField = (obj) => {
    if (!obj) return "N/A";
    return `(${obj.code}) - ${obj.name}`;
  };

  const isLoadingState = backendFetching || isLoading;

  const skeletonCols = isMobile ? 5 : 7;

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
                SCHEDULES
              </Typography>
              {isVerySmall ? (
                <IconButton
                  onClick={handleAddSchedule}
                  sx={{
                    width: "36px",
                    height: "36px",
                    backgroundColor: "var(--palette-primary)",
                    color: "white",
                    borderRadius: "8px",
                    "&:hover": {
                      backgroundColor: "var(--palette-primary-dark)",
                    },
                    "&:disabled": {
                      backgroundColor: "var(--bg-subtle)",
                    },
                  }}>
                  <AddIcon sx={{ fontSize: "1.125rem" }} />
                </IconButton>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleAddSchedule}
                  startIcon={<AddIcon />}
                  sx={{
                    ...styles.createButton,
                    backgroundColor: "var(--palette-primary)",
                    "&:hover": {
                      backgroundColor: "var(--palette-primary-dark)",
                    },
                  }}>
                  CREATE
                </Button>
              )}
            </Box>
          </Box>

          <CustomSearchBar
            searchQuery={searchQuery}
            setSearchQuery={handleSearchChange}
            showArchived={showArchived}
            setShowArchived={handleChangeArchived}
            isLoading={isLoadingState}
          />
        </Box>

        <Box sx={styles.tabsContainer}>
          <TableContainer
            sx={{
              ...styles.tableContainerStyles,
              backgroundColor: "var(--bg-paper)",
              "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root":
                {
                  borderBottom: "none",
                },
            }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell
                    align="left"
                    sx={{ ...styles.columnStyles.id, borderBottom: "none" }}>
                    ID
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.formName,
                      borderBottom: "none",
                    }}>
                    CODE
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.formName,
                      borderBottom: "none",
                    }}>
                    SCHEDULE
                  </TableCell>
                  {!isMobile && (
                    <>
                      <TableCell
                        sx={{
                          ...styles.columnStyles.formName,
                          borderBottom: "none",
                        }}>
                        WORK HOUR
                      </TableCell>
                      <TableCell
                        sx={{
                          ...styles.columnStyles.formName,
                          borderBottom: "none",
                        }}>
                        REST DAY
                      </TableCell>
                      <TableCell
                        sx={{
                          ...styles.columnStyles.formName,
                          borderBottom: "none",
                        }}>
                        WORK WEEK
                      </TableCell>
                    </>
                  )}
                  {!isMobile && (
                    <TableCell
                      sx={{
                        ...styles.columnStyles.status,
                        borderBottom: "none",
                      }}
                      align="center">
                      STATUS
                    </TableCell>
                  )}
                  <TableCell
                    sx={{
                      ...styles.columnStyles.status,
                      borderBottom: "none",
                    }}
                    align="center">
                    ACTION
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoadingState ? (
                  <>
                    {[...Array(5)].map((_, index) => (
                      <TableRow key={index}>
                        {[...Array(skeletonCols)].map((__, colIdx) => (
                          <TableCell
                            key={colIdx}
                            align={
                              colIdx === skeletonCols - 1 ? "center" : "left"
                            }>
                            {colIdx === skeletonCols - 1 ? (
                              <Skeleton
                                animation="wave"
                                variant="circular"
                                width={32}
                                height={32}
                                sx={{ margin: "0 auto" }}
                              />
                            ) : colIdx === skeletonCols - 2 && !isMobile ? (
                              <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={80}
                                height={24}
                                sx={{ margin: "0 auto" }}
                              />
                            ) : (
                              <Skeleton animation="wave" height={30} />
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </>
                ) : error ? (
                  <TableRow
                    sx={{
                      borderBottom: "none",
                      "&:hover": {
                        backgroundColor: "transparent !important",
                        cursor: "default !important",
                      },
                    }}>
                    <TableCell
                      colSpan={999}
                      align="center"
                      sx={{
                        ...styles.noDataContainer,
                        borderBottom: "none",
                        "&:hover": {
                          backgroundColor: "transparent !important",
                        },
                      }}>
                      <NoDataFound
                        message="Error loading data"
                        subMessage={error.message || "Unknown error"}
                      />
                    </TableCell>
                  </TableRow>
                ) : schedules.length > 0 ? (
                  schedules.map((schedule) => (
                    <TableRow
                      key={schedule.id}
                      sx={styles.tableRowHover(theme)}>
                      <TableCell align="left">{schedule.id}</TableCell>
                      <TableCell sx={styles.formNameCell}>
                        <Tooltip title={schedule.code} placement="top">
                          <span style={styles.cellContentStyles}>
                            {schedule.code}
                          </span>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={styles.formNameCell}>
                        <Tooltip title={schedule.name} placement="top">
                          <span style={styles.cellContentStyles}>
                            {schedule.name}
                          </span>
                        </Tooltip>
                      </TableCell>
                      {!isMobile && (
                        <>
                          <TableCell sx={styles.formNameCell}>
                            <Tooltip
                              title={formatRelatedField(schedule.work_hour)}
                              placement="top">
                              <span style={styles.cellContentStyles}>
                                {formatRelatedField(schedule.work_hour)}
                              </span>
                            </Tooltip>
                          </TableCell>
                          <TableCell sx={styles.formNameCell}>
                            <Tooltip
                              title={formatRelatedField(schedule.rest_day)}
                              placement="top">
                              <span style={styles.cellContentStyles}>
                                {formatRelatedField(schedule.rest_day)}
                              </span>
                            </Tooltip>
                          </TableCell>
                          <TableCell sx={styles.formNameCell}>
                            <Tooltip
                              title={formatRelatedField(schedule.work_week)}
                              placement="top">
                              <span style={styles.cellContentStyles}>
                                {formatRelatedField(schedule.work_week)}
                              </span>
                            </Tooltip>
                          </TableCell>
                        </>
                      )}
                      {!isMobile && (
                        <TableCell align="center">
                          {renderStatusChip(schedule)}
                        </TableCell>
                      )}
                      <TableCell align="center">
                        <IconButton
                          onClick={(e) => handleMenuOpen(e, schedule)}
                          size="small">
                          <MoreVertIcon />
                        </IconButton>
                        <Menu
                          anchorEl={menuAnchor[schedule.id]}
                          open={Boolean(menuAnchor[schedule.id])}
                          onClose={() => handleMenuClose(schedule.id)}>
                          {!schedule.deleted_at && (
                            <MenuItem onClick={() => handleEditClick(schedule)}>
                              <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
                            </MenuItem>
                          )}
                          <MenuItem
                            onClick={(e) =>
                              handleArchiveRestoreClick(schedule, e)
                            }>
                            {schedule.deleted_at ? (
                              <>
                                <RestoreIcon fontSize="small" sx={{ mr: 1 }} />{" "}
                                Restore
                              </>
                            ) : (
                              <>
                                <ArchiveIcon fontSize="small" sx={{ mr: 1 }} />{" "}
                                Archive
                              </>
                            )}
                          </MenuItem>
                        </Menu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow
                    sx={{
                      borderBottom: "none",
                      "&:hover": {
                        backgroundColor: "transparent !important",
                        cursor: "default !important",
                      },
                    }}>
                    <TableCell
                      colSpan={999}
                      align="center"
                      sx={{
                        ...styles.noDataContainer,
                        borderBottom: "none",
                        "&:hover": {
                          backgroundColor: "transparent !important",
                        },
                      }}>
                      <NoDataFound
                        message=""
                        subMessage={
                          searchQuery
                            ? `No schedules found for "${searchQuery}"`
                            : "No schedules available"
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <CustomTablePagination
            count={totalCount}
            page={Math.max(0, page - 1)}
            rowsPerPage={rowsPerPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Box>
      </Box>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleArchiveRestoreConfirm}
        tone={selectedSchedule?.deleted_at ? "restore" : "danger"}
        message={
          <>
            Are you sure you want to{" "}
            <strong>
              {selectedSchedule?.deleted_at ? "restore" : "archive"}
            </strong>{" "}
            this schedule?
          </>
        }
        detail={selectedSchedule && selectedSchedule.name}
      />

      <ScheduleModal
        open={modalOpen}
        handleClose={() => setModalOpen(false)}
        refetch={refetch}
        selectedSchedule={selectedSchedule}
      />
    </>
  );
};

export default Schedule;
