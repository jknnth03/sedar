import {
  FormSkeleton,
  PreviewSkeleton,
} from "../../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState, useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  TextField,
  Typography,
  Box,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { CompactFileRow } from "../../../../reusable-components/detail/MrfJobProfile";
import {
  BlobViewerDialog,
  ChangesTable,
  DataTable,
  FactGrid,
  FileGrid,
  Section,
  formatDateRange,
} from "../../../../reusable-components/detail/DetailParts";
import {
  useLazyGetPositionKpisQuery,
  useGetAllEmployeesDaQuery,
} from "../../../../features/api/forms/daformApi";
import { useGetAllEmployeeMovementSubmissionsQuery } from "../../../../features/api/approvalsetting/formSubmissionApi";
import { useGetKpiAttachmentQuery } from "../../../../features/api/evaluation/kpiApi";

const DAFormModalFields = ({
  isCreate,
  isReadOnly,
  currentMode,
  selectedEntry,
  presetMrf = null,
}) => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const formValues = watch();
  // From the Pending tab the MRF comes picked; the effect below fills the rest.
  const [selectedMrf, setSelectedMrf] = useState(presetMrf);
  const [kpisList, setKpisList] = useState([]);
  const [shouldFetchMrf, setShouldFetchMrf] = useState(Boolean(presetMrf));
  const [isKpisLoading, setIsKpisLoading] = useState(false);
  const [hasSyncedMrf, setHasSyncedMrf] = useState(false);

  const [fileViewerOpen, setFileViewerOpen] = useState(false);
  const [fetchAttachment, setFetchAttachment] = useState(false);

  const isInitialMount = useRef(true);
  const prevModeRef = useRef(currentMode);
  const prevSelectedMrfRef = useRef(null);

  const { data: mrfData, isLoading: isMrfLoading } =
    useGetAllEmployeeMovementSubmissionsQuery(
      { pagination: "none", form_type: "da", status: "active" },
      { skip: !shouldFetchMrf },
    );

  const [fetchPositionKpis] = useLazyGetPositionKpisQuery();

  const positionId = formValues.to_position_id || null;
  const {
    data: attachmentData,
    isLoading: attachmentLoading,
    error: attachmentFetchError,
  } = useGetKpiAttachmentQuery(positionId, {
    skip: !fetchAttachment || !positionId || !fileViewerOpen,
  });

  const mrfSubmissions = Array.isArray(mrfData?.result?.data)
    ? mrfData.result.data
    : Array.isArray(mrfData?.result)
      ? mrfData.result
      : [];

  useEffect(() => {
    if (!isCreate) {
      setShouldFetchMrf(true);
    }
  }, [isCreate]);

  useEffect(() => {
    if (!isCreate && currentMode !== prevModeRef.current) {
      isInitialMount.current = true;
      setHasSyncedMrf(false);
      prevModeRef.current = currentMode;
    }
  }, [currentMode, isCreate]);

  useEffect(() => {
    if (!isCreate && formValues.kpis && Array.isArray(formValues.kpis)) {
      if (isInitialMount.current && formValues.kpis.length > 0) {
        setKpisList(formValues.kpis);
        isInitialMount.current = false;
      }
    }
  }, [isCreate, formValues.kpis]);

  useEffect(() => {
    if (
      !isCreate &&
      formValues.approved_mrf_id &&
      mrfSubmissions.length > 0 &&
      !hasSyncedMrf
    ) {
      let matchingMrf = mrfSubmissions.find(
        (mrf) => mrf.id === formValues.approved_mrf_id,
      );

      if (!matchingMrf && selectedEntry) {
        const mrfDetails =
          selectedEntry?.mrf_details || selectedEntry?.result?.mrf_details;
        if (mrfDetails && mrfDetails.id === formValues.approved_mrf_id) {
          matchingMrf = {
            id: mrfDetails.id,
            submission_title:
              mrfDetails.linked_mrf_title || mrfDetails.reference_number,
          };
        }
      }

      if (matchingMrf) {
        setSelectedMrf(matchingMrf);
        setHasSyncedMrf(true);
      }
    }
  }, [
    isCreate,
    currentMode,
    formValues.approved_mrf_id,
    mrfSubmissions,
    hasSyncedMrf,
    selectedEntry,
  ]);

  useEffect(() => {
    const loadMrfData = async () => {
      const mrfChanged =
        prevSelectedMrfRef.current !== null &&
        prevSelectedMrfRef.current?.id !== selectedMrf?.id;

      if (selectedMrf && (isCreate || (!isReadOnly && mrfChanged))) {
        setValue("approved_mrf_id", selectedMrf.id);
        setValue("mrf_reference_number", selectedMrf.submission_title || "");
        setValue("employee_id", selectedMrf.employee_id || "");
        setValue("employee_name", selectedMrf.employee_name || "");
        setValue("from_position_id", selectedMrf.from_position?.id || "");
        setValue("from_position_title", selectedMrf.from_position?.title || "");
        setValue(
          "from_department",
          selectedMrf.from_position?.department || "-",
        );
        setValue("to_position_id", selectedMrf.to_position?.id || "");
        setValue("to_position_title", selectedMrf.to_position?.title || "");
        setValue("to_department", selectedMrf.to_position?.department || "-");

        if (selectedMrf.da_start_date) {
          const startDate = dayjs(selectedMrf.da_start_date);
          setValue("start_date", startDate);
          setValue("end_date", startDate.add(6, "month"));
        }

        if (selectedMrf.to_position?.id) {
          try {
            setIsKpisLoading(true);
            const kpisResponse = await fetchPositionKpis(
              selectedMrf.to_position.id,
            ).unwrap();

            const kpisData = kpisResponse?.result?.kpis || [];
            const attachmentUrl =
              kpisResponse?.result?.kpi_download_url || null;
            const attachmentFileName =
              kpisResponse?.result?.kpi_attachment_file_name || null;

            setValue("kpi_attachment_url", attachmentUrl);
            setValue("kpi_attachment_filename", attachmentFileName);

            if (kpisData.length > 0) {
              const mappedKpis = kpisData.map((kpi) => ({
                source_kpi_id: kpi.id,
                objective_id: kpi.objective_id,
                objective_name: kpi.objective_name,
                distribution_percentage: kpi.distribution_percentage,
                deliverable: kpi.deliverable,
                target_percentage: kpi.target_percentage,
                // B31: the position KPI's columns 1-3 go with the DA.
                column_1: kpi.column_1 ?? null,
                column_2: kpi.column_2 ?? null,
                column_3: kpi.column_3 ?? null,
              }));
              setKpisList(mappedKpis);
              setValue("kpis", mappedKpis);
            } else {
              setKpisList([]);
              setValue("kpis", []);
            }
          } catch {
            setKpisList([]);
            setValue("kpis", []);
          } finally {
            setIsKpisLoading(false);
          }
        }
      }

      prevSelectedMrfRef.current = selectedMrf;
    };

    loadMrfData();
  }, [selectedMrf, setValue, fetchPositionKpis, isCreate, isReadOnly]);

  useEffect(() => {
    if (!isCreate && formValues.kpis?.length > 0 && kpisList.length === 0) {
      setKpisList(formValues.kpis);
    }
  }, [isCreate, formValues.kpis]);

  const handleMrfOpen = () => {
    setShouldFetchMrf(true);
  };

  const handleViewFile = () => {
    if (!formValues.kpi_attachment_url) return;
    setFetchAttachment(true);
    setFileViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setFileViewerOpen(false);
    setFetchAttachment(false);
  };

  const handleStartDateChange = (newValue, fieldOnChange) => {
    fieldOnChange(newValue);
    if (newValue && dayjs(newValue).isValid()) {
      setValue("end_date", dayjs(newValue).add(6, "month"), {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const attachmentUrl = formValues.kpi_attachment_url;
  const attachmentFilename =
    formValues.kpi_attachment_filename || "KPI attachment";
  const toDate = (value) =>
    value ? (dayjs.isDayjs(value) ? value : dayjs(value)) : null;
  const percent = (value) =>
    value === null || value === undefined || value === "" ? "" : `${value}%`;
  const totalDistribution = kpisList.reduce(
    (sum, kpi) => sum + Number(kpi.distribution_percentage || 0),
    0,
  );

  // Empty in every row (Actual / Remarks before the assessment) = hidden.
  const kpiColumns = [
    {
      key: "objective_name",
      label: "Objective",
      isKey: true,
      always: true,
      width: 150,
    },
    { key: "deliverable", label: "Deliverable" },
    // Columns 1-3 as on the MRF's KPIs; each hides while empty in every row.
    ...[1, 2, 3].map((column) => ({
      key: `column_${column}`,
      label: String(column),
      width: 90,
    })),
    {
      key: "distribution_percentage",
      label: "Distribution %",
      align: "right",
      width: 120,
    },
    {
      key: "target_percentage",
      label: "Target %",
      align: "right",
      width: 90,
    },
    {
      key: "actual_performance",
      label: "Actual",
      align: "right",
      width: 90,
      render: (kpi) => percent(kpi.actual_performance),
    },
    { key: "remarks", label: "Remarks" },
  ];

  const datePicker = (name, label, onChange) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <DatePicker
          {...field}
          onChange={
            onChange
              ? (value) => onChange(value, field.onChange)
              : field.onChange
          }
          value={toDate(field.value)}
          label={
            <span>
              {label} <span style={{ color: "red" }}>*</span>
            </span>
          }
          slotProps={{
            textField: {
              size: "small",
              fullWidth: true,
              error: !!errors[name],
              helperText: errors[name]?.message,
            },
          }}
        />
      )}
    />
  );

  return (
    <Box>
      {!isReadOnly && (
        <Box sx={{ mb: 2.5 }}>
          <Autocomplete
            size="small"
            options={mrfSubmissions}
            getOptionLabel={(option) => option.submission_title || ""}
            isOptionEqualToValue={(option, value) => option.id === value?.id}
            loading={isMrfLoading}
            value={selectedMrf}
            onChange={(event, newValue) => setSelectedMrf(newValue)}
            onOpen={handleMrfOpen}
            renderInput={(params) => (
              <TextField
                {...params}
                label={
                  <span>
                    MRF <span style={{ color: "red" }}>*</span>
                  </span>
                }
                fullWidth
                error={!!errors.approved_mrf_id}
                helperText={errors.approved_mrf_id?.message}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {isMrfLoading ? (
                        <CircularProgress color="inherit" size={18} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
        </Box>
      )}

      {/* Filled in from the MRF, so read facts, not inputs (STYLE.md 3b). */}
      <FactGrid
        facts={[
          isReadOnly && {
            label: "MRF",
            value: (formValues.mrf_reference_number || "").split(" | ")[0],
          },
          { label: "EMPLOYEE", value: formValues.employee_name },
          isReadOnly && {
            label: "DA PERIOD",
            value: formatDateRange(formValues.start_date, formValues.end_date),
          },
        ]}
      />

      <Section title="Changes">
        <ChangesTable
          rows={[
            {
              label: "Position",
              from: formValues.from_position_title,
              to: formValues.to_position_title,
            },
            {
              label: "Department",
              from: formValues.from_department,
              to: formValues.to_department,
            },
          ]}
        />
      </Section>

      {!isReadOnly && (
        <Section title="DA period">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}>
            {datePicker("start_date", "From", handleStartDateChange)}
            {datePicker("end_date", "To")}
          </Box>
        </Section>
      )}

      <Section title="Files">
        <FileGrid>
          <CompactFileRow
            plain
            caption="KPI attachment"
            fileName={attachmentUrl ? attachmentFilename : ""}
            emptyText={
              isKpisLoading ? "Loading attachment..." : "No KPI attachment"
            }
            onView={handleViewFile}
          />
        </FileGrid>
      </Section>

      <Section title={`KPIs${kpisList.length ? ` (${kpisList.length})` : ""}`}>
        {isKpisLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : kpisList.length > 0 ? (
          <>
            <DataTable
              columns={kpiColumns}
              rows={kpisList}
              getRowKey={(kpi, index) => kpi.source_kpi_id || kpi.id || index}
            />
            <Typography
              sx={{
                mt: 1,
                fontSize: "13px",
                textAlign: "right",
                color: totalDistribution === 100 ? "#6b7280" : "#dc2626",
              }}>
              Total distribution: {totalDistribution}%
            </Typography>
          </>
        ) : (
          <Typography sx={{ fontSize: "14px", color: "#9ca3af" }}>
            {isCreate && !selectedMrf
              ? "Pick an MRF to load its KPIs."
              : "No KPIs"}
          </Typography>
        )}
      </Section>

      <BlobViewerDialog
        open={fileViewerOpen}
        title={attachmentFilename}
        blob={attachmentData}
        isFetching={attachmentLoading}
        error={attachmentFetchError}
        onClose={handleCloseViewer}
      />
    </Box>
  );
};

export default DAFormModalFields;
