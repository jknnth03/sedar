import { statusChipColors } from "../../../styles/statusChip";
import { auroraPageSx, auroraHeaderSx } from "../../../styles/auroraSx";
import { alpha, styled } from "@mui/material";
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
  paddingTop: 8,
  paddingBottom: 8,
  paddingLeft: 20,
  paddingRight: 20,
  color: theme.palette.text.secondary,
  "&.Mui-selected": {
    color: "var(--accent-on-bg)",
  },
  "&:hover": {
    color: "var(--accent-on-bg)",
    backgroundColor:
      "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
  },
  transition: theme.transitions.create(["color", "background-color"], {
    duration: theme.transitions.duration.standard,
  }),
}));

export const styles = {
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
    padding: "12px 14px",
    backgroundColor: "var(--bg-paper)",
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

  headerLeftSection: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },

  createIconButton: {
    backgroundColor: "var(--palette-primary)",
    color: "white",
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(33, 61, 112, 0.2)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "var(--palette-primary-dark)",
      boxShadow: "0 4px 12px rgba(33, 61, 112, 0.3)",
      transform: "translateY(-1px)",
    },
    "&:disabled": {
      backgroundColor: "var(--bg-subtle)",
      boxShadow: "none",
    },
  },

  createButtonFull: (isMobile) => ({
    backgroundColor: "var(--palette-primary)",
    height: isMobile ? "36px" : "38px",
    width: isMobile ? "auto" : "140px",
    minWidth: isMobile ? "100px" : "140px",
    padding: isMobile ? "0 16px" : "0 20px",
    textTransform: "none",
    fontWeight: 600,
    fontSize: isMobile ? "0.75rem" : "0.875rem",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(33, 61, 112, 0.2)",
    transition: "all 0.2s ease-in-out",
    "& .MuiButton-startIcon": {
      marginRight: isMobile ? "4px" : "8px",
    },
    "&:hover": {
      backgroundColor: "var(--palette-primary-dark)",
      boxShadow: "0 4px 12px rgba(33, 61, 112, 0.3)",
      transform: "translateY(-1px)",
    },
    "&:disabled": {
      backgroundColor: "var(--bg-subtle)",
      boxShadow: "none",
    },
  }),

  createButton: {
    backgroundColor: "var(--palette-primary)",
    height: "38px",
    width: "140px",
    textTransform: "none",
    fontWeight: 600,
    fontSize: "0.875rem",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(33, 61, 112, 0.2)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "var(--palette-primary-dark)",
      boxShadow: "0 4px 12px rgba(33, 61, 112, 0.3)",
      transform: "translateY(-1px)",
    },
    "&:disabled": {
      backgroundColor: "var(--bg-subtle)",
      boxShadow: "none",
    },
  },

  tabsSection: {
    flexShrink: 0,
    minHeight: "48px",
    backgroundColor: "var(--bg-paper)",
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
        backgroundColor:
          "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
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

  paginationContainer: {
    backgroundColor: "var(--bg-subtle)",
    flexShrink: 0,
    display: "flex",
    justifyContent: "center",
    "& .MuiTablePagination-root": {
      color: "var(--accent-on-bg)",
      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
        {
          fontSize: "0.875rem",
          fontWeight: 500,
          color: "var(--accent-on-bg)",
        },
      "& .MuiTablePagination-select": {
        fontSize: "0.875rem",
        color: "var(--accent-on-bg)",
      },
      "& .MuiSelect-icon": {
        color: "var(--accent-on-bg)",
      },
      "& .MuiIconButton-root": {
        color: "var(--accent-on-bg)",
        "&:hover": {
          backgroundColor:
            "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
        },
        "&.Mui-disabled": {
          color: "#ccc",
        },
      },
    },
    "& .MuiTablePagination-toolbar": {
      justifyContent: "center",
      paddingLeft: "24px",
      paddingRight: "24px",
    },
    "& .MuiTablePagination-spacer": {
      display: "none",
    },
  },

  filterDialog: {
    borderRadius: 3,
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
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

  selectAllButton: {
    textTransform: "uppercase",
    fontSize: "0.75rem",
    fontWeight: 600,
    padding: "4px 12px",
    borderRadius: 2,
    minWidth: "auto",
  },

  unselectAllButton: {
    borderColor: "#f44336",
    color: "#f44336",
    "&:hover": {
      borderColor: "#d32f2f",
      backgroundColor: "rgba(244, 67, 54, 0.04)",
    },
  },

  selectedChipBottom: {
    position: "absolute",
    left: "20px",
    display: "flex",
    alignItems: "center",
  },

  selectedCountChip: {
    backgroundColor: "#4caf50",
    color: "white",
    fontSize: "0.875rem",
    fontWeight: 600,
    height: "28px",
    "& .MuiChip-label": {
      px: 1.5,
      fontSize: "0.875rem",
    },
  },

  filterDialogContent: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 1,
    mt: 1,
  },

  filterCheckbox: {
    color: "var(--accent-on-bg)",
    "&.Mui-checked": {
      color: "var(--accent-on-bg)",
    },
  },

  filterFormControlLabel: {
    "& .MuiFormControlLabel-label": {
      fontSize: "0.875rem",
      fontWeight: 500,
    },
    margin: 0,
  },

  filterDialogActions: {
    p: 2.5,
    pt: 1,
    position: "relative",
  },

  dialogActionsContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
  },

  dialogButtonsContainer: {
    display: "flex",
    gap: 2,
  },

  cancelButton: {
    textTransform: "uppercase",
    fontWeight: 600,
    color: "text.secondary",
    borderColor: "divider",
    paddingX: 3,
    paddingY: 1,
    borderRadius: 2,
    "&:hover": {
      borderColor: "text.secondary",
      backgroundColor: "action.hover",
    },
  },

  applyFiltersButton: {
    textTransform: "uppercase",
    fontWeight: 600,
    paddingX: 3,
    paddingY: 1,
    borderRadius: 2,
    boxShadow: "none",
    "&:hover": {
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
    },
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

  filterIconButton: (hasActiveFilters) => ({
    width: "36px",
    height: "36px",
    border: `1px solid ${hasActiveFilters ? "#1976d2" : "#ccc"}`,
    borderRadius: "8px",
    backgroundColor: hasActiveFilters
      ? "rgba(25, 118, 210, 0.04)"
      : "var(--bg-paper)",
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
    backgroundColor: hasActiveFilters
      ? "rgba(25, 118, 210, 0.04)"
      : "var(--bg-paper)",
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

  filterCountChip: {
    height: 16,
    width: 16,
    fontSize: "0.625rem",
    backgroundColor: "#4caf50",
    color: "white",
    "& .MuiChip-label": {
      px: 0.5,
    },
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

  confirmDialog: {
    borderRadius: 3,
  },

  confirmDialogIconBox: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    mb: 1,
  },

  confirmDialogIcon: {
    fontSize: "3.75rem",
    color: "#ff4400",
  },

  confirmDialogTitle: {
    fontWeight: "bold",
    textAlign: "center",
    color: "var(--accent-on-bg)",
  },

  confirmDialogMessage: {
    gutterBottom: true,
    textAlign: "center",
  },

  confirmDialogSubmissionInfo: {
    color: "text.secondary",
    textAlign: "center",
    mt: 1,
  },

  confirmDialogActionsBox: {
    display: "flex",
    justifyContent: "center",
    width: "100%",
    gap: 2,
    mb: 2,
  },

  confirmCancelButton: {
    borderRadius: 2,
    minWidth: 80,
  },

  confirmActionButton: (confirmAction) => ({
    borderRadius: 2,
    minWidth: 80,
    ...(confirmAction === "update" && {
      backgroundColor: "rgba(0, 133, 49, 1)",
      "&:hover": {
        backgroundColor: "rgba(0, 100, 37, 1)",
      },
    }),
  }),

  tableContainerStyles: {
    flex: 1,
    overflow: "auto",
    backgroundColor: "#var(--bg-paper)",
    "& .MuiTableCell-head": {
      backgroundColor: "var(--bg-paper)",
      fontWeight: 700,
      fontSize: "1.125rem",
      color: "var(--accent-on-bg)",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      borderBottom: "none",
      position: "sticky",
      top: 0,
      zIndex: 10,
      height: "60px",
      padding: "8px 16px",
      whiteSpace: "nowrap",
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
    },
    "& .MuiTableBody-root .MuiTableRow-root:hover": {
      backgroundColor: "var(--bg-subtle)",
      cursor: "pointer",
      "& .MuiTableCell-root": {
        backgroundColor: "transparent",
      },
    },
    "& .MuiTableHead-root .MuiTableRow-root:hover": {
      backgroundColor: "transparent",
      cursor: "default",
    },
  },

  columnStyles: {
    id: { width: "60px", minWidth: "60px" },
    referenceNumber: { width: "160px", minWidth: "160px" },
    formName: { width: "200px", minWidth: "200px" },
    position: { width: "250px", minWidth: "250px" },
    employmentType: { width: "180px", minWidth: "180px" },
    status: { width: "150px", minWidth: "150px" },
    dateCreated: { width: "160px", minWidth: "160px" },
    history: { width: "80px", minWidth: "80px" },
    actions: { width: "80px", minWidth: "80px" },
  },

  cellContentStyles: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  statusChip: (config) => ({
    ...statusChipColors(config.color),
    fontWeight: 600,
    fontSize: "0.6875rem",
    height: "24px",
    borderRadius: "12px",
    "& .MuiChip-label": {
      padding: "0 8px",
    },
  }),

  tableRowHover: (theme) => ({
    cursor: "pointer",
    "&:hover": {
      backgroundColor: alpha(theme.palette.primary.main, 0.04),
      "& .MuiTableCell-root": {
        backgroundColor: "transparent",
      },
    },
    transition: "background-color 0.2s ease",
  }),

  referenceNumberCell: {
    fontWeight: 600,
    color: "#1976d2",
  },

  formNameCell: {
    fontWeight: 600,
  },

  historyIconButton: (theme) => ({
    color: "var(--accent-on-bg)",
    "&:hover": {
      backgroundColor: alpha(theme.palette.primary.main, 0.1),
    },
  }),

  actionIconButton: (theme) => ({
    color: "var(--accent-on-bg)",
    "&:hover": {
      backgroundColor: alpha(theme.palette.primary.main, 0.1),
    },
  }),

  actionMenu: (theme) => ({
    minWidth: 150,
    "& .MuiMenuItem-root": {
      fontSize: "0.875rem",
      padding: "8px 16px",
      "&:hover": {
        backgroundColor: alpha(theme.palette.primary.main, 0.08),
      },
    },
  }),

  cancelMenuItem: {
    color: "#d32f2f",
    "&:hover": {
      backgroundColor: alpha("#d32f2f", 0.08),
    },
  },

  cancelMenuItemDisabled: {
    color: "rgba(0, 0, 0, 0.26)",
    "&:hover": {
      backgroundColor: "transparent",
    },
  },

  noDataContainer: {
    py: 8,
    borderBottom: "none",
    color: "var(--text-muted)",
    fontSize: "1rem",
  },

  noDataBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    height: "100%",
    justifyContent: "center",
    gap: 2,
  },

  historyDialog: {
    borderRadius: 3,
    minHeight: "600px",
    maxHeight: "90vh",
  },

  historyDialogContent: {
    px: 4,
    py: 4,
    backgroundColor: "var(--bg-paper)",
    position: "relative",
  },

  historyCloseButton: {
    position: "absolute",
    right: 16,
    top: 16,
    color: "var(--accent-on-bg)",
    "&:hover": {
      backgroundColor: "var(--bg-subtle)",
    },
  },

  historyTitle: {
    fontWeight: 700,
    color: "var(--accent-on-bg)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    mb: 3,
    display: "flex",
    alignItems: "center",
    fontSize: "1.125rem",
  },

  historyTitleAccent: {
    width: 4,
    height: 24,
    backgroundColor: "#FF4500",
    borderRadius: 1,
    mr: 2,
  },

  historyTimelineIcon: {
    color: "#FF4500",
    fontSize: "1.5rem",
    ml: 0.5,
  },

  historyInfoContainer: {
    mb: 4,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    pl: 3,
  },

  historyInfoBox: {
    flex: 1,
    mr: 3,
  },

  historyInfoBoxLast: {
    flex: 0.4,
  },

  historyInfoTitle: {
    color: "var(--accent-on-bg)",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.3px",
    mb: 1,
    fontSize: "0.875rem",
  },

  historyInfoText: {
    color: "var(--text-muted)",
    fontSize: "1rem",
  },

  timelineContainer: {
    pl: 2,
  },

  timelineStepContainer: {
    position: "relative",
    display: "flex",
    alignItems: "flex-start",
  },

  timelineConnector: (isCompleted, activity) => ({
    position: "absolute",
    left: "15px",
    top: "32px",
    width: "2px",
    height: "40px",
    backgroundColor: isCompleted
      ? (
          activity.event_type ||
          activity.status ||
          activity.action ||
          ""
        ).toLowerCase() === "rejected" ||
        (
          activity.event_type ||
          activity.status ||
          activity.action ||
          ""
        ).toLowerCase() === "returned"
        ? "#d32f2f"
        : "#4CAF50"
      : "var(--bg-subtle)",
    zIndex: 1,
  }),

  timelineIcon: (isCompleted, activity, statusColor) => ({
    width: 32,
    height: 32,
    borderRadius: "50%",
    backgroundColor: isCompleted
      ? (
          activity.event_type ||
          activity.status ||
          activity.action ||
          ""
        ).toLowerCase() === "rejected" ||
        (
          activity.event_type ||
          activity.status ||
          activity.action ||
          ""
        ).toLowerCase() === "returned"
        ? "#d32f2f"
        : statusColor
      : "var(--bg-subtle)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "1rem",
    fontWeight: "bold",
    zIndex: 2,
    position: "relative",
  }),

  timelineContent: {
    ml: 3,
    flex: 1,
    p: 2.5,
    backgroundColor: "var(--bg-paper)",
    borderRadius: 2,
    border: "1px solid var(--border-color)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    },
  },

  timelineContentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  timelineEventType: (activity) => ({
    fontWeight: 600,
    color:
      (
        activity.event_type ||
        activity.status ||
        activity.action ||
        ""
      ).toLowerCase() === "rejected" ||
      (
        activity.event_type ||
        activity.status ||
        activity.action ||
        ""
      ).toLowerCase() === "returned"
        ? "#d32f2f"
        : "var(--accent-on-bg)",
    fontSize: "1rem",
    textTransform: "uppercase",
    mb: 1,
  }),

  timelineDescription: {
    color: "var(--text-muted)",
    mb: 1,
  },

  timelineTimestamp: {
    color: "var(--text-muted)",
    fontSize: "0.8125rem",
  },

  timelineVladmirTag: {
    color: "var(--text-muted)",
    display: "block",
    mt: 0.5,
    fontFamily: "monospace",
  },

  timelineActorInfo: {
    textAlign: "right",
  },

  timelineActorName: {
    color: "var(--text-primary)",
    fontWeight: 600,
    fontSize: "0.875rem",
  },

  timelineActorPosition: {
    color: "var(--accent-on-bg)",
    display: "block",
    fontSize: "0.875rem",
    fontWeight: 500,
    mt: 0.5,
  },

  timelineDescriptionReason: {
    color: "#d32f2f",
  },

  noHistoryContainer: {
    textAlign: "center",
    py: 8,
  },

  noHistoryIcon: {
    fontSize: "4rem",
    color: "#ccc",
    mb: 2,
  },

  loadingCell: {
    py: 4,
  },

  loadingSpinner: {
    color: "var(--accent-on-bg)",
  },

  errorCell: {
    py: 4,
  },
};
