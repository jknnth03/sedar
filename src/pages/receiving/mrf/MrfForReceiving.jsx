import { useState, useMemo, useCallback, useEffect } from "react";
import { Box } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import "../../../pages/GeneralStyle.scss";
import { format } from "date-fns";
import "../../GeneralStyle.scss";
import { useGetReceiverTasksQuery, useGetSingleMrfQuery } from "../../../features/api/receiving/receivingApi";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import CustomTablePagination from "../../../reusable-components/table-pagination/CustomTablePagination";
import MrfReceivingTable from "./MrfReceivingTable";
import ReceivingDialog from "./ReceivingDialog";

const MrfForReceiving = ({
  searchQuery,
  dateFilters,
  filterDataBySearch,
  onReceiveSubmission,
  onReturnSubmission,
}) => {
  const { enqueueSnackbar } = useSnackbar();

  const [queryParams, setQueryParams] = useRememberQueryParams();

  const [page, setPage] = useState(parseInt(queryParams?.page) || 1);
  const [rowsPerPage, setRowsPerPage] = useState(
    parseInt(queryParams?.rowsPerPage) || 25,
  );
  const [selectedId, setSelectedId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);

  const methods = useForm();

  const apiQueryParams = useMemo(() => {
    return {
      pagination: 1,
      page: page,
      per_page: rowsPerPage,
      status: "receiving",
      search: searchQuery || "",
      // The backend filters the whole list by date (B57); each date works alone.
      start_date: dateFilters?.startDate
        ? format(dateFilters.startDate, "yyyy-MM-dd")
        : undefined,
      end_date: dateFilters?.endDate
        ? format(dateFilters.endDate, "yyyy-MM-dd")
        : undefined,
    };
  }, [page, rowsPerPage, searchQuery, dateFilters]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, dateFilters]);

  const {
    data: submissionsData,
    isLoading: queryLoading,
    isFetching,
    refetch,
    error,
  } = useGetReceiverTasksQuery(apiQueryParams, {
    refetchOnMountOrArgChange: true,
    skip: false,
  });

  const { data: singleMrfData, isLoading: isSingleMrfLoading } =
    useGetSingleMrfQuery(selectedId, {
      skip: !selectedId,
    });

  const filteredSubmissions = useMemo(() => {
    const rawData = submissionsData?.result?.data || [];

    let filtered = rawData;

    if (searchQuery && filterDataBySearch) {
      filtered = filterDataBySearch(filtered, searchQuery);
    }

    return filtered;
  }, [submissionsData, searchQuery, filterDataBySearch]);

  const handleRowClick = useCallback((submission) => {
    setSelectedId(submission.id);
    setDialogOpen(true);
  }, []);

  const handleDialogClose = useCallback(() => {
    setDialogOpen(false);
    setSelectedId(null);
  }, []);

  const handleReceiveSubmission = useCallback(
    async (submission, hireData) => {
      setIsProcessing(true);
      try {
        await onReceiveSubmission(submission.id, "", hireData, refetch);
        setDialogOpen(false);
        setSelectedId(null);
      } catch {
      } finally {
        setIsProcessing(false);
      }
    },
    [onReceiveSubmission, refetch],
  );

  const handleReturnSubmission = useCallback(
    async (submission, reason) => {
      setIsProcessing(true);
      try {
        await onReturnSubmission(submission.id, reason, refetch);
        setDialogOpen(false);
        setSelectedId(null);
      } catch {
      } finally {
        setIsProcessing(false);
      }
    },
    [onReturnSubmission, refetch],
  );

  const handleReceiveClick = useCallback(
    async (e, submission) => {
      e.stopPropagation();
      setIsProcessing(true);
      try {
        await onReceiveSubmission(submission.id, "", refetch);
      } catch {
      } finally {
        setIsProcessing(false);
      }
    },
    [onReceiveSubmission, refetch],
  );

  const handleReturnClick = useCallback(
    async (e, submission) => {
      e.stopPropagation();
      setIsProcessing(true);
      try {
        await onReturnSubmission(submission.id, "", refetch);
      } catch {
      } finally {
        setIsProcessing(false);
      }
    },
    [onReturnSubmission, refetch],
  );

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
          { retain: false },
        );
      }
    },
    [setQueryParams, rowsPerPage, queryParams],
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
          { retain: false },
        );
      }
    },
    [setQueryParams, queryParams],
  );

  const isLoadingState = queryLoading || isFetching;

  return (
    <FormProvider {...methods}>
      <Box
        sx={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "var(--bg-paper)",
        }}>
        <MrfReceivingTable
          submissionsList={filteredSubmissions}
          isLoadingState={isLoadingState}
          error={error}
          searchQuery={searchQuery}
          showArchived={false}
          onReceiveSubmission={handleReceiveClick}
          onReturnSubmission={handleReturnClick}
          onRowClick={handleRowClick}
        />

        <CustomTablePagination
          count={filteredSubmissions.length}
          page={Math.max(0, page - 1)}
          rowsPerPage={rowsPerPage}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />

        <ReceivingDialog.SubmissionDialog
          open={dialogOpen}
          onClose={handleDialogClose}
          submission={singleMrfData?.result || null}
          isDialogLoading={isSingleMrfLoading}
          onReceive={handleReceiveSubmission}
          onReturn={handleReturnSubmission}
          isLoading={isProcessing}
        />
      </Box>
    </FormProvider>
  );
};

export default MrfForReceiving;
