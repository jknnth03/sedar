import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Box } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import "../../../../pages/GeneralStyle.scss";
import {
  useLazyGetMdaEvaluationSubmissionsQuery,
  useLazyGetSingleMdaEvaluationSubmissionQuery,
} from "../../../../features/api/forms/mdaEvaluationRecommendationApi";
import { useUpdateMdaEvaluationMutation } from "../../../../features/api/forms/mdaEvaluationRecommendationApi";
import { useRememberQueryParams } from "../../../../hooks/useRememberQueryParams";
import MDAEvaluationRecommendationTable from "./MDAEvaluationRecommendationTable";
import MDAEvaluationRecommendationModal from "../../../../components/modal/form/MDAEvaluationRecommendationModal/MDAEvaluationRecommendationModal";
import CustomTablePagination from "../../../zzzreusable/CustomTablePagination";

const MDAEvaluationAwaitingResubmission = ({
  searchQuery,
  dateFilters,
  onCancel,
}) => {
  const { enqueueSnackbar } = useSnackbar();

  const [queryParams, setQueryParams] = useRememberQueryParams();

  const [page, setPage] = useState(parseInt(queryParams?.page) || 1);
  const [rowsPerPage, setRowsPerPage] = useState(
    parseInt(queryParams?.rowsPerPage) || 10,
  );

  const [mdaModalOpen, setMdaModalOpen] = useState(false);
  const [mdaModalMode, setMdaModalMode] = useState("view");
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const [menuAnchor, setMenuAnchor] = useState({});

  const mdaFormMethods = useForm({
    defaultValues: {
      form_id: 5,
      employee_movement_id: null,
      employee_id: "",
      employee_name: "",
      employee_number: "",
      effective_date: null,
      action_type: "",
      birth_date: null,
      birth_place: "",
      gender: "",
      nationality: "",
      address: "",
      tin_number: "",
      sss_number: "",
      pag_ibig_number: "",
      philhealth_number: "",
      to_position_id: null,
      to_position_title: "",
      to_job_level: "",
      to_basic_salary: "",
      to_training_allowance: "",
    },
  });

  const apiQueryParams = useMemo(() => {
    const params = {
      page: page,
      per_page: rowsPerPage,
      status: "active",
      pagination: 1,
      approval_status: "AWAITING RESUBMISSION",
      search: searchQuery || "",
      type: "probationary-evaluation",
    };

    if (dateFilters?.start_date) {
      params.start_date = dateFilters.start_date;
    }
    if (dateFilters?.end_date) {
      params.end_date = dateFilters.end_date;
    }

    return params;
  }, [page, rowsPerPage, searchQuery, dateFilters]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, dateFilters]);

  const [
    triggerGetSubmissions,
    { data: submissionsData, isLoading: queryLoading, isFetching, error },
  ] = useLazyGetMdaEvaluationSubmissionsQuery();

  const [triggerGetSubmission, { isLoading: detailsLoading }] =
    useLazyGetSingleMdaEvaluationSubmissionQuery();

  const [updateMdaEvaluation] = useUpdateMdaEvaluationMutation();

  useEffect(() => {
    triggerGetSubmissions(apiQueryParams);
  }, [apiQueryParams, triggerGetSubmissions]);

  const filteredSubmissions = useMemo(() => {
    if (!submissionsData?.result) return [];

    const result = submissionsData.result;

    if (result.data && Array.isArray(result.data)) {
      return result.data;
    }

    if (Array.isArray(result)) {
      return result;
    }

    return [];
  }, [submissionsData]);

  const handleRowClick = useCallback(
    async (submission) => {
      setSelectedSubmissionId(submission.id);
      setMdaModalMode("view");
      setMenuAnchor({});
      const result = await triggerGetSubmission(submission.id);
      if (result.data?.result) {
        setSelectedSubmission(result.data.result);
        setMdaModalOpen(true);
      }
    },
    [triggerGetSubmission],
  );

  const handleEditSubmission = useCallback(
    async (submission) => {
      setSelectedSubmissionId(submission.id);
      setMdaModalMode("edit");
      setMenuAnchor({});
      const result = await triggerGetSubmission(submission.id);
      if (result.data?.result) {
        setSelectedSubmission(result.data.result);
        setMdaModalOpen(true);
      }
    },
    [triggerGetSubmission],
  );

  const handleMdaModalClose = useCallback(() => {
    setMdaModalOpen(false);
    setSelectedSubmissionId(null);
    setSelectedSubmission(null);
    setMdaModalMode("view");
    mdaFormMethods.reset({
      form_id: 5,
      employee_movement_id: null,
      employee_id: "",
      employee_name: "",
      employee_number: "",
      effective_date: null,
      action_type: "",
      birth_date: null,
      birth_place: "",
      gender: "",
      nationality: "",
      address: "",
      tin_number: "",
      sss_number: "",
      pag_ibig_number: "",
      philhealth_number: "",
      to_position_id: null,
      to_position_title: "",
      to_job_level: "",
      to_basic_salary: "",
      to_training_allowance: "",
    });
  }, [mdaFormMethods]);

  const handleSaveMDA = useCallback(
    async (data, mode) => {
      try {
        if (mode === "edit") {
          await updateMdaEvaluation({
            id: selectedSubmissionId,
            data: data,
          }).unwrap();
          enqueueSnackbar("MDA (Evaluation) updated successfully!", {
            variant: "success",
            autoHideDuration: 3000,
          });
          setMdaModalOpen(false);
          triggerGetSubmissions(apiQueryParams);
        }
      } catch (error) {
        const errorMessage =
          error?.data?.message ||
          "Failed to save MDA (Evaluation). Please try again.";
        enqueueSnackbar(errorMessage, {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
    },
    [
      updateMdaEvaluation,
      selectedSubmissionId,
      apiQueryParams,
      triggerGetSubmissions,
      enqueueSnackbar,
    ],
  );

  const handleCancelSubmission = useCallback(() => {
    triggerGetSubmissions(apiQueryParams);
  }, [triggerGetSubmissions, apiQueryParams]);

  const handleMenuOpen = useCallback((event, submission) => {
    event.stopPropagation();
    event.preventDefault();
    setMenuAnchor((prev) => ({
      ...prev,
      [submission.id]: event.currentTarget,
    }));
  }, []);

  const handleMenuClose = useCallback((submissionId) => {
    setMenuAnchor((prev) => ({ ...prev, [submissionId]: null }));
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

  const handleModeChange = useCallback((newMode) => {
    setMdaModalMode(newMode);
  }, []);

  const isLoadingState = queryLoading || isFetching;

  const totalCount = submissionsData?.result?.total || 0;

  return (
    <>
      <Box
        sx={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "var(--bg-paper)",
        }}>
        <MDAEvaluationRecommendationTable
          submissionsList={filteredSubmissions}
          isLoadingState={isLoadingState}
          error={error}
          handleRowClick={handleRowClick}
          handleMenuOpen={handleMenuOpen}
          handleMenuClose={handleMenuClose}
          handleEditSubmission={handleEditSubmission}
          menuAnchor={menuAnchor}
          searchQuery={searchQuery}
          selectedFilters={[]}
          showArchived={false}
          hideStatusColumn={false}
          onCancel={handleCancelSubmission}
        />

        <CustomTablePagination
          count={totalCount}
          page={Math.max(0, page - 1)}
          rowsPerPage={rowsPerPage}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
      </Box>

      <FormProvider {...mdaFormMethods}>
        <MDAEvaluationRecommendationModal
          open={mdaModalOpen}
          onClose={handleMdaModalClose}
          evaluationSubmissionId={selectedSubmissionId}
          selectedEntry={selectedSubmission}
          onSave={handleSaveMDA}
          mode={mdaModalMode}
          onModeChange={handleModeChange}
          isLoading={detailsLoading}
        />
      </FormProvider>
    </>
  );
};

export default MDAEvaluationAwaitingResubmission;
