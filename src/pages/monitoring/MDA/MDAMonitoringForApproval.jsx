import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Typography, TablePagination, Box, useTheme } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import "../../../pages/GeneralStyle.scss";
import {
  useGetMDAMonitoringQuery,
  useGetMDAMonitoringByIdQuery,
} from "../../../features/api/monitoring/mdaMonitoringApi";
import MDAMonitoringTable from "./MDAMonitoringTable";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import MDAFormModal from "../../../components/modal/form/MDAForm/MDAFormModal";
import MDAMonitoring from "./MDAMonitoring";
import MDAMonitoringModal from "../../../components/modal/monitoring/MDAMonitoringModal";

const MDAMonitoringForApproval = ({
  searchQuery,
  dateFilters,
  filterDataByDate,
  filterDataBySearch,
  statusFilter,
}) => {
  const theme = useTheme();

  const [queryParams, setQueryParams] = useRememberQueryParams();

  const [page, setPage] = useState(parseInt(queryParams?.page) || 1);
  const [rowsPerPage, setRowsPerPage] = useState(
    parseInt(queryParams?.rowsPerPage) || 10
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);

  const methods = useForm({
    defaultValues: {},
  });

  useEffect(() => {
    setPage(1);
  }, [searchQuery, dateFilters]);

  const apiQueryParams = useMemo(() => {
    return {
      page,
      per_page: rowsPerPage,
      status: "PENDING",
      search: searchQuery || "",
    };
  }, [page, rowsPerPage, searchQuery]);

  const {
    data: submissionsData,
    isLoading: queryLoading,
    isFetching,
    error,
  } = useGetMDAMonitoringQuery(apiQueryParams, {
    refetchOnMountOrArgChange: true,
    skip: false,
  });

  const { data: submissionDetails, isLoading: detailsLoading } =
    useGetMDAMonitoringByIdQuery(selectedSubmissionId, {
      skip: !selectedSubmissionId,
      refetchOnMountOrArgChange: true,
    });

  const submissionsList = useMemo(() => {
    const data = submissionsData?.result?.data || [];
    return data;
  }, [submissionsData]);

  const handleRowClick = useCallback((submission) => {
    setSelectedSubmissionId(submission.id);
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
          <MDAMonitoringTable
            submissionsList={submissionsList}
            isLoadingState={isLoadingState}
            error={error}
            handleRowClick={handleRowClick}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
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

        <MDAMonitoringModal
          open={modalOpen}
          onClose={handleModalClose}
          selectedEntry={selectedEntry}
          isLoading={detailsLoading}
          mode="view"
          submissionId={selectedSubmissionId}
        />
      </Box>
    </FormProvider>
  );
};

export default MDAMonitoringForApproval;
