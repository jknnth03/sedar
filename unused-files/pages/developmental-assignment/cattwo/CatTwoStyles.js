import { auroraPageSx, auroraHeaderSx } from "../../../styles/auroraSx";
export const catTwoStyles = {
  mainContainer: {
    width: "100%",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--bg-subtle)",
    minWidth: 0,
    ...auroraPageSx,
  },
  innerContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  headerContainer: (isMobile, isTablet) => ({
    display: "flex",
    alignItems: isMobile || isTablet ? "flex-start" : "center",
    justifyContent: isMobile || isTablet ? "flex-start" : "space-between",
    flexDirection: isMobile || isTablet ? "column" : "row",
    flexShrink: 0,
    minHeight: isMobile || isTablet ? "auto" : "72px",
    padding: isMobile ? "12px 14px" : isTablet ? "16px" : "16px 14px",
    backgroundColor: "var(--bg-paper)",
    borderBottom: "1px solid var(--border-color)",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    gap: isMobile || isTablet ? "16px" : "0",
    ...auroraHeaderSx,
  }),
  headerTitle: (isVerySmall, isMobile) => ({
    fontSize: isVerySmall ? "1.125rem" : isMobile ? "1.25rem" : "1.5rem",
    fontWeight: 500,
    color: "var(--accent-on-bg)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  }),
  tabPanelContainer: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
  },
  tabPanelInner: {
    height: "100%",
    minWidth: 0,
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  filterDialog: {
    borderRadius: "12px",
  },
  filterDialogTitle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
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
    color: "var(--accent-on-bg)",
  },
  selectAllButton: {
    textTransform: "uppercase",
    fontSize: "0.6875rem",
    fontWeight: 600,
  },
  datePickerContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    pt: 1,
  },
  filterDialogActions: {
    padding: "16px 24px",
  },
  dialogActionsContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "flex-end",
  },
  dialogButtonsContainer: {
    display: "flex",
    gap: 1,
  },
  cancelButton: {
    textTransform: "uppercase",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  applyFiltersButton: {
    textTransform: "uppercase",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  searchBarContainer: (isVerySmall) => ({
    display: "flex",
    alignItems: "center",
    gap: isVerySmall ? 1 : 1.5,
  }),
  filterIconButton: (hasActiveFilters, iconColor) => ({
    width: "36px",
    height: "36px",
    border: `1px solid ${hasActiveFilters ? "rgba(0, 133, 49, 1)" : "#ccc"}`,
    borderRadius: "8px",
    backgroundColor: hasActiveFilters ? "rgba(0, 133, 49, 0.04)" : "var(--bg-paper)",
    color: iconColor,
    position: "relative",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: hasActiveFilters ? "rgba(0, 133, 49, 0.08)" : "var(--bg-subtle)",
      borderColor: hasActiveFilters
        ? "rgba(0, 133, 49, 1)"
        : "var(--accent-on-bg)",
    },
  }),
  filterCalendarIcon: {
    fontSize: "1.125rem",
  },
  filterBadge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    backgroundColor: "rgba(0, 133, 49, 1)",
    color: "white",
    borderRadius: "50%",
    width: "16px",
    height: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.625rem",
    fontWeight: 600,
  },
  filterCheckboxLabel: (hasActiveFilters) => ({
    margin: 0,
    border: `1px solid ${hasActiveFilters ? "rgba(0, 133, 49, 1)" : "#ccc"}`,
    borderRadius: "8px",
    paddingLeft: "8px",
    paddingRight: "12px",
    height: "36px",
    backgroundColor: hasActiveFilters ? "rgba(0, 133, 49, 0.04)" : "var(--bg-paper)",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: hasActiveFilters ? "rgba(0, 133, 49, 0.08)" : "var(--bg-subtle)",
      borderColor: hasActiveFilters
        ? "rgba(0, 133, 49, 1)"
        : "var(--accent-on-bg)",
    },
    "& .MuiFormControlLabel-label": {
      fontSize: "0.75rem",
      fontWeight: 600,
      color: hasActiveFilters ? "rgba(0, 133, 49, 1)" : "var(--accent-on-bg)",
      letterSpacing: "0.5px",
    },
  }),
  filterLabelBox: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
  },
  searchIcon: (isLoading, isVerySmall) => ({
    color: isLoading ? "#ccc" : "var(--text-muted)",
    marginRight: 1,
    fontSize: isVerySmall ? "1.125rem" : "1.25rem",
  }),
  searchProgress: {
    marginLeft: 1,
    color: "var(--accent-on-bg)",
  },
  searchInputProps: (isVerySmall) => ({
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
  searchTextField: (isVerySmall) => ({
    flex: isVerySmall ? 1 : "0 0 auto",
    "& .MuiInputBase-input": {
      fontSize: isVerySmall ? "0.8125rem" : "0.875rem",
      "&::placeholder": {
        opacity: 0.7,
      },
    },
  }),
  badgeStyle: {
    "& .MuiBadge-badge": {
      fontSize: "0.75rem",
      minWidth: 18,
      height: 18,
    },
  },
  confirmDialogTitle: {
    fontWeight: 600,
  },
  confirmDialogContent: {
    mt: 1,
    fontSize: "0.875rem",
    color: "var(--text-muted)",
    fontWeight: 500,
    textTransform: "uppercase",
  },
};

export const styledTabsConfig = (theme) => ({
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
});

export const styledTabConfig = (theme) => ({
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
});
