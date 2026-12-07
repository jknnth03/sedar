import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Grid, TextField, Typography, Box } from "@mui/material";
import dayjs from "dayjs";
import { sectionTitleStyles } from "../MDAForm/MDAFornModal.styles";

const infoSectionContainerStyles = {
  padding: 1,
  border: "none",
  borderRadius: "4px",
  minHeight: "120px",
  height: "auto",
};

const infoFieldContainerStyles = {
  mb: 2,
};

const infoFieldLabelStyles = {
  fontWeight: "bold",
  color: "var(--accent-on-bg)",
  marginBottom: 0.5,
  fontSize: "0.6875rem",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
};

const infoFieldValueStyles = {
  fontSize: "0.875rem",
  fontWeight: 600,
  lineHeight: 1.3,
  color: "var(--text-primary)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
};

const infoBoxStyles = {
  employeeInfo1: { width: "210px" },
  employeeInfo2: { width: "360px" },
  birthPlaceInfo: { width: "220px" },
  tinInfo: { width: "210px" },
};

const addressGridStyles = {
  marginTop: -5,
  marginBottom: -9,
};

const sectionHeaderStyles = {
  fromPosition: {
    marginTop: 1,
    marginBottom: 2,
    marginLeft: 2,
  },
  toPosition: {
    marginTop: -1,
    marginBottom: 2,
    marginLeft: 2,
  },
};

const InfoSection = ({ children }) => (
  <Box sx={infoSectionContainerStyles}>{children}</Box>
);

const InfoField = ({ label, value }) => {
  const displayValue =
    typeof value === "object" && value !== null
      ? value.name || value.code || value.id || "-"
      : value || "-";

  return (
    <Box sx={infoFieldContainerStyles}>
      <Typography variant="subtitle2" sx={infoFieldLabelStyles}>
        {label}
      </Typography>
      <Typography variant="body2" sx={infoFieldValueStyles}>
        {displayValue}
      </Typography>
    </Box>
  );
};

