import { auroraPageSx, auroraHeaderSx } from "../../../../styles/auroraSx";
export const daFormStyles = {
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

  headerLeftSection: (isMobile, isTablet, isVerySmall) => ({
    display: "flex",
    alignItems: "center",
    gap: isVerySmall ? 1 : isMobile || isTablet ? 2 : 1.4,
    width: isMobile || isTablet ? "100%" : "auto",
    justifyContent: "flex-start",
  }),

  headerTitle: (isVerySmall, isMobile) => ({
    fontSize: isVerySmall ? "1.125rem" : isMobile ? "1.25rem" : "1.5rem",
    fontWeight: 500,
    color: "var(--accent-on-bg)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  }),

  createButton: (isVerySmall, isLoadingState) => ({
    height: "36px",
    backgroundColor: "var(--palette-primary)",
    color: "white",
    textTransform: "uppercase",
    fontWeight: 600,
    fontSize: isVerySmall ? "0.6875rem" : "0.75rem",
    padding: isVerySmall ? "0 12px" : "0 16px",
    borderRadius: "8px",
    whiteSpace: "nowrap",
    minWidth: isVerySmall ? "auto" : "120px",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      backgroundColor: "rgb(23, 51, 102)",
      boxShadow: "0 4px 8px rgba(33, 61, 112, 0.3)",
    },
    "&:disabled": {
      backgroundColor: "var(--bg-subtle)",
      color: "var(--text-muted)",
    },
    "& .MuiButton-startIcon": {
      marginRight: isVerySmall ? "4px" : "8px",
      marginLeft: 0,
    },
  }),

  headerRightSection: (isVerySmall) => ({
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

  filterIcon: {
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

  searchField: (isVerySmall) => ({
    flex: isVerySmall ? 1 : "0 0 auto",
    "& .MuiInputBase-input": {
      fontSize: isVerySmall ? "0.8125rem" : "0.875rem",
      "&::placeholder": {
        opacity: 0.7,
      },
    },
  }),

  searchInputProps: (isLoadingState, isVerySmall) => ({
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

  searchIcon: (isLoadingState, isVerySmall) => ({
    color: isLoadingState ? "#ccc" : "var(--text-muted)",
    marginRight: 1,
    fontSize: isVerySmall ? "1.125rem" : "1.25rem",
  }),

  searchLoader: {
    marginLeft: 1,
    color: "var(--accent-on-bg)",
  },

  tabPanelContainer: (value, index) => ({
    height: "100%",
    minWidth: 0,
    display: value === index ? "flex" : "none",
    flexDirection: "column",
  }),

  tabPanelInner: {
    height: "100%",
    minWidth: 0,
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },

  contentContainer: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
  },

  tabBadge: {
    "& .MuiBadge-badge": {
      minWidth: "8px",
      height: "8px",
      borderRadius: "50%",
      padding: 0,
      top: "8px",
      right: "-10px",
    },
  },

  datePickerContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    pt: 1,
  },
};
