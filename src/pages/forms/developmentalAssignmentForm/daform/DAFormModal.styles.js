export const dialogPaperStyles = {
  width: "90vw",
  maxWidth: "960px", // two field columns; wider only stretches the fields
  maxHeight: "min(900px, 90vh)",
  m: 2,
  borderRadius: 1,
};

export const dialogTitleStyles = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  py: 1.5,
  px: 3,
  backgroundColor: "var(--bg-paper)",
  flexShrink: 0,
};

export const titleBoxStyles = {
  display: "flex",
  alignItems: "center",
  gap: 1.5,
};

export const descriptionIconStyles = {
  fontSize: "1.5rem",
  color: "var(--accent-on-bg)",
};

export const titleTypographyStyles = {
  fontWeight: 600,
  fontSize: "1.25rem",
  letterSpacing: "0.5px",
  color: "var(--text-primary)",
  textTransform: "uppercase",
};

export const editIconButtonStyles = {
  color: "rgba(0, 136, 32, 1)",
  ml: 1,
  padding: "8px",
  "&:hover": {
    backgroundColor: "rgba(76, 175, 80, 0.08)",
    transform: "scale(1.1)",
    transition: "all 0.2s ease-in-out",
  },
};

export const editIconStyles = (disabled) => ({
  fontSize: "1.25rem",
  opacity: disabled ? 0.26 : 1,
  "& path": {
    fill: disabled ? "rgba(0, 0, 0, 0.26)" : "rgba(0, 136, 32, 1)",
  },
});

export const cancelEditIconButtonStyles = {
  ml: 1,
  padding: "8px",
  "&:hover": {
    backgroundColor: "rgba(235, 0, 0, 0.08)",
    transform: "scale(1.1)",
    transition: "all 0.2s ease-in-out",
  },
};

export const editOffIconStyles = {
  fontSize: "1.25rem",
  "& path": { fill: "rgba(235, 0, 0, 1)" },
};

export const closeIconButtonStyles = {
  width: 32,
  height: 32,
  borderRadius: "50%",
  backgroundColor: "var(--bg-paper)",
  "&:hover": {
    backgroundColor: "#ffffffff",
    transition: "all 0.2s ease-in-out",
  },
};

export const closeIconStyles = {
  fontSize: "1.125rem",
  color: "var(--text-primary)",
};

export const dialogContentStyles = {
  pt: 1,
  px: 3,
  pb: 2,
  overflowY: "auto",
  backgroundColor: "var(--bg-paper)",
  flex: 1,
  "&::-webkit-scrollbar": {
    width: "8px",
  },
  "&::-webkit-scrollbar-track": {
    backgroundColor: "var(--bg-subtle)",
    borderRadius: "4px",
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "#c1c1c1",
    borderRadius: "4px",
    "&:hover": {
      backgroundColor: "#a1a1a1",
    },
  },
};

export const dialogActionsStyles = {
  px: 3,
  py: 2,
  backgroundColor: "var(--bg-paper)",
  gap: 1.5,
  justifyContent: "flex-end",
  flexShrink: 0,
};

export const saveButtonStyles = {
  minWidth: 120,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  backgroundColor: "#45a049",
  color: "white",
  borderRadius: "8px",
  padding: "12px 20px",
  height: "44px",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  "&:hover": {
    backgroundColor: "#3d8b41",
  },
  "&:disabled": {
    backgroundColor: "var(--bg-subtle)",
    color: "var(--text-muted)",
  },
};

export const resubmitButtonStyles = (enabled, isProcessing) => ({
  minWidth: 140,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  backgroundColor:
    enabled && !isProcessing ? "var(--palette-primary)" : "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
  color: "white",
  borderRadius: "8px",
  padding: "12px 20px",
  height: "44px",
  boxShadow: enabled && !isProcessing ? "0 2px 4px rgba(0,0,0,0.1)" : "none",
  "&:hover": {
    backgroundColor:
      enabled && !isProcessing ? "var(--palette-primary-dark)" : "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
  },
  "&:disabled": {
    backgroundColor: "color-mix(in srgb, var(--palette-primary) 30%, transparent)",
    color: "rgba(255, 255, 255, 0.5)",
  },
});

export const sectionTitleStyles = {
  fontWeight: 700,
  color: "var(--accent-on-bg)",
  mb: 1.5,
  fontSize: "1rem",
  letterSpacing: "0.5px",
  textTransform: "uppercase",
  paddingBottom: 1,
};

export const infoSectionContainerStyles = {
  display: "flex",
  flexDirection: "column",
  gap: 1.5,
  height: "100%",
};

export const infoSectionTitleStyles = {
  fontWeight: 700,
  color: "#1976d2",
  mb: 1.5,
  fontSize: "0.6875rem",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
};

export const infoFieldContainerStyles = {
  display: "flex",
  flexDirection: "column",
  gap: 0.5,
};

export const infoFieldLabelStyles = {
  fontSize: "0.6875rem",
  color: "#1976d2",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
};

export const infoFieldValueStyles = {
  fontSize: "0.875rem",
  color: "var(--text-primary)",
  fontWeight: 600,
  lineHeight: 1.3,
};

const baseInfoBox = {
  p: 2,
  border: "none",
  borderRadius: "4px",
  backgroundColor: "var(--bg-paper)",
  height: "100%",
};

const basePositionBox = {
  p: 2,
  border: "none",
  borderRadius: "4px",
  height: "100%",
};

export const infoBoxStyles = {
  employeeInfo1: baseInfoBox,
  employeeInfo2: baseInfoBox,
  employeeInfo3: baseInfoBox,
  positionInfo1: {
    ...basePositionBox,
    backgroundColor: "var(--bg-paper)",
  },
  positionInfo2: {
    ...basePositionBox,
    backgroundColor: "var(--bg-paper)",
  },
  kpiBox: {
    p: 2,
    border: "none",
    borderRadius: "4px",
    backgroundColor: "var(--bg-paper)",
  },
};

export const loadingContainerStyles = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "400px",
  gap: 2,
};

export const dateGridContainerStyles = {
  display: "grid",
  gridTemplateColumns: "repeat(2, 1fr)",
  gap: 3,
  mb: 2,
  "@media (max-width: 900px)": {
    gridTemplateColumns: "1fr",
    gap: 2,
  },
};
