export const kpiModalStyles = {
  dialog: {
    height: "80vh",
    width: "100%",
  },
  dialogTitle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    pb: 1,
    backgroundColor: "var(--bg-paper)",
  },
  titleBox: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  titleIcon: {
    color: "var(--accent-on-bg)",
  },
  titleText: {
    fontWeight: 600,
  },
  editButton: {
    ml: 1,
    padding: "8px",
    "&:hover": {
      backgroundColor: "rgba(0, 136, 32, 0.08)",
      transform: "scale(1.1)",
      transition: "all 0.2s ease-in-out",
    },
  },
  editIcon: {
    fontSize: "1.25rem",
    "& path": {
      fill: "rgba(0, 136, 32, 1)",
    },
  },
  editIconDisabled: {
    fontSize: "1.25rem",
    "& path": {
      fill: "rgba(0, 0, 0, 0.26)",
    },
  },
  cancelEditButton: {
    ml: 1,
    padding: "8px",
    "&:hover": {
      backgroundColor: "rgba(235, 0, 0, 0.08)",
      transform: "scale(1.1)",
      transition: "all 0.2s ease-in-out",
    },
  },
  cancelEditIcon: {
    fontSize: "1.25rem",
    "& path": {
      fill: "rgba(235, 0, 0, 1)",
    },
  },
  closeButtonBox: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    backgroundColor: "var(--bg-paper)",
    "&:hover": {
      backgroundColor: "var(--bg-subtle)",
    },
    transition: "all 0.2s ease-in-out",
  },
  closeIcon: {
    fontSize: "1.125rem",
    color: "var(--text-primary)",
  },
  dialogContent: {
    backgroundColor: "var(--bg-paper)",
    pt: 2,
  },
  infoBox: {
    mb: 3,
    p: 2,
    backgroundColor: "var(--bg-subtle)",
    borderRadius: 2,
  },
  infoSubtitle: {
    variant: "subtitle2",
    color: "text.secondary",
    gutterBottom: true,
  },
  infoText: {
    variant: "body1",
    fontWeight: 600,
  },
  distributionBox: {
    mb: 2,
    display: "flex",
    alignItems: "center",
    gap: 2,
  },
  distributionText: {
    variant: "body1",
    fontWeight: 600,
  },
  distributionStatus: (isValid) => ({
    px: 2,
    py: 0.5,
    borderRadius: 1,
    backgroundColor: isValid ? "#e8f5e8" : "#ffebee",
    color: isValid ? "#2e7d32" : "#c62828",
    fontWeight: 600,
    fontSize: "0.875rem",
  }),
  tableContainer: {
    maxHeight: 400,
  },
  tableHeader: {
    fontWeight: 600,
    backgroundColor: "var(--bg-subtle)",
  },
  tableHeaderDistribution: {
    fontWeight: 600,
    backgroundColor: "var(--bg-subtle)",
    width: "140px",
    whiteSpace: "nowrap",
  },
  tableHeaderTarget: {
    fontWeight: 600,
    backgroundColor: "var(--bg-subtle)",
    width: "120px",
  },
  tableHeaderActions: {
    fontWeight: 600,
    backgroundColor: "var(--bg-subtle)",
    width: "80px",
  },
  selectField: (isReadOnly) => ({
    backgroundColor: isReadOnly ? "var(--bg-subtle)" : "var(--bg-paper)",
  }),
  textField: (isReadOnly) => ({
    backgroundColor: isReadOnly ? "var(--bg-subtle)" : "var(--bg-paper)",
  }),
  percentageField: (isReadOnly) => ({
    backgroundColor: isReadOnly ? "var(--bg-subtle)" : "var(--bg-paper)",
    "& .MuiInputBase-root": {
      paddingRight: "8px",
    },
    "& .MuiInputAdornment-root": {
      marginLeft: "4px",
    },
  }),
  addButtonBox: {
    mt: 2,
    display: "flex",
    justifyContent: "flex-start",
  },
  addButton: {
    borderColor: "var(--accent-on-bg)",
    color: "var(--accent-on-bg)",
    "&:hover": {
      borderColor: "var(--accent-on-bg)",
      backgroundColor: "color-mix(in srgb, var(--palette-primary) 8%, transparent)",
    },
  },
  dialogActions: {
    px: 3,
    py: 2,
    backgroundColor: "var(--bg-paper)",
  },
  saveButton: {
    backgroundColor: "#4CAF50 !important",
    color: "white !important",
    fontWeight: 600,
    textTransform: "uppercase",
    px: 3,
    py: 1,
    borderRadius: "8px",
    border: "none !important",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    "&:hover": {
      backgroundColor: "#45a049 !important",
      border: "none !important",
    },
    "&:disabled": {
      backgroundColor: "var(--bg-subtle) !important",
      color: "var(--text-muted) !important",
      border: "none !important",
    },
  },
};
