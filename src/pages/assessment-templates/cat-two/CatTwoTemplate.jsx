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
import ArchiveIcon from "@mui/icons-material/Archive";
import RestoreIcon from "@mui/icons-material/Restore";
import AddIcon from "@mui/icons-material/Add";
import { useSnackbar } from "notistack";
import CatTwoTemplateModal from "./CatTwoTemplateModal";
import {
  useGetCatTwoTemplatesQuery,
  useArchiveCatTwoTemplateMutation,
} from "../../../features/api/assessment-template/catTwoTemplateApi";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import CustomTablePagination from "../../../reusable-components/table-pagination/CustomTablePagination";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";
import { styles } from "../../forms/manpowerform/formSubmissionStyles";
import { getApiErrorMessage } from "../../../utils/apiError";
import CatTemplateFileButtons from "../shared/CatTemplateFileButtons";

const CustomSearchBar = (props) => (
  <SearchBar {...props} placeholder="Search Templates..." />
);

const CatTwoTemplate = () => {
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
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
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
      per_page: rowsPerPage,
      search: debouncedSearchQuery,
      status: showArchived === false ? "active" : "inactive",
    }),
    [page, rowsPerPage, debouncedSearchQuery, showArchived],
  );

  const {
    data: templatesResponse = {},
    isLoading: queryLoading,
    isFetching,
    refetch,
  } = useGetCatTwoTemplatesQuery(queryParams);

  const templates = templatesResponse?.result?.data || [];
  const totalCount = templatesResponse?.result?.total || 0;

  const [archiveTemplate] = useArchiveCatTwoTemplateMutation();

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

  const handleMenuOpen = (event, template) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
    setSelectedTemplate(template);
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
      await archiveTemplate(selectedTemplate.id).unwrap();
      enqueueSnackbar(
        selectedTemplate.deleted_at
          ? "Template restored successfully!"
          : "Template archived successfully!",
        { variant: "success" },
      );
      refetch();
    } catch (error) {
      enqueueSnackbar(getApiErrorMessage(error, "Action failed. Please try again."), {
        variant: "error",
      });
    } finally {
      setConfirmOpen(false);
      setSelectedTemplate(null);
      setIsLoading(false);
    }
  };

  const handleRowClick = (template) => {
    setSelectedTemplate(template);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedTemplate(null);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedTemplate(null);
  };

  const handlePageChange = useCallback((event, newPage) => {
    setPage(newPage + 1);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  }, []);

  const renderStatusChip = useCallback((template) => {
    const isActive = !template.deleted_at;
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

  const formatDate = useCallback((dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  }, []);

  const isLoadingState = queryLoading || isFetching || isLoading;

  return (
    <>
      <Box
        sx={{
          ...styles.mainContainer,
          backgroundColor: "var(--bg-paper)",
        }}>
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
                CAT II TEMPLATES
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

          {/* B40: one Excel file for the CAT 1 and CAT 2 templates; on the
              right, before the search (like Export on the other lists). */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CatTemplateFileButtons
              compact={isMobile}
              disabled={isLoadingState}
            />
            <CustomSearchBar
              searchQuery={searchQuery}
              setSearchQuery={handleSearchChange}
              showArchived={showArchived}
              setShowArchived={handleChangeArchived}
              isLoading={isLoadingState}
            />
          </Box>
        </Box>

        <Box sx={styles.tabsContainer}>
          <TableContainer
            sx={{
              ...styles.tableContainerStyles,
              border: "none",
              "& .MuiTable-root": {
                borderCollapse: "separate",
              },
            }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell
                    align="left"
                    sx={{
                      ...styles.columnStyles.id,
                      paddingLeft: "24px !important",
                    }}>
                    ID
                  </TableCell>
                  <TableCell sx={styles.columnStyles.formName}>
                    TEMPLATE NAME
                  </TableCell>
                  <TableCell sx={styles.columnStyles.status} align="center">
                    UPDATED AT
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
                          <Skeleton animation="wave" height={30} />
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
                ) : templates.length > 0 ? (
                  templates.map((template) => (
                    <TableRow
                      key={template.id}
                      onClick={() => handleRowClick(template)}
                      sx={{
                        ...styles.tableRowHover(theme),
                        cursor: "pointer",
                      }}>
                      <TableCell
                        align="left"
                        sx={{
                          paddingLeft: "24px !important",
                        }}>
                        {template.id}
                      </TableCell>
                      <TableCell sx={styles.formNameCell}>
                        <Tooltip title={template.name} placement="top">
                          <span style={styles.cellContentStyles}>
                            {template.name}
                          </span>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center">
                        {formatDate(template.updated_at)}
                      </TableCell>
                      <TableCell align="center">
                        {renderStatusChip(template)}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={(e) => handleMenuOpen(e, template)}
                          size="small"
                          sx={styles.actionIconButton(theme)}>
                          <MoreVertIcon sx={{ fontSize: "1.25rem" }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow
                    className="no-hover-row"
                    sx={{
                      backgroundColor: "var(--bg-paper) !important",
                      cursor: "default !important",
                      border: "none !important",
                      "&:hover": {
                        backgroundColor: "var(--bg-paper) !important",
                        cursor: "default !important",
                      },
                      "& .MuiTableCell-root": {
                        backgroundColor: "var(--bg-paper) !important",
                        cursor: "default !important",
                        border: "none !important",
                        borderBottom: "none !important",
                        "&:hover": {
                          backgroundColor: "var(--bg-paper) !important",
                          cursor: "default !important",
                        },
                      },
                    }}>
                    <TableCell
                      colSpan={999}
                      rowSpan={999}
                      align="center"
                      sx={{
                        border: "none !important",
                        borderBottom: "none !important",
                        height: "400px",
                        verticalAlign: "middle",
                        backgroundColor: "var(--bg-paper) !important",
                        cursor: "default !important",
                        "&:hover": {
                          backgroundColor: "var(--bg-paper) !important",
                          cursor: "default !important",
                        },
                      }}>
                      <NoDataFound message="" subMessage="" />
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
            sx={{
              borderTop: "none",
              "& .MuiToolbar-root": {
                borderTop: "none",
              },
            }}
          />
        </Box>
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        sx={styles.actionMenu(theme)}>
        <MenuItem onClick={handleArchiveRestoreClick}>
          {selectedTemplate?.deleted_at ? (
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
        tone={selectedTemplate?.deleted_at ? "restore" : "danger"}
        message={
          <>
            Are you sure you want to{" "}
            <strong>
              {selectedTemplate?.deleted_at ? "restore" : "archive"}
            </strong>{" "}
            this template?
          </>
        }
        detail={selectedTemplate && selectedTemplate.name}
      />

      {modalOpen && (
        <CatTwoTemplateModal
          open={modalOpen}
          handleClose={handleModalClose}
          selectedTemplate={selectedTemplate}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default CatTwoTemplate;
