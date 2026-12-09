import SearchBar from "../../../reusable-components/table-search/TableSearch";
import ConfirmDialog from "../../../reusable-components/confirm-dialog/ConfirmDialog";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Menu,
  MenuItem,
  Button,
  Box,
  Chip,
  Tooltip,
  useTheme,
  useMediaQuery,
  Skeleton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import ArchiveIcon from "@mui/icons-material/Archive";
import RestoreIcon from "@mui/icons-material/Restore";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useSnackbar } from "notistack";
import RolesModal from "./RolesModal";
import {
  useDeleteRoleMutation,
  useGetShowRolesQuery,
} from "../../../features/api/usermanagement/rolesApi";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import CustomTablePagination from "../../../reusable-components/table-pagination/CustomTablePagination";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";
import { styles } from "../../forms/manpowerform/formSubmissionStyles";
import { getApiErrorMessage } from "../../../utils/apiError";

const CustomSearchBar = (props) => (
  <SearchBar {...props} placeholder="Search Roles..." />
);

const Roles = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");

  const [currentParams, setQueryParams] = useRememberQueryParams();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState(currentParams?.q ?? "");
  const [showArchived, setShowArchived] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const queryParams = useMemo(
    () => ({
      page: page,
      rowsPerPage,
      searchQuery: debouncedSearchQuery,
      status: showArchived === false ? "active" : "inactive",
    }),
    [page, rowsPerPage, debouncedSearchQuery, showArchived],
  );

  const {
    data: rolesResponse = {},
    isLoading: queryLoading,
    isFetching,
    refetch,
  } = useGetShowRolesQuery(queryParams);

  const roles = rolesResponse?.data || [];
  const totalCount = rolesResponse?.total || 0;

  const [deleteRole] = useDeleteRoleMutation();

  const handleSearchChange = useCallback(
    (newSearchQuery) => {
      setSearchQuery(newSearchQuery);
      setPage(1);
      if (newSearchQuery.trim()) {
        setQueryParams(
          {
            q: newSearchQuery,
          },
          { retain: true },
        );
      } else {
        setQueryParams({}, { retain: false });
      }
    },
    [setQueryParams],
  );

  const handleChangeArchived = useCallback((newShowArchived) => {
    setShowArchived(newShowArchived);
    setPage(1);
  }, []);

  const handleMenuOpen = (event, role) => {
    setMenuAnchor(event.currentTarget);
    setSelectedRole(role);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleArchiveRestoreClick = () => {
    setConfirmOpen(true);
    handleMenuClose();
  };

  const handleArchiveRestoreConfirm = async () => {
    setIsLoading(true);
    try {
      await deleteRole(selectedRole.id).unwrap();
      enqueueSnackbar(
        selectedRole.deleted_at
          ? "Role restored successfully!"
          : "Role archived successfully!",
        { variant: "success" },
      );
      refetch();
    } catch (error) {
      enqueueSnackbar(getApiErrorMessage(error, "Action failed. Please try again."), {
        variant: "error",
      });
    } finally {
      setConfirmOpen(false);
      setSelectedRole(null);
      setIsLoading(false);
    }
  };

  const handleEditClick = () => {
    setIsViewMode(false);
    setModalOpen(true);
    handleMenuClose();
  };

  const handleViewPermissionsClick = (role) => {
    setSelectedRole(role);
    setIsViewMode(true);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedRole(null);
    setIsViewMode(false);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedRole(null);
    setIsViewMode(false);
  };

  const handlePageChange = useCallback((event, newPage) => {
    setPage(newPage + 1);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  }, []);

  const renderStatusChip = useCallback((role) => {
    const isActive = !role.deleted_at;
    const config = isActive
      ? { bgColor: "#e8f5e9", color: "#2e7d32" }
      : { bgColor: "#ffebee", color: "#c62828" };

    return (
      <Chip
        label={isActive ? "ACTIVE" : "INACTIVE"}
        size="small"
        sx={styles.statusChip(config)}
      />
    );
  }, []);

  const isLoadingState = queryLoading || isFetching || isLoading;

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
                ROLES
              </Typography>
              {isVerySmall ? (
                <IconButton
                  onClick={handleAddClick}
                  disabled={isLoadingState}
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
                  onClick={handleAddClick}
                  startIcon={<AddIcon />}
                  disabled={isLoadingState}
                  sx={styles.createButton}>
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
          <TableContainer sx={styles.tableContainerStyles}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell align="left" sx={styles.columnStyles.id}>
                    ID
                  </TableCell>
                  <TableCell sx={styles.columnStyles.formName}>ROLE</TableCell>
                  <TableCell sx={styles.columnStyles.status} align="center">
                    PERMISSION
                  </TableCell>
                  <TableCell sx={styles.columnStyles.status} align="center">
                    STATUS
                  </TableCell>
                  <TableCell align="center" sx={styles.columnStyles.actions}>
                    ACTION
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoadingState ? (
                  <>
                    {[...Array(5)].map((_, index) => (
                      <TableRow key={index}>
                        <TableCell align="left">
                          <Skeleton animation="wave" height={30} />
                        </TableCell>
                        <TableCell>
                          <Skeleton animation="wave" height={30} />
                        </TableCell>
                        <TableCell align="center">
                          <Skeleton
                            animation="wave"
                            variant="circular"
                            width={32}
                            height={32}
                            sx={{ margin: "0 auto" }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Skeleton
                            animation="wave"
                            height={32}
                            width={80}
                            sx={{
                              borderRadius: "16px",
                              margin: "0 auto",
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Skeleton
                            animation="wave"
                            variant="circular"
                            width={32}
                            height={32}
                            sx={{ margin: "0 auto" }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                ) : roles.length > 0 ? (
                  roles.map((role) => (
                    <TableRow key={role.id} sx={styles.tableRowHover(theme)}>
                      <TableCell align="left">{role.id}</TableCell>
                      <TableCell sx={styles.formNameCell}>
                        <Tooltip title={role.role_name} placement="top">
                          <span style={styles.cellContentStyles}>
                            {role.role_name}
                          </span>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Permissions">
                          <IconButton
                            size="small"
                            sx={styles.historyIconButton(theme)}
                            onClick={() => handleViewPermissionsClick(role)}>
                            <VisibilityIcon sx={{ fontSize: "1.25rem" }} />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center">
                        {renderStatusChip(role)}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={(e) => handleMenuOpen(e, role)}
                          size="small"
                          sx={styles.actionIconButton(theme)}>
                          <MoreVertIcon sx={{ fontSize: "1.25rem" }} />
                        </IconButton>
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
                      rowSpan={999}
                      align="center"
                      sx={styles.noDataContainer}>
                      <NoDataFound
                        message=""
                        subMessage={
                          searchQuery
                            ? `No roles found for "${searchQuery}"`
                            : "No roles available"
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

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        sx={styles.actionMenu(theme)}>
        {!selectedRole?.deleted_at && (
          <MenuItem onClick={handleEditClick}>
            <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
          </MenuItem>
        )}
        <MenuItem onClick={handleArchiveRestoreClick}>
          {selectedRole?.deleted_at ? (
            <>
              <RestoreIcon sx={{ mr: 1 }} /> Restore
            </>
          ) : (
            <>
              <ArchiveIcon sx={{ mr: 1 }} /> Archive
            </>
          )}
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleArchiveRestoreConfirm}
        tone={selectedRole?.deleted_at ? "restore" : "danger"}
        message={
          <>
            Are you sure you want to{" "}
            <strong>{selectedRole?.deleted_at ? "restore" : "archive"}</strong>{" "}
            this role?
          </>
        }
        detail={selectedRole && selectedRole.role_name}
      />

      {modalOpen && (
        <RolesModal
          open={modalOpen}
          handleClose={handleModalClose}
          selectedRole={selectedRole}
          refetch={refetch}
          isViewMode={isViewMode}
        />
      )}
    </>
  );
};

export default Roles;