const MDAEvaluationRecommendationModalFields = ({
  isCreate,
  isReadOnly,
  currentMode,
  submissionId,
}) => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();

  const formValues = watch();

  const formatDate = (date) => {
    if (!date) return "-";
    const d = dayjs(date);
    if (!d.isValid()) return "-";
    return d.format("MMMM D, YYYY");
  };

  const getDisplayValue = (value) => {
    if (typeof value === "object" && value !== null) {
      return value.name || value.code || value.id || "-";
    }
    return value || "-";
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Grid container spacing={0}>
          <Grid item xs={12} md={3}>
            <Box sx={infoBoxStyles.employeeInfo1}>
              <InfoSection>
                <InfoField
                  label="Employee Code"
                  value={getDisplayValue(formValues.employee_number)}
                />
                <InfoField
                  label="Gender"
                  value={getDisplayValue(formValues.gender)}
                />
                <InfoField
                  label="Nationality"
                  value={getDisplayValue(formValues.nationality)}
                />
              </InfoSection>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={infoBoxStyles.employeeInfo2}>
              <InfoSection>
                <InfoField
                  label="Full Name"
                  value={getDisplayValue(formValues.employee_name)}
                />
                <InfoField
                  label="Birth Date"
                  value={formatDate(formValues.birth_date)}
                />
                <InfoField
                  label="Civil Status"
                  value={getDisplayValue(formValues.civil_status)}
                />
              </InfoSection>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={infoBoxStyles.birthPlaceInfo}>
              <InfoSection>
                <InfoField
                  label="Birth Place"
                  value={getDisplayValue(formValues.birth_place)}
                />
                <InfoField
                  label="SSS Number"
                  value={getDisplayValue(formValues.sss_number)}
                />
                <InfoField
                  label="PhilHealth Number"
                  value={getDisplayValue(formValues.philhealth_number)}
                />
              </InfoSection>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={infoBoxStyles.tinInfo}>
              <InfoSection>
                <InfoField
                  label="TIN Number"
                  value={getDisplayValue(formValues.tin_number)}
                />
                <InfoField
                  label="Pag-IBIG Number"
                  value={getDisplayValue(formValues.pag_ibig_number)}
                />
                <InfoField
                  label="Effective Date"
                  value={formatDate(formValues.effective_date)}
                />
              </InfoSection>
            </Box>
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12} sx={addressGridStyles}>
        <InfoSection>
          <InfoField
            label="Address"
            value={getDisplayValue(formValues.address)}
          />
        </InfoSection>
      </Grid>

      <Grid item xs={12} sx={{ mb: 3 }}>
        <Typography
          variant="h6"
          sx={{ ...sectionTitleStyles, ...sectionHeaderStyles.fromPosition }}>
          FROM POSITION
        </Typography>
        <Grid container spacing={1.6}>
          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Position Title From"
              value={getDisplayValue(formValues.from_position_title)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Job Level From"
              value={getDisplayValue(formValues.from_job_level)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Job Rate From"
              value={getDisplayValue(formValues.from_job_rate)}
              fullWidth
              type="number"
              disabled={true}
              inputProps={{
                step: "0.01",
                min: "0",
              }}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Department From"
              value={getDisplayValue(formValues.from_department)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Sub Unit From"
              value={getDisplayValue(formValues.from_sub_unit)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Allowance From"
              value={getDisplayValue(formValues.from_allowance)}
              fullWidth
              type="number"
              disabled={true}
              inputProps={{
                step: "0.01",
                min: "0",
              }}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Additional Rate From"
              value={getDisplayValue(formValues.from_additional_rate)}
              fullWidth
              type="number"
              disabled={true}
              inputProps={{
                step: "0.01",
                min: "0",
              }}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12} sx={{ mb: 3 }}>
        <Typography
          variant="h6"
          sx={{ ...sectionTitleStyles, ...sectionHeaderStyles.toPosition }}>
          TO POSITION
        </Typography>
        <Grid container spacing={1.6}>
          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Position"
              value={getDisplayValue(formValues.to_position_title)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Job Level To"
              value={getDisplayValue(formValues.to_job_level)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <Controller
              name="to_job_rate"
              control={control}
              rules={{
                required: "Job rate is required",
                pattern: {
                  value: /^\d+(\.\d{1,2})?$/,
                  message: "Please enter a valid amount",
                },
              }}
              render={({ field: { value, ...field } }) => (
                <TextField
                  {...field}
                  value={value || ""}
                  label="Job Rate To *"
                  type="number"
                  fullWidth
                  error={!!errors.to_job_rate}
                  helperText={errors.to_job_rate?.message}
                  disabled={isReadOnly}
                  inputProps={{
                    step: "0.01",
                    min: "0",
                  }}
                />
              )}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Department To"
              value={getDisplayValue(formValues.to_department)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <TextField
              label="Sub Unit To"
              value={getDisplayValue(formValues.to_sub_unit)}
              fullWidth
              disabled={true}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <Controller
              name="to_allowance"
              control={control}
              rules={{
                pattern: {
                  value: /^\d+(\.\d{1,2})?$/,
                  message: "Please enter a valid amount",
                },
              }}
              render={({ field: { value, ...field } }) => (
                <TextField
                  {...field}
                  value={value || ""}
                  label="Allowance To *"
                  type="number"
                  fullWidth
                  error={!!errors.to_allowance}
                  helperText={errors.to_allowance?.message}
                  disabled={isReadOnly}
                  inputProps={{
                    step: "0.01",
                    min: "0",
                  }}
                />
              )}
            />
          </Grid>

          <Grid item sx={{ width: "336px", minWidth: "336px" }}>
            <Controller
              name="to_additional_rate"
              control={control}
              rules={{
                pattern: {
                  value: /^\d+(\.\d{1,2})?$/,
                  message: "Please enter a valid amount",
                },
              }}
              render={({ field: { value, ...field } }) => (
                <TextField
                  {...field}
                  value={value || ""}
                  label="Additional Rate To"
                  type="number"
                  fullWidth
                  error={!!errors.to_additional_rate}
                  helperText={errors.to_additional_rate?.message}
                  disabled={isReadOnly}
                  inputProps={{
                    step: "0.01",
                    min: "0",
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default MDAEvaluationRecommendationModalFields;
