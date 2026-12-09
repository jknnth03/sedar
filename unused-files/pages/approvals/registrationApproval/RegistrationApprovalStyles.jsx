import { auroraPageSx, auroraHeaderSx } from "../../../styles/auroraSx";
import { alpha } from "@mui/material";

export const createRegistrationApprovalStyles = (theme) => ({
  mainContainer: {
    width: "100%",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    backgroundColor: "var(--bg-subtle)",
    ...auroraPageSx,
  },

  headerContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
    minHeight: "72px",
    padding: "16px 14px",
    backgroundColor: "var(--bg-paper)",
    borderBottom: "1px solid var(--border-color)",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    ...auroraHeaderSx,
  },

  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 2,
  },

  searchContainer: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },

  archivedCheckbox: (showArchived) => ({
    margin: 0,
    border: `1px solid ${showArchived ? "#d32f2f" : "#ccc"}`,
    borderRadius: "8px",
    paddingLeft: "8px",
    paddingRight: "12px",
    height: "36px",
    backgroundColor: showArchived ? "rgba(211, 47, 47, 0.04)" : "var(--bg-paper)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: showArchived ? "rgba(211, 47, 47, 0.08)" : "var(--bg-subtle)",
      borderColor: showArchived ? "#d32f2f" : "var(--accent-on-bg)",
    },
    "& .MuiFormControlLabel-label": {
      fontSize: "0.75rem",
      fontWeight: 600,
      color: showArchived ? "#d32f2f" : "var(--accent-on-bg)",
      letterSpacing: "0.5px",
    },
  }),

  searchTextField: (isLoading) => ({
    "& .MuiInputBase-input": {
      fontSize: "0.875rem",
      "&::placeholder": {
        opacity: 0.7,
      },
    },
    "& .MuiOutlinedInput-root": {
      height: "36px",
      width: "320px",
      backgroundColor: "var(--bg-paper)",
      transition: "all 0.2s ease-in-out",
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

  searchIcon: (isLoading) => ({
    color: isLoading ? "#ccc" : "var(--text-muted)",
    marginRight: 1,
    fontSize: "1.25rem",
  }),

  searchProgress: {
    marginLeft: 1,
  },

  tableMainContainer: {
    flex: 1,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--bg-paper)",
  },

  tableContainer: {
    flex: 1,
    overflow: "auto",
    backgroundColor: "var(--bg-subtle)",
    "& .MuiTableCell-head": {
      backgroundColor: "var(--bg-subtle)",
      fontWeight: 700,
      fontSize: "1.125rem",
      color: "var(--accent-on-bg)",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      borderBottom: "2px solid var(--border-color)",
      position: "sticky",
      top: 0,
      zIndex: 10,
      height: "48px",
      padding: "8px 16px",
    },
    "& .MuiTableCell-body": {
      fontSize: "1rem",
      color: "var(--text-primary)",
      borderBottom: "1px solid var(--border-color)",
      padding: "8px 16px",
      height: "52px",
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
  },

  table: {
    minWidth: 1500,
  },

  idCell: {
    width: "80px",
    minWidth: "80px",
  },

  titleCell: {
    width: "250px",
    minWidth: "250px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontWeight: 600,
  },

  submitterCell: {
    width: "200px",
    minWidth: "200px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  formTypeCell: {
    width: "150px",
    minWidth: "150px",
    fontSize: "0.75rem",
    backgroundColor: "var(--bg-subtle)",
    borderRadius: "4px",
    padding: "4px 8px",
    margin: "0 4px",
    color: "var(--accent-on-bg)",
  },

  statusCell: {
    width: "120px",
    minWidth: "120px",
  },

  dateCell: {
    width: "150px",
    minWidth: "150px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  tableRow: (theme) => ({
    cursor: "pointer",
    "&:hover": {
      backgroundColor: alpha(theme.palette.primary.main, 0.04),
      "& .MuiTableCell-root": {
        backgroundColor: "transparent",
      },
    },
    transition: "background-color 0.2s ease",
  }),

  loadingCell: {
    py: 4,
  },

  loadingProgress: {
    color: "var(--accent-on-bg)",
  },

  errorCell: {
    py: 4,
  },

  emptyStateContainer: {
    py: 8,
    borderBottom: "none",
    color: "var(--text-muted)",
    fontSize: "1rem",
  },

  emptyStateBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },

  statusChip: (status) => {
    const chipProps = {
      pending: {
        backgroundColor: "#fff3e0",
        color: "#ed6c02",
        borderColor: "#ff9800",
      },
      approved: {
        backgroundColor: "#e8f5e8",
        color: "#2e7d32",
        borderColor: "#4caf50",
      },
      rejected: {
        backgroundColor: "#ffebee",
        color: "#d32f2f",
        borderColor: "#f44336",
      },
    };

    const props = chipProps[status] || chipProps.pending;

    return {
      backgroundColor: props.backgroundColor,
      color: props.color,
      border: `1px solid ${props.borderColor}`,
      fontWeight: 600,
      fontSize: "0.6875rem",
      height: "24px",
      borderRadius: "12px",
      "& .MuiChip-label": {
        padding: "0 8px",
      },
    };
  },

  paginationContainer: {
    borderTop: "1px solid var(--border-color)",
    backgroundColor: "var(--bg-subtle)",
    flexShrink: 0,
    "& .MuiTablePagination-root": {
      color: "var(--text-muted)",
      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
        {
          fontSize: "0.875rem",
          fontWeight: 500,
        },
      "& .MuiTablePagination-select": {
        fontSize: "0.875rem",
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
  },

  paginationToolbar: {
    paddingLeft: "24px",
    paddingRight: "24px",
  },
});
