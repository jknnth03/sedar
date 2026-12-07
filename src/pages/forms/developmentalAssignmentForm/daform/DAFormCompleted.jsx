import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Box, TablePagination, useTheme } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import "../../../../pages/GeneralStyle.scss";
import {
  useGetDaSubmissionsQuery,
  useGetSingleDaSubmissionQuery,
  useUpdateDaMutation,
} from "../../../../features/api/forms/daformApi";
import DAFormTable from "./DAFormTable";
import { useRememberQueryParams } from "../../../../hooks/useRememberQueryParams";
import DAFormModal from "../../../../components/modal/form/DAForm/DAFormModal";
import {
  useResubmitFormSubmissionMutation,
  useCancelFormSubmissionMutation,
} from "../../../../features/api/approvalsetting/formSubmissionApi";
import CustomTablePagination from "../../../zzzreusable/CustomTablePagination";

const DAFormCompleted = ({
  searchQuery,
  dateFilters,
  filterDataByDate,
  filterDataBySearch,
  onCancel,
}) => {
  const theme = useTheme();
  const { enqueueSnackbar } = useSnackbar();

  const [queryParams, setQueryParams] = useRememberQueryParams();

  const [page, setPage] = useState(parseInt(queryParams?.page) || 1);
  const [rowsPerPage, setRowsPerPage] = useState(
    parseInt(queryParams?.rowsPerPage) || 10
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState({});
  const [selectedRowForMenu, setSelectedRowForMenu] = useState(null);
  const [modalMode, setModalMode] = useState("view");

  const methods = useForm({
    defaultValues: {},
  });

  const [updateDaSubmission] = useUpdateDaMutation();
  const [resubmitDaSubmission] = useResubmitFormSubmissionMutation();
  const [cancelDaSubmission] = useCancelFormSubmissionMutation();

  const apiQueryParams = useMemo(() => {
    return {
      page: page,
      per_page: rowsPerPage,
      status: "active",
      approval_status: "COMPLETED",
      pagination: true,
      search: searchQuery || "",
    };
  }, [page, rowsPerPage, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, dateFilters]);

  const {
    data: submissionsData,
    isLoading: queryLoading,
    isFetching,
    refetch,
    error,
  } = useGetDaSubmissionsQuery(apiQueryParams, {
    refetchOnMountOrArgChange: true,
    skip: false,
  });

  const {
    data: submissionDetails,
    isLoading: detailsLoading,
    refetch: refetchDetails,
  } = useGetSingleDaSubmissionQuery(selectedSubmissionId, {
    skip: !selectedSubmissionId,
    refetchOnMountOrArgChange: true,
  });

  const submissionsList = useMemo(() => {
    const data = submissionsData?.result?.data || [];
    return data;
  }, [submissionsData]);

  const handleRowClick = useCallback((submission) => {
    setSelectedSubmissionId(submission.id);
    setMenuAnchor({});
    setSelectedRowForMenu(null);
    setModalMode("view");
    setModalOpen(true);
  }, []);

  useEffect(() => {
    if (submissionDetails?.result && modalOpen) {
      setSelectedEntry(submissionDetails.result);
    }
  }, [submissionDetails, modalOpen]);

  const handleModalClose = useCallback(() => {
    setModalOpen(false);
    setSelectedEntry(null);
    setSelectedSubmissionId(null);
    setModalMode("view");
  }, []);

  const handleSave = useCallback(
    async (formData, mode) => {
      try {
        console.log("Saving DA Form submission:", formData, mode);

        if (mode === "edit" && selectedSubmissionId) {
          const response = await updateDaSubmission({
            id: selectedSubmissionId,
            data: formData,
          }).unwrap();

          enqueueSnackbar("DA Form submission updated successfully", {
            variant: "success",
          });

          await refetchDetails();
          await refetch();

          handleModalClose();
        }
      } catch (error) {
        console.error("Error saving DA Form submission:", error);
        enqueueSnackbar(
          error?.data?.message || "Failed to update DA Form submission",
          {
            variant: "error",
          }
        );
      }
    },
    [
      selectedSubmissionId,
      updateDaSubmission,
      enqueueSnackbar,
      refetchDetails,
      refetch,
      handleModalClose,
    ]
  );

  const handleResubmit = useCallback(
    async (submissionId) => {
      try {
        console.log("Resubmitting DA Form submission:", submissionId);

        await resubmitDaSubmission(submissionId).unwrap();

        enqueueSnackbar("DA Form submission resubmitted successfully", {
          variant: "success",
          autoHideDuration: 2000,
        });

        await refetchDetails();
        await refetch();
      } catch (error) {
        console.error("Error resubmitting DA Form submission:", error);
        enqueueSnackbar(
          error?.data?.message || "Failed to resubmit DA Form submission",
          {
            variant: "error",
            autoHideDuration: 2000,
          }
        );
      }
    },
    [resubmitDaSubmission, enqueueSnackbar, refetchDetails, refetch]
  );

  const handleCancel = useCallback(
    async (submissionId) => {
      try {
        console.log("Cancelling DA Form submission:", submissionId);

        await cancelDaSubmission(submissionId).unwrap();

        enqueueSnackbar("DA Form submission cancelled successfully", {
          variant: "success",
          autoHideDuration: 2000,
        });

        await refetch();

        return true;
      } catch (error) {
        console.error("Error cancelling DA Form submission:", error);

        let errorMessage = "Failed to cancel DA Form submission";
        if (error?.data?.message) {
          errorMessage = error.data.message;
        } else if (error?.message) {
          errorMessage = error.message;
        }

        enqueueSnackbar(errorMessage, {
          variant: "error",
          autoHideDuration: 3000,
        });

        return false;
      }
    },
    [cancelDaSubmission, enqueueSnackbar, refetch]
  );

  const handleMenuOpen = useCallback((event, submission) => {
    event.stopPropagation();
    event.preventDefault();
    setMenuAnchor((prev) => ({
      ...prev,
      [submission.id]: event.currentTarget,
    }));
    setSelectedRowForMenu(submission);
  }, []);

  const handleMenuClose = useCallback((submissionId) => {
    setMenuAnchor((prev) => ({ ...prev, [submissionId]: null }));
    setSelectedRowForMenu(null);
  }, []);

  const handlePageChange = useCallback(
    (event, newPage) => {
      const targetPage = newPage + 1;
      setPage(targetPage);
      if (setQueryParams) {
        setQueryParams(
          {
            ...queryParams,
            page: targetPage,
            rowsPerPage: rowsPerPage,
          },
          { retain: false }
        );
      }
    },
    [setQueryParams, rowsPerPage, queryParams]
  );

  const handleRowsPerPageChange = useCallback(
    (event) => {
      const newRowsPerPage = parseInt(event.target.value, 10);
      const newPage = 1;
      setRowsPerPage(newRowsPerPage);
      setPage(newPage);
      if (setQueryParams) {
        setQueryParams(
          {
            ...queryParams,
            page: newPage,
            rowsPerPage: newRowsPerPage,
          },
          { retain: false }
        );
      }
    },
    [setQueryParams, queryParams]
  );

  const isLoadingState = queryLoading || isFetching;

  const totalCount = submissionsData?.result?.total || 0;

  return (
    <FormProvider {...methods}>
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          backgroundColor: "var(--bg-subtle)",
        }}>
        <Box
          sx={{
            flex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "var(--bg-paper)",
          }}>
          <DAFormTable
            submissionsList={submissionsList}
            isLoadingState={isLoadingState}
            error={error}
            handleRowClick={handleRowClick}
            handleMenuOpen={handleMenuOpen}
            handleMenuClose={handleMenuClose}
            menuAnchor={menuAnchor}
            searchQuery={searchQuery}
            statusFilter="COMPLETED"
            onCancel={handleCancel}
          />

          <Box
            sx={{
              borderTop: "1px solid var(--border-color)",
              backgroundColor: "var(--bg-subtle)",
              flexShrink: 0,
              "& .MuiTablePagination-root": {
                color: "var(--text-muted)",
                "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                  {
                    fontSize: "0.875rem",
                    fontWeight: 500,
                  },
                "& .MuiTablePagination-select": {
                  fontSize: "0.875rem",
                },
                "& .MuiIconButton-root": {
                  color: "var(--accent-on-bg)",
                  "&:hover": {
                    backgroundColor: "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
                  },
                  "&.Mui-disabled": {
                    color: "#ccc",
                  },
                },
              },
              "& .MuiTablePagination-toolbar": {
                paddingLeft: "24px",
                paddingRight: "24px",
              },
            }}>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50, 100]}
              component="div"
              count={totalCount}
              rowsPerPage={rowsPerPage}
              page={Math.max(0, page - 1)}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
            />
          </Box>
        </Box>

        <DAFormModal
          open={modalOpen}
          onClose={handleModalClose}
          onSave={handleSave}
          onResubmit={handleResubmit}
          selectedEntry={selectedEntry}
          isLoading={detailsLoading}
          mode={modalMode}
          submissionId={selectedSubmissionId}
        />
      </Box>
    </FormProvider>
  );
};

export default DAFormCompleted;
