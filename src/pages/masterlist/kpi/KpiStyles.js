import { auroraPageSx, auroraHeaderSx } from "../../../styles/auroraSx";
export const kpiStyles = {
  container: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    ...auroraPageSx,
  },

  header: (isMobile, isTablet) => ({
    display: "flex",
    alignItems: isMobile || isTablet ? "flex-start" : "center",
    justifyContent: isMobile || isTablet ? "flex-start" : "space-between",
    flexDirection: isMobile || isTablet ? "column" : "row",
    flexShrink: 0,
    minHeight: isMobile || isTablet ? "auto" : "72px",
    padding: isMobile ? "12px 14px" : isTablet ? "16px" : "16px 14px",
    backgroundColor: "var(--bg-paper)",
    borderBottom: "none",
    boxShadow: "none",
    gap: isMobile || isTablet ? "16px" : "0",
    ...auroraHeaderSx,
  }),

  headerContent: (isMobile, isTablet, isVerySmall) => ({
    display: "flex",
    alignItems: "center",
    gap: isVerySmall ? 1 : isMobile || isTablet ? 2 : 1.4,
    width: isMobile || isTablet ? "100%" : "auto",
    justifyContent: "flex-start",
  }),

  headerTitle: (isVerySmall, isMobile) => ({
    fontSize: isVerySmall ? "1rem" : isMobile ? "1.125rem" : "1.5rem",
    fontWeight: 500,
    color: "var(--accent-on-bg)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  }),

  searchContainer: (isVerySmall) => ({
    display: "flex",
    alignItems: "center",
    gap: isVerySmall ? 1 : 1.5,
  }),

  searchTextField: (isVerySmall, isLoading) => ({
    height: "36px",
    width: isVerySmall ? "100%" : "320px",
    minWidth: isVerySmall ? "160px" : "200px",
    backgroundColor: "var(--bg-paper)",
    transition: "all 0.2s ease-in-out",
    "& .MuiOutlinedInput-root": {
      height: "36px",
      "& fieldset": {
        borderColor: "var(--border-color)",
        transition: "border-color 0.2s ease-in-out",
      },
      "&:hover fieldset": {
        borderColor: "var(--accent-on-bg)",
      },
      "&.Mui-focused fieldset": {
        borderColor: "var(--accent-on-bg)",
        borderWidth: "2px",
      },
      "&.Mui-disabled": {
        backgroundColor: "var(--bg-subtle)",
      },
    },
  }),

  searchIcon: (isLoading, isVerySmall) => ({
    color: isLoading ? "#ccc" : "var(--text-muted)",
    marginRight: 1,
    fontSize: isVerySmall ? "1.125rem" : "1.25rem",
  }),

  searchProgress: {
    marginLeft: 1,
  },

  searchInput: (isVerySmall) => ({
    flex: isVerySmall ? 1 : "0 0 auto",
    "& .MuiInputBase-input": {
      fontSize: isVerySmall ? "0.8125rem" : "0.875rem",
      "&::placeholder": {
        opacity: 0.7,
      },
    },
  }),

  mainContent: {
    flex: 1,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--bg-paper)",
  },

  tableContainer: (isMobile) => ({
    flex: 1,
    overflow: "auto",
    backgroundColor: "var(--bg-paper)",
    "& .MuiTableCell-head": {
      backgroundColor: "var(--bg-paper)",
      fontWeight: 700,
      fontSize: isMobile ? "0.875rem" : "1.125rem",
      color: "var(--accent-on-bg)",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      borderBottom: "none",
      position: "sticky",
      top: 0,
      zIndex: 10,
      height: isMobile ? "44px" : "48px",
      padding: isMobile ? "6px 12px" : "8px 16px",
    },
    "& .MuiTableCell-body": {
      fontSize: isMobile ? "0.875rem" : "1rem",
      color: "var(--text-primary)",
      borderBottom: "1px solid var(--border-color)",
      padding: isMobile ? "6px 12px" : "8px 16px",
      height: isMobile ? "48px" : "52px",
      backgroundColor: "var(--bg-paper)",
    },
    "& .MuiTableRow-root": {
      transition: "background-color 0.2s ease-in-out",
      "&:hover": {
        backgroundColor: "var(--bg-subtle)",
        cursor: "pointer",
        "& .MuiTableCell-root": {
          backgroundColor: "transparent",
        },
      },
    },
  }),

  table: (isMobile) => ({
    minWidth: isMobile ? 600 : 800,
  }),

  tableHeaderCell: (isMobile, width) => ({
    width: width,
    minWidth: width,
  }),

  loadingCell: {
    py: 4,
  },

  loadingSpinner: {
    color: "var(--accent-on-bg)",
  },

  errorText: (isMobile) => ({
    fontSize: isMobile ? "0.875rem" : "1rem",
  }),

  tableRow: (theme) => ({
    cursor: "pointer",
    "&:hover": {
      backgroundColor: theme.palette.primary.main
        ? `${theme.palette.primary.main}0A`
        : "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
      "& .MuiTableCell-root": {
        backgroundColor: "transparent",
      },
    },
    transition: "background-color 0.2s ease",
  }),

  idCell: (isMobile) => ({
    width: isMobile ? "60px" : "80px",
    minWidth: isMobile ? "60px" : "80px",
    fontWeight: 600,
    color: "var(--accent-on-bg)",
  }),

  positionCell: (isMobile) => ({
    width: isMobile ? "200px" : "400px",
    minWidth: isMobile ? "200px" : "400px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontWeight: 600,
  }),

  superiorCell: (isMobile, isNoSuperior) => ({
    width: isMobile ? "180px" : "300px",
    minWidth: isMobile ? "180px" : "300px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: "var(--text-muted)",
    fontStyle: isNoSuperior ? "italic" : "normal",
  }),

  metricsCell: (isMobile) => ({
    width: isMobile ? "80px" : "120px",
    minWidth: isMobile ? "80px" : "120px",
  }),

  metricsIcon: (hasMetrics, isMobile) => ({
    color: hasMetrics ? "#4caf50" : "#f44336",
    fontSize: isMobile ? "1.25rem" : "1.5rem",
  }),

  noDataCell: (isMobile) => ({
    py: 8,
    borderBottom: "none",
    color: "var(--text-muted)",
    fontSize: isMobile ? "0.875rem" : "1rem",
  }),

  noDataContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },

  noDataTitle: (isMobile) => ({
    fontSize: isMobile ? "1rem" : "1.125rem",
  }),

  noDataSubtitle: (isMobile) => ({
    fontSize: isMobile ? "0.75rem" : "0.875rem",
  }),

  paginationContainer: (isMobile) => ({
    borderTop: "none",
    backgroundColor: "var(--bg-paper)",
    flexShrink: 0,
    "& .MuiTablePagination-root": {
      color: "var(--text-muted)",
      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
        {
          fontSize: isMobile ? "0.75rem" : "0.875rem",
          fontWeight: 500,
        },
      "& .MuiTablePagination-select": {
        fontSize: isMobile ? "0.75rem" : "0.875rem",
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
  }),

  paginationToolbar: (isMobile) => ({
    "& .MuiTablePagination-toolbar": {
      paddingLeft: isMobile ? "16px" : "24px",
      paddingRight: isMobile ? "16px" : "24px",
      minHeight: isMobile ? "48px" : "52px",
    },
  }),

  dialogPaper: {
    borderRadius: 3,
  },

  dialogIconContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    mb: 1,
  },

  dialogIcon: {
    fontSize: "3.75rem",
    color: "#ff4400",
  },

  dialogTitle: {
    fontWeight: "bold",
    textAlign: "center",
    color: "var(--accent-on-bg)",
  },

  dialogContent: {
    textAlign: "center",
  },

  dialogSubtext: {
    mt: 1,
  },

  dialogActions: {
    display: "flex",
    justifyContent: "center",
    width: "100%",
    gap: 2,
    mb: 2,
  },

  dialogButton: {
    borderRadius: 2,
    minWidth: 80,
  },
};
