import { useEffect, useMemo } from "react";
import { Avatar, Box, Chip } from "@mui/material";
import { useWatch } from "react-hook-form";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";

// One icon + text line; not rendered while it has no value.
const InfoLine = ({ icon, children, color = "#4b5563" }) =>
  children ? (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 0.75,
        mt: 0.5,
        fontSize: "0.8125rem",
        lineHeight: 1.4,
        color: `${color} !important`,
        "& svg": { fontSize: "1rem", mt: "1px", color: `${color} !important` },
      }}>
      {icon}
      <span style={{ color: "inherit" }}>{children}</span>
    </Box>
  ) : null;

const EmployeeHeader = ({
  getValues,
  selectedGeneral,
  initialData,
  selectedPosition,
}) => {
  useWatch(); // keeps the card in step with what is being typed
  const formData = getValues();

  const formatAddress = () => {
    const localAddress = [
      formData?.local_address,
      selectedGeneral?.local_address,
      formData?.address?.local_address,
      selectedGeneral?.address?.local_address,
    ].find((value) => value && value.trim());

    // What is in the Address step right now.
    const formParts = [
      formData?.street,
      formData?.barangay_id?.name,
      formData?.city_municipality_id?.name,
      formData?.province_id?.name,
      formData?.region_id?.name,
      formData?.zip_code,
    ].filter(Boolean);

    // The saved address is used until the form no longer matches it.
    if (
      localAddress &&
      formParts.every((part) => localAddress.includes(String(part)))
    ) {
      return localAddress;
    }
    if (formParts.length > 0) return formParts.join(", ");

    const addressSources = [
      formData?.address,
      selectedGeneral?.address,
      formData,
      selectedGeneral,
      selectedGeneral?.address_info,
      formData?.address_info,
    ].filter(Boolean);

    for (const source of addressSources) {
      const parts = [
        source.street || source.street_address,
        source.barangay?.name || source.barangay,
        source.city_municipality?.name || source.city_municipality,
        source.province?.name || source.province,
        source.region?.name || source.region,
      ].filter(Boolean);

      if (parts.length > 0) return parts.join(", ");
    }

    return "";
  };

  // A photo that was just picked comes first, then the saved one.
  const pickedImage = formData?.image instanceof File ? formData.image : null;
  const pickedImageUrl = useMemo(
    () => (pickedImage ? URL.createObjectURL(pickedImage) : null),
    [pickedImage],
  );
  useEffect(
    () => () => {
      if (pickedImageUrl) URL.revokeObjectURL(pickedImageUrl);
    },
    [pickedImageUrl],
  );
  const imageUrl =
    [
      pickedImageUrl,
      formData?.image_data_url,
      formData?.general_info?.image_url,
      selectedGeneral?.general_info?.image_url,
      selectedGeneral?.image_url,
      formData?.image_url,
    ].find((url) => typeof url === "string" && url.trim()) || undefined;

  const getFullName = () => {
    if (formData?.full_name) return formData.full_name;
    if (selectedGeneral?.full_name) return selectedGeneral.full_name;

    const nameSources = [
      { ...selectedGeneral?.general_info, ...formData },
      selectedGeneral,
      formData,
    ];

    for (const source of nameSources) {
      if (source) {
        const parts = [
          source.last_name,
          source.first_name,
          source.middle_name,
        ]
          .map((part) => part?.trim())
          .filter(Boolean);

        if (parts.length > 0) return parts.join(", ");
      }
    }

    return "";
  };

  const getEmployeeCode = () => {
    const codeSources = [
      selectedGeneral?.employee_code,
      formData?.employee_code,
      formData?.id_number,
      selectedGeneral?.id_number,
      selectedGeneral?.general_info?.id_number,
    ];

    for (const code of codeSources) {
      if (code) {
        const prefix =
          selectedGeneral?.prefix ||
          formData?.prefix ||
          selectedGeneral?.general_info?.prefix;
        if (prefix?.name) {
          return `${prefix.name}-${code}`;
        }
        return code;
      }
    }

    return "";
  };

  const getPosition = () => {
    const positionSources = [
      formData?.position_title,
      formData?.submission_title?.submittable?.position?.title?.name,
      formData?.position?.name,
      selectedGeneral?.position?.name,
      selectedGeneral?.position_details?.position?.name,
      formData?.position_details?.position?.name,
      formData?.position,
      selectedGeneral?.position,
    ];

    for (const position of positionSources) {
      const name =
        typeof position === "object"
          ? position?.title_with_unit || position?.name
          : position;
      if (typeof name === "string" && name && name !== "N/A") return name;
    }

    return "";
  };

  const getCharging = () => {
    const chargingFromInitialData =
      initialData?.position_details?.charging?.name;
    const chargingFromSelectedPosition = selectedPosition?.charging?.name;
    const chargingFromFormPosition = formData?.position?.charging?.name;
    const chargingFromFormPositionDetails =
      formData?.position_details?.position?.charging?.name;
    const chargingFromSelectedGeneralPosition =
      selectedGeneral?.position?.charging?.name;
    const chargingFromSubmissionTitle =
      formData?.submission_title?.submittable?.position?.charging?.name;
    const chargingFromPositionDetailsEmployee =
      selectedGeneral?.position_details?.employee?.charging?.name;

    const chargingSources = [
      chargingFromInitialData,
      chargingFromSelectedPosition,
      chargingFromSubmissionTitle,
      chargingFromFormPosition,
      chargingFromFormPositionDetails,
      chargingFromSelectedGeneralPosition,
      chargingFromPositionDetailsEmployee,
      formData?.charging_name,
      formData?.charging?.name,
      formData?.charging,
      formData?.position_details?.charging?.name,
      formData?.department?.name,
      formData?.office?.name,
      formData?.unit?.name,
      formData?.division?.name,
      selectedGeneral?.position_details?.charging?.name,
      selectedGeneral?.general_info?.charging?.name,
    ];

    for (const charging of chargingSources) {
      if (typeof charging === "string" && charging && charging !== "N/A") {
        return charging;
      }
    }

    return "";
  };

  const getEmploymentType = () => {
    const employmentSources = [
      formData?.employment_types?.[0]?.employment_type_label,
    ];

    for (const employment of employmentSources) {
      if (employment && employment !== "N/A") return employment;
    }

    return "";
  };

  const getDevelopmentalAssignment = () => {
    const daSources = [
      formData?.general_info?.developmental_assignment,
      selectedGeneral?.general_info?.developmental_assignment,
      formData?.developmental_assignment,
      selectedGeneral?.developmental_assignment,
    ];

    for (const da of daSources) {
      if (da && da.is_in_da === true) {
        return da;
      }
    }

    return null;
  };

  const developmentalAssignment = getDevelopmentalAssignment();
  const fullName = getFullName();
  const employeeCode = getEmployeeCode();
  const employmentType = getEmploymentType();
  const initials = [formData?.first_name, formData?.last_name]
    .map((name) => name?.trim()?.[0] || "")
    .join("")
    .toUpperCase();

  // Nothing typed yet (first step of Create): no card.
  if (!fullName && !employeeCode) return null;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        fontFamily: "Roboto, Helvetica, Arial, sans-serif",
        bgcolor: "#f8f9fc",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
        px: 2.5,
        py: 1.5,
        mb: 3,
        // Same side inset as the fields under it (each step wraps them in px: 2).
        mx: 2,
      }}>
      <Avatar
        src={imageUrl}
        alt={fullName}
        sx={{
          width: 64,
          height: 64,
          flexShrink: 0,
          bgcolor: "rgb(33, 61, 112)",
          // "&&&" outweighs the wizard's `* { color: inherit !important }` (Employee.scss).
          "&&&": { color: "#fff !important" },
          fontSize: "1.25rem",
          fontWeight: 600,
          "& img": { objectPosition: "top" },
        }}>
        {initials || undefined}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "baseline",
            flexWrap: "wrap",
            columnGap: 1.5,
          }}>
          <Box
            sx={{
              fontSize: "1rem",
              fontWeight: 700,
              color: "var(--accent-on-bg) !important",
            }}>
            {fullName}
          </Box>
          <Box sx={{ fontSize: "0.8125rem", color: "#6b7280 !important" }}>
            {employeeCode}
          </Box>
        </Box>
        <InfoLine icon={<WorkOutlineIcon />}>
          {[getPosition(), getCharging()].filter(Boolean).join("  ·  ")}
        </InfoLine>
        <InfoLine icon={<PlaceOutlinedIcon />}>{formatAddress()}</InfoLine>
        {developmentalAssignment && (
          <InfoLine icon={<TrendingUpIcon />} color="#dc2626">
            {["UNDER DA", developmentalAssignment.position_title]
              .filter(Boolean)
              .join("  ·  ")}
          </InfoLine>
        )}
      </Box>

      {employmentType && (
        <Chip
          label={employmentType}
          size="small"
          variant="outlined"
          sx={{
            flexShrink: 0,
            fontWeight: 600,
            borderColor: "var(--accent-on-bg)",
            "& .MuiChip-label": { color: "var(--accent-on-bg) !important" },
          }}
        />
      )}
    </Box>
  );
};

export default EmployeeHeader;
