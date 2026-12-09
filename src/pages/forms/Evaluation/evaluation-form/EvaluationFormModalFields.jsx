import { FormSkeleton } from "../../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState, useRef, useCallback } from "react";
import { Controller, useFormContext } from "react-hook-form";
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
  Paper,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { sectionTitleStyles } from "./EvaluationFormModal.styles";
import {
  useGetEmployeesProbationaryQuery,
  useLazyGetPositionKpisQuery,
  useLazyGetSingleEmployeeQuery,
} from "../../../../features/api/forms/evaluationFormApi";

const EvaluationFormModalFields = ({
  isCreate,
  isReadOnly,
  currentMode,
  submissionId,
  selectedEntry,
}) => {
  const {
    control,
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
    useGetEmployeesProbationaryQuery(undefined, {
      skip: !shouldFetchEmployees,
    });

  const [fetchPositionKpis] = useLazyGetPositionKpisQuery();
  const [fetchSingleEmployee] = useLazyGetSingleEmployeeQuery();

  const employees = Array.isArray(employeesData?.result?.data)
    ? employeesData.result.data
    : Array.isArray(employeesData?.result)
      ? employeesData.result
      : [];

  const status =
    selectedEntry?.status || selectedEntry?.result?.status || formValues.status;
  const isCancelled = status === "CANCELLED";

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

  return (
    <Box sx={{ height: "100%" }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={sectionTitleStyles}>
          EMPLOYEE INFORMATION
        </Typography>
        <Box sx={{ p: 0, pb: 0, borderRadius: 2 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr",
                md: "repeat(3, 1fr)",
              },
              "@media (min-width: 900px)": {
                gridTemplateColumns: "repeat(3, 1fr)",
              },
              gap: 2,
              mb: 2,
            }}>
            <Box>
              {isCreate ? (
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
                  filterOptions={(x) => x}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value?.id
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={
                        <span>
                          Employee Name <span style={{ color: "red" }}>*</span>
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
                      sx={{ bgcolor: "var(--bg-paper)" }}
                    />
                  )}
                  disabled={isReadOnly}
                />
              ) : (
                <TextField
                  label="Employee Name"
                  value={formValues.employee_name || ""}
                  disabled
                  fullWidth
                  sx={{ bgcolor: "var(--bg-paper)" }}
                />
              )}
            </Box>

            <Box>
              <TextField
                label="ID Number"
                value={formValues.employee_code || ""}
                disabled
                fullWidth
                sx={{ bgcolor: "var(--bg-paper)" }}
              />
            </Box>

            <Box>
              <TextField
                label="Position"
                value={formValues.position_title || ""}
                disabled
                fullWidth
                sx={{ bgcolor: "var(--bg-paper)" }}
              />
            </Box>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr",
                md: "repeat(2, 1fr)",
              },
              "@media (min-width: 750px)": {
                gridTemplateColumns: "repeat(2, 1fr)",
              },
              gap: 2,
            }}>
            <Box>
              <Controller
                name="probation_start_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={
                      field.value && dayjs.isDayjs(field.value)
                        ? field.value
                        : field.value
                          ? dayjs(field.value)
                          : null
                    }
                    onChange={(date) => field.onChange(date)}
                    label={
                      <span>
                        Probation Start Date{" "}
                        <span style={{ color: "red" }}>*</span>
                      </span>
                    }
                    disabled={isCancelled || isReadOnly}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.probation_start_date,
                        helperText: errors.probation_start_date?.message,
                        sx: { bgcolor: "var(--bg-paper)" },
                      },
                    }}
                  />
                )}
              />
            </Box>

            <Box>
              <Controller
                name="probation_end_date"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    value={
                      field.value && dayjs.isDayjs(field.value)
                        ? field.value
                        : field.value
                          ? dayjs(field.value)
                          : null
                    }
                    onChange={(date) => field.onChange(date)}
                    label={
                      <span>
                        Probation End Date{" "}
                        <span style={{ color: "red" }}>*</span>
                      </span>
                    }
                    disabled={isCancelled || isReadOnly}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.probation_end_date,
                        helperText: errors.probation_end_date?.message,
                        sx: { bgcolor: "var(--bg-paper)" },
                      },
                    }}
                  />
                )}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={sectionTitleStyles}>
          PERFORMANCE OBJECTIVES
        </Typography>

        {isKpisLoading ? (
          <Box
            sx={{
              textAlign: "center",
              py: 6,
              borderRadius: 2,
              border: "2px dashed",
              borderColor: "divider",
              minHeight: "200px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}>
            <FormSkeleton fields={6} />
          </Box>
        ) : kpisList.length > 0 ? (
          <TableContainer component={Paper} sx={{ width: "100%" }}>
            <Table sx={{ tableLayout: "fixed", width: "100%" }}>
              <colgroup>
                <col style={{ width: "420px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "150px" }} />
                <col style={{ width: "420px" }} />
              </colgroup>
              <TableHead>
                <TableRow sx={{ bgcolor: "var(--bg-subtle)" }}>
                  <TableCell
                    colSpan={2}
                    sx={{
                      fontWeight: 700,
                      textAlign: "center",
                      borderRight: "1px solid var(--border-color)",
                    }}>
                    PERFORMANCE METRICS
                  </TableCell>
                  <TableCell
                    colSpan={2}
                    align="center"
                    sx={{ fontWeight: 700 }}>
                    ASSESSMENT
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      p: 2,
                      borderRight: "1px solid var(--border-color)",
                    }}>
                    Key Performance Indicators
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      fontWeight: 600,
                      p: 2,
                      borderRight: "1px solid var(--border-color)",
                    }}>
                    Target
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      fontWeight: 600,
                      p: 2,
                      borderRight: "1px solid var(--border-color)",
                    }}>
                    Actual <span style={{ color: "red" }}>*</span>
                  </TableCell>
                  <TableCell
                    sx={{
                      textAlign: "center",
                      fontWeight: 600,
                      p: 2,
                    }}>
                    Remarks
                    <span
                      style={{
                        fontSize: "0.75rem",
                        fontStyle: "italic",
                        fontWeight: 400,
                      }}>
                      {" "}
                      (Optional)
                    </span>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {kpisList.map((kpi, index) => (
                  <TableRow key={index}>
                    <TableCell
                      sx={{
                        p: 2,
                        verticalAlign: "top",
                        borderRight: "1px solid var(--border-color)",
                      }}>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, mb: 1 }}>
                        {kpi.objective_name}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}>
                        {kpi.deliverable}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{
                        p: 2,
                        verticalAlign: "top",
                        textAlign: "center",
                        borderRight: "1px solid var(--border-color)",
                      }}>
                      <TextField
                        size="small"
                        type="number"
                        value={kpi.target_percentage}
                        inputProps={{ min: 0, max: 100, step: "any" }}
                        sx={{ width: "100px" }}
                        disabled
                      />
                    </TableCell>
                    <TableCell
                      sx={{
                        p: 2,
                        verticalAlign: "top",
                        textAlign: "center",
                        borderRight: "1px solid var(--border-color)",
                      }}>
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
                        }}
                        placeholder={isReadOnly ? "-" : "Enter value"}
                        sx={{
                          width: "100px",
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: isReadOnly
                              ? "var(--bg-subtle)"
                              : "var(--bg-paper)",
                            "& fieldset": {
                              borderColor: isReadOnly
                                ? "var(--border-color)"
                                : "rgba(0, 0, 0, 0.4)",
                            },
                            "&:hover fieldset": {
                              borderColor: isReadOnly
                                ? "var(--border-color)"
                                : "#1976d2",
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: "#1976d2",
                              borderWidth: "2px",
                            },
                          },
                          "& .MuiOutlinedInput-input": {
                            color: isReadOnly
                              ? "var(--text-muted)"
                              : "var(--text-primary)",
                            fontWeight: isReadOnly ? 400 : 600,
                          },
                        }}
                        disabled={isReadOnly}
                      />
                    </TableCell>
                    <TableCell sx={{ p: 2, verticalAlign: "top" }}>
                      <TextField
                        size="small"
                        value={kpi.remarks || ""}
                        onChange={(e) =>
                          handleKpiFieldChange(index, "remarks", e.target.value)
                        }
                        placeholder="-"
                        multiline
                        maxRows={2}
                        inputProps={{ readOnly: true }}
                        sx={{
                          width: "100%",
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "var(--bg-paper)",
                            "& fieldset": {
                              borderColor: "var(--border-color)",
                            },
                            "&:hover fieldset": {
                              borderColor: "var(--border-color)",
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: "var(--border-color)",
                            },
                          },
                        }}
                        disabled
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box
            sx={{
              textAlign: "center",
              py: 6,
              borderRadius: 2,
              border: "2px dashed",
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "50px",
            }}>
            <Typography
              variant="body1"
              sx={{ color: "text.secondary", fontWeight: 500 }}>
              {isCreate && !selectedEmployee
                ? "Please select an Employee to load Performance Objectives"
                : "No Performance Objectives available"}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default EvaluationFormModalFields;
