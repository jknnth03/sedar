import React, { useEffect, useState, useRef, useCallback } from "react";
import { useFormContext } from "react-hook-form";
import {
  TextField,
  Typography,
  Box,
  Autocomplete,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import dayjs from "dayjs";
import {
  NAVY,
  FactGrid,
  Section,
  SectionLabel,
  formatDateRange,
} from "../../../../reusable-components/detail/DetailParts";
import {
  useGetEmployeesProbationaryQuery,
  useLazyGetPositionKpisQuery,
  useLazyGetSingleEmployeeQuery,
} from "../../../../features/api/forms/evaluationFormApi";

const formatDate = (value) => {
  if (!value) return "";
  const date = dayjs(value);
  return date.isValid() ? date.format("MMM D, YYYY") : "";
};

// Concern 16: "Month 3 evaluation", "Month 5 evaluation (final)".
export const getMonthLabel = (month, isFinal) =>
  month ? `Month ${month} evaluation${isFinal ? " (final)" : ""}` : "";

// The line under each employee in the picker. Not-open employees show the
// backend's reason ("Month 2 evaluation opens on Mar 15, 2027.").
const getNextEvaluationLine = (employee) => {
  const next = employee?.next_evaluation;
  if (!next) return "All 4 evaluations are used.";
  if (!next.open) return next.reason || "Not open yet.";
  const slot = (employee.probation_months || []).find(
    (item) => item.month === next.month,
  );
  return slot?.state === "late"
    ? `Month ${next.month} · late · opened ${formatDate(slot.opens_on)}`
    : `Month ${next.month} · open`;
};

const isEmployeeOpen = (employee) => employee?.next_evaluation?.open === true;

const EvaluationFormModalFields = ({
  isCreate,
  isReadOnly,
  currentMode,
  submissionId,
  selectedEntry,
}) => {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const formValues = watch();
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [kpisList, setKpisList] = useState([]);
  const [shouldFetchEmployees, setShouldFetchEmployees] = useState(false);
  const [isKpisLoading, setIsKpisLoading] = useState(false);

  const isInitialMount = useRef(true);
  const prevModeRef = useRef(currentMode);
  const updateTimeoutRef = useRef(null);

  const { data: employeesData, isLoading: isEmployeesLoading } =
    useGetEmployeesProbationaryQuery(
      { pagination: "none" },
      { skip: !shouldFetchEmployees },
    );

  const [fetchPositionKpis] = useLazyGetPositionKpisQuery();
  const [fetchSingleEmployee] = useLazyGetSingleEmployeeQuery();

  const employees = Array.isArray(employeesData?.result?.data)
    ? employeesData.result.data
    : Array.isArray(employeesData?.result)
      ? employeesData.result
      : [];

  useEffect(() => {
    if (!isCreate && currentMode !== prevModeRef.current) {
      isInitialMount.current = true;
      prevModeRef.current = currentMode;
    }
  }, [currentMode, isCreate]);

  useEffect(() => {
    if (
      !isCreate &&
      formValues.objectives &&
      Array.isArray(formValues.objectives)
    ) {
      if (isInitialMount.current && formValues.objectives.length > 0) {
        setKpisList(formValues.objectives);
        isInitialMount.current = false;
      }
    }
  }, [isCreate, formValues.objectives]);

  const extractPositionId = (emp) => {
    return (
      emp?.position?.position?.id ||
      emp?.position?.id ||
      emp?.position_id ||
      emp?.position_details?.position?.id ||
      emp?.position_details?.id ||
      null
    );
  };

  useEffect(() => {
    const loadEmployeeKpis = async () => {
      if (!selectedEmployee) return;

      setValue("employee_id", selectedEmployee.id);
      setValue(
        "employee_name",
        selectedEmployee.full_name || selectedEmployee.employee_name,
      );
      setValue("employee_code", selectedEmployee.code || "");

      const nextMonth = selectedEmployee.next_evaluation?.month ?? null;
      setValue("month", nextMonth);
      setValue("is_final", nextMonth === 5);

      // Shown read-only; the backend fills the saved dates (B36).
      if (selectedEmployee.probation_start_date) {
        setValue(
          "probation_start_date",
          dayjs(selectedEmployee.probation_start_date),
        );
      }
      if (selectedEmployee.probation_end_date) {
        setValue(
          "probation_end_date",
          dayjs(selectedEmployee.probation_end_date),
        );
      }

      let positionId = extractPositionId(selectedEmployee);

      if (!positionId) {
        try {
          const employeeDetails = await fetchSingleEmployee(
            selectedEmployee.id,
          ).unwrap();

          const result = employeeDetails?.result || employeeDetails;

          positionId =
            result?.position_details?.position?.id ||
            result?.position_details?.id ||
            result?.position?.position?.id ||
            result?.position?.id ||
            result?.position_id ||
            null;
        } catch (error) {
          console.error("Failed to fetch single employee:", error);
        }
      }

      const positionTitle =
        selectedEmployee.position?.position?.title?.name ||
        selectedEmployee.position?.title?.name ||
        selectedEmployee.position_title ||
        "";

      setValue("position_title", positionTitle);

      if (!positionId) {
        console.warn(
          "Could not resolve positionId for employee:",
          selectedEmployee,
        );
        setKpisList([]);
        setValue("objectives", []);
        return;
      }

      try {
        setIsKpisLoading(true);
        const kpisResponse = await fetchPositionKpis(positionId).unwrap();

        const kpisArray =
          kpisResponse?.result?.kpis || kpisResponse?.result || [];

        if (kpisArray.length > 0) {
          const autoFilledKpis = kpisArray.map((kpi) => ({
            source_kpi_id: kpi.id,
            objective_id: kpi.objective_id,
            objective_name: kpi.objective_name,
            distribution_percentage: kpi.distribution_percentage,
            deliverable: kpi.deliverable,
            target_percentage: kpi.target_percentage,
            // The position KPI's columns 1-3 (as on the DA form, F92).
            column_1: kpi.column_1 ?? null,
            column_2: kpi.column_2 ?? null,
            column_3: kpi.column_3 ?? null,
            actual_performance: kpi.actual_performance ?? null,
            rating: kpi.rating ?? null,
            remarks: kpi.remarks || "",
          }));
          setKpisList(autoFilledKpis);
          setValue("objectives", autoFilledKpis);
        } else {
          setKpisList([]);
          setValue("objectives", []);
        }
      } catch (error) {
        console.error("Failed to fetch position KPIs:", error);
        setKpisList([]);
        setValue("objectives", []);
      } finally {
        setIsKpisLoading(false);
      }
    };

    loadEmployeeKpis();
  }, [selectedEmployee, setValue, fetchPositionKpis, fetchSingleEmployee]);

  const handleKpiFieldChange = useCallback(
    (index, field, value) => {
      setKpisList((prevKpisList) => {
        const updatedKpis = [...prevKpisList];

        if (field === "actual_performance") {
          let numValue = value === "" || value === null ? null : Number(value);
          if (numValue !== null) {
            if (numValue < 0) numValue = 0;
            if (numValue > 100) numValue = 100;
          }
          updatedKpis[index] = { ...updatedKpis[index], [field]: numValue };
        } else if (field === "rating") {
          let numValue = value === "" || value === null ? null : Number(value);
          if (numValue !== null) {
            if (numValue < 0) numValue = 0;
            if (numValue > 5) numValue = 5;
          }
          updatedKpis[index] = { ...updatedKpis[index], [field]: numValue };
        } else {
          updatedKpis[index] = { ...updatedKpis[index], [field]: value };
        }

        setValue("objectives", updatedKpis, { shouldValidate: false });
        return updatedKpis;
      });
    },
    [setValue],
  );

  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  // STYLE.md 3b: what the form fills in by itself shows as read facts, not
  // greyed inputs; one KPI table with the inputs in it.
  const hasEmployee = !isCreate || !!selectedEmployee;
  const employeeFacts = [
    !isCreate && { label: "EMPLOYEE", value: formValues.employee_name },
    { label: "ID NUMBER", value: formValues.employee_code },
    { label: "POSITION", value: formValues.position_title },
    {
      label: "EVALUATION",
      value: getMonthLabel(formValues.month, formValues.is_final),
    },
    {
      label: "PROBATION",
      value: formatDateRange(
        formValues.probation_start_date,
        formValues.probation_end_date,
      ),
    },
  ];

  const headCell = {
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--accent-on-bg)",
    textTransform: "uppercase",
    backgroundColor: "#f8f9fb",
    py: 1.25,
    px: 1.5,
    borderBottom: "1px solid #eef0f3",
  };
  const bodyCell = {
    py: 1.25,
    px: 1.5,
    verticalAlign: "top",
    fontSize: "14px",
    borderBottom: "1px solid #eef0f3",
  };

  // Columns 1-3 show only when some KPI has a value (STYLE.md: hide empty columns).
  const extraColumns = ["column_1", "column_2", "column_3"].filter((key) =>
    kpisList.some((kpi) => String(kpi[key] ?? "").trim() !== ""),
  );
  const kpiWidth = `${44 - extraColumns.length * 8}%`;

  return (
    <Box>
      <SectionLabel>Employee</SectionLabel>
      {isCreate && (
        <Box sx={{ maxWidth: { md: "50%" }, mb: hasEmployee ? 2.5 : 0 }}>
          <Autocomplete
            options={employees}
            getOptionLabel={(option) =>
              option.full_name || option.employee_name || ""
            }
            loading={isEmployeesLoading}
            value={selectedEmployee}
            onChange={(event, newValue) => {
              setSelectedEmployee(newValue);
            }}
            onOpen={() => setShouldFetchEmployees(true)}
            getOptionDisabled={(option) => !isEmployeeOpen(option)}
            isOptionEqualToValue={(option, value) => option.id === value?.id}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                <Box>
                  <Typography sx={{ fontSize: "0.875rem" }}>
                    {option.full_name || option.employee_name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.75rem",
                      color: isEmployeeOpen(option)
                        ? "text.secondary"
                        : "text.disabled",
                    }}>
                    {getNextEvaluationLine(option)}
                  </Typography>
                </Box>
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label={
                  <span>
                    Employee <span style={{ color: "#d32f2f" }}>*</span>
                  </span>
                }
                fullWidth
                error={!!errors.employee_id}
                helperText={errors.employee_id?.message}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {isEmployeesLoading ? (
                        <CircularProgress color="inherit" size={20} />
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
      {hasEmployee && <FactGrid facts={employeeFacts} />}

      <Section title="Performance objectives">
        {isKpisLoading ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              py: 2,
              color: "#6b7280",
            }}>
            <CircularProgress size={18} />
            <Typography sx={{ fontSize: "14px" }}>Loading KPIs...</Typography>
          </Box>
        ) : kpisList.length > 0 ? (
          <TableContainer
            sx={{ border: "1px solid #eef0f3", borderRadius: 1 }}>
            <Table sx={{ tableLayout: "fixed", width: "100%" }}>
              <colgroup>
                <col style={{ width: kpiWidth }} />
                {extraColumns.map((key) => (
                  <col key={key} style={{ width: "8%" }} />
                ))}
                <col style={{ width: "11%" }} />
                <col style={{ width: "15%" }} />
                <col style={{ width: "30%" }} />
              </colgroup>
              <TableHead>
                <TableRow>
                  <TableCell sx={headCell}>KPI</TableCell>
                  {extraColumns.map((key) => (
                    <TableCell key={key} sx={headCell}>
                      {key.slice(-1)}
                    </TableCell>
                  ))}
                  <TableCell sx={{ ...headCell, textAlign: "right" }}>
                    Target
                  </TableCell>
                  <TableCell sx={{ ...headCell, textAlign: "right" }}>
                    Actual{!isReadOnly && <span style={{ color: "#d32f2f" }}> *</span>}
                  </TableCell>
                  <TableCell sx={headCell}>Remarks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {kpisList.map((kpi, index) => (
                  <TableRow
                    key={index}
                    sx={{
                      backgroundColor: index % 2 === 1 ? "#fafbfc" : "white",
                    }}>
                    <TableCell sx={bodyCell}>
                      <Typography
                        sx={{ fontSize: "14px", fontWeight: 600, color: "var(--accent-on-bg)" }}>
                        {kpi.objective_name}
                      </Typography>
                      {kpi.deliverable && (
                        <Typography
                          sx={{ fontSize: "13px", color: "#666", mt: 0.5 }}>
                          {kpi.deliverable}
                        </Typography>
                      )}
                    </TableCell>
                    {extraColumns.map((key) => (
                      <TableCell key={key} sx={bodyCell}>
                        {String(kpi[key] ?? "").trim() || (
                          <span style={{ color: "#9ca3af" }}>—</span>
                        )}
                      </TableCell>
                    ))}
                    <TableCell sx={{ ...bodyCell, textAlign: "right" }}>
                      {kpi.target_percentage ?? (
                        <span style={{ color: "#9ca3af" }}>—</span>
                      )}
                    </TableCell>
                    <TableCell sx={{ ...bodyCell, textAlign: "right" }}>
                      {isReadOnly ? (
                        kpi.actual_performance ?? (
                          <span style={{ color: "#9ca3af" }}>—</span>
                        )
                      ) : (
                        <TextField
                          size="small"
                          type="number"
                          value={kpi.actual_performance ?? ""}
                          onChange={(e) =>
                            handleKpiFieldChange(
                              index,
                              "actual_performance",
                              e.target.value,
                            )
                          }
                          inputProps={{
                            min: 0,
                            max: 100,
                            step: "any",
                            style: { textAlign: "right" },
                          }}
                          sx={{ width: "100%", maxWidth: "110px" }}
                        />
                      )}
                    </TableCell>
                    <TableCell sx={bodyCell}>
                      {isReadOnly ? (
                        kpi.remarks || (
                          <span style={{ color: "#9ca3af" }}>—</span>
                        )
                      ) : (
                        <TextField
                          size="small"
                          value={kpi.remarks || ""}
                          onChange={(e) =>
                            handleKpiFieldChange(
                              index,
                              "remarks",
                              e.target.value,
                            )
                          }
                          multiline
                          maxRows={3}
                          inputProps={{ maxLength: 2000 }}
                          fullWidth
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography sx={{ fontSize: "14px", color: "#6b7280", py: 1 }}>
            {isCreate && !selectedEmployee
              ? "Pick an employee to load the KPIs."
              : "The position has no KPIs."}
          </Typography>
        )}
      </Section>
    </Box>
  );
};

export default EvaluationFormModalFields;
