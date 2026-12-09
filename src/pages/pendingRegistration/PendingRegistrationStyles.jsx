import { auroraPageSx, auroraHeaderSx } from "../../styles/auroraSx";
import { styled } from "@mui/material/styles";
import { Tabs, Tab } from "@mui/material";

export const StyledTabs = styled(Tabs)(({ theme }) => ({
  backgroundColor: "var(--bg-paper)",
  borderRadius: "0",
  minHeight: 48,
  "& .MuiTabs-indicator": {
    backgroundColor: theme.palette.primary.main,
    height: 3,
  },
  "& .MuiTabs-flexContainer": {
    paddingLeft: 0,
    paddingRight: 0,
  },
}));

export const StyledTab = styled(Tab)(({ theme }) => ({
  textTransform: "uppercase",
  fontWeight: 600,
  fontSize: "0.875rem",
  minHeight: 48,
  paddingTop: 12,
  paddingBottom: 12,
  paddingLeft: 20,
  paddingRight: 20,
  color: theme.palette.text.secondary,
  "&.Mui-selected": {
    color: "var(--accent-on-bg)",
  },
  "&:hover": {
    color: "var(--accent-on-bg)",
    backgroundColor: "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
  },
  transition: theme.transitions.create(["color", "background-color"], {
    duration: theme.transitions.duration.standard,
  }),
}));

export const pendingRegistrationStyles = {
  mainContainer: {
    width: "100%",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--bg-subtle)",
    overflow: "hidden",
    minWidth: 0,
    ...auroraPageSx,
  },

  contentContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
  },

  headerContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
    flexShrink: 0,
    minHeight: "72px",
    padding: "16px 14px",
    backgroundColor: "var(--bg-paper)",
    borderBottom: "1px solid var(--border-color)",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    gap: "0",
    ...auroraHeaderSx,
  },

  headerContainerMobile: {
    alignItems: "flex-start",
    justifyContent: "flex-start",
    flexDirection: "column",
    minHeight: "auto",
    padding: "12px 14px",
    gap: "16px",
  },

  headerContainerTablet: {
    alignItems: "flex-start",
    justifyContent: "flex-start",
    flexDirection: "column",
    minHeight: "auto",
    padding: "16px",
    gap: "16px",
  },

  headerTitle: {
    display: "flex",
    alignItems: "center",
    width: "auto",
    justifyContent: "flex-start",
  },

  headerTitleMobile: {
    width: "100%",
  },

  headerTitleText: {
    fontSize: "1.5rem",
    fontWeight: 500,
    color: "var(--accent-on-bg)",
    letterSpacing: "0.5px",
  },

  headerTitleTextMobile: {
    fontSize: "1.25rem",
  },

  headerTitleTextVerySmall: {
    fontSize: "1.125rem",
  },

  headerPaper: {
    borderRadius: "8px 8px 0 0",
    backgroundColor: "var(--bg-paper)",
  },

  tabsSection: {
    flexShrink: 0,
    minHeight: "56px",
    backgroundColor: "var(--bg-paper)",
    borderBottom: "1px solid var(--border-color)",
  },

  tabsContainer: {
    flex: 1,
    overflow: "hidden",
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
  },

  tabsStyled: {
    "& .MuiTab-root": {
      textTransform: "none",
      fontWeight: 600,
      fontSize: "0.8125rem",
      minHeight: "56px",
      padding: "12px 16px",
      color: "var(--text-muted)",
      transition: "all 0.2s ease-in-out",
      "&.Mui-selected": {
        color: "var(--accent-on-bg)",
        fontWeight: 700,
      },
      "&:hover": {
        color: "var(--accent-on-bg)",
        backgroundColor: "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
      },
    },
    "& .MuiTabs-indicator": {
      backgroundColor: "var(--palette-primary)",
      height: "3px",
    },
  },

  tabsStyledVerySmall: {
    "& .MuiTab-root": {
      fontSize: "0.6875rem",
      padding: "12px 8px",
    },
  },

  alertContainer: {
    p: 2,
  },

  tabPanel: {
    height: "100%",
    overflow: "hidden",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
  },

  tabBadge: {
    "& .MuiBadge-badge": {
      fontSize: "0.6875rem",
      minWidth: "18px",
      height: "18px",
      borderRadius: "50%",
      top: -2,
      right: -6,
    },
  },

  tabBadgeVerySmall: {
    "& .MuiBadge-badge": {
      fontSize: "0.625rem",
      minWidth: "16px",
      height: "16px",
    },
  },

  errorContainer: {
    p: 4,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },

  errorIcon: {
    fontSize: "4rem",
    color: "error.main",
  },

  searchBarContainer: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    width: "auto",
    justifyContent: "flex-start",
  },

  searchBarContainerMobile: {
    width: "100%",
    justifyContent: "flex-end",
    gap: 1.5,
  },

  searchBarContainerTablet: {
    width: "100%",
    justifyContent: "flex-end",
    gap: 1.5,
  },

  searchBarContainerVerySmall: {
    gap: 1,
  },

  filterTooltip: {
    cursor: "pointer",
  },

  filterIconButton: (hasActiveFilters) => ({
    width: "36px",
    height: "36px",
    border: `1px solid ${hasActiveFilters ? "#1976d2" : "#ccc"}`,
    borderRadius: "8px",
    backgroundColor: hasActiveFilters ? "rgba(25, 118, 210, 0.04)" : "var(--bg-paper)",
    color: hasActiveFilters ? "#1976d2" : "var(--text-muted)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: hasActiveFilters
        ? "rgba(25, 118, 210, 0.08)"
        : "var(--bg-subtle)",
      borderColor: hasActiveFilters ? "#1976d2" : "var(--accent-on-bg)",
    },
  }),

  filterIconButtonIcon: {
    fontSize: "1.125rem",
  },

  filterControlLabel: (hasActiveFilters) => ({
    margin: 0,
    border: `1px solid ${hasActiveFilters ? "#1976d2" : "#ccc"}`,
    borderRadius: "8px",
    paddingLeft: "8px",
    paddingRight: "12px",
    height: "36px",
    backgroundColor: hasActiveFilters ? "rgba(25, 118, 210, 0.04)" : "var(--bg-paper)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: hasActiveFilters
        ? "rgba(25, 118, 210, 0.08)"
        : "var(--bg-subtle)",
      borderColor: hasActiveFilters ? "#1976d2" : "var(--accent-on-bg)",
    },
    "& .MuiFormControlLabel-label": {
      fontSize: "0.75rem",
      fontWeight: 600,
      color: hasActiveFilters ? "#1976d2" : "var(--text-muted)",
      letterSpacing: "0.5px",
    },
  }),

  filterLabelBox: {
    display: "flex",
    alignItems: "center",
    fontSize: "0.875rem",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  searchTextField: {
    flex: "0 0 auto",
    "& .MuiInputBase-input": {
      fontSize: "0.875rem",
      "&::placeholder": {
        opacity: 0.7,
      },
    },
  },

  searchTextFieldVerySmall: {
    flex: 1,
    "& .MuiInputBase-input": {
      fontSize: "0.8125rem",
      "&::placeholder": {
        opacity: 0.7,
      },
    },
  },

  searchInputProps: (isLoading, isVerySmall, isMobile) => ({
    height: "36px",
    width: isVerySmall ? "100%" : isMobile ? "280px" : "320px",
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
    color: isLoading ? "action.disabled" : "action.active",
    fontSize: isVerySmall ? "1.125rem" : "1.25rem",
    marginRight: 1,
  }),

  searchProgress: {
    color: "var(--accent-on-bg)",
    marginLeft: 1,
  },

  filterDialog: {
    borderRadius: 3,
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
  },

  filterDialogMobile: {
    margin: 0,
    width: "100%",
    maxHeight: "100%",
    borderRadius: 0,
  },

  filterDialogTitle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 0,
    marginBottom: 1,
  },

  filterDialogTitleLeft: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },

  filterIcon: {
    fontSize: "1.25rem",
    color: "var(--accent-on-bg)",
  },

  filterDialogTitleText: {
    fontWeight: 600,
    fontSize: "1.125rem",
    color: "text.primary",
  },

  filterDialogTitleTextMobile: {
    fontSize: "1rem",
  },

  selectAllButton: {
    textTransform: "uppercase",
    fontSize: "0.75rem",
    fontWeight: 600,
    padding: "4px 12px",
    borderRadius: 2,
    minWidth: "auto",
  },

  datePickerContainer: (isMobile) => ({
    gap: isMobile ? 2 : 3,
    flexDirection: isMobile ? "column" : "row",
    pt: 1,
    display: "flex",
  }),

  filterDialogContent: (isMobile) => ({
    padding: isMobile ? "16px 24px" : "20px 24px",
  }),

  filterDialogActions: (isMobile) => ({
    padding: isMobile ? "16px 24px 24px" : "8px 24px 20px",
    justifyContent: "space-between",
  }),

  dialogActionsContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "flex-end",
  },

  dialogButtonsContainer: (isMobile) => ({
    flexDirection: isMobile ? "column" : "row",
    gap: isMobile ? 1 : 2,
    width: isMobile ? "100%" : "auto",
    display: "flex",
  }),

  cancelButton: (isMobile) => ({
    textTransform: "uppercase",
    fontWeight: 600,
    color: "text.secondary",
    borderColor: "divider",
    paddingX: 3,
    paddingY: 1,
    borderRadius: 2,
    width: isMobile ? "100%" : "auto",
    "&:hover": {
      borderColor: "text.secondary",
      backgroundColor: "action.hover",
    },
  }),

  applyFiltersButton: (isMobile) => ({
    textTransform: "uppercase",
    fontWeight: 600,
    paddingX: 3,
    paddingY: 1,
    borderRadius: 2,
    boxShadow: "none",
    width: isMobile ? "100%" : "auto",
    "&:hover": {
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
    },
  }),

  confirmDialog: {
    borderRadius: 3,
    padding: 2,
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    textAlign: "center",
  },

  confirmIconContainer: {
    display: "flex",
    justifyContent: "center",
    marginBottom: 2,
  },

  confirmIcon: {
    width: 60,
    height: 60,
    borderRadius: "50%",
    backgroundColor: "#ff4400",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  confirmIconText: {
    color: "white",
    fontSize: "1.875rem",
    fontWeight: "normal",
  },

  confirmTitle: {
    fontWeight: 600,
    color: "var(--accent-on-bg)",
    marginBottom: 0,
  },

  confirmContent: {
    padding: 0,
    textAlign: "center",
  },

  confirmMessage: {
    marginBottom: 2,
    fontSize: "1rem",
    color: "var(--text-primary)",
    fontWeight: 400,
  },

  confirmEmployeeInfo: {
    fontSize: "0.875rem",
    color: "var(--text-muted)",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  confirmActions: {
    justifyContent: "center",
    padding: 0,
    marginTop: 3,
    gap: 2,
  },

  confirmCancelButton: {
    textTransform: "uppercase",
    fontWeight: 600,
    borderColor: "#d1d5db",
    color: "#4b5563",
    paddingX: 3,
    paddingY: 1,
    borderRadius: 2,
    "&:hover": {
      borderColor: "#9ca3af",
      backgroundColor: "rgba(107, 114, 128, 0.04)",
    },
  },

  confirmActionButton: (buttonColor) => ({
    textTransform: "uppercase",
    fontWeight: 600,
    backgroundColor: buttonColor === "success" ? "#4caf50" : "#f44336",
    paddingX: 3,
    paddingY: 1,
    borderRadius: 2,
    "&:hover": {
      backgroundColor: buttonColor === "success" ? "#388e3c" : "#d32f2f",
    },
  }),
};
