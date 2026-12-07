export const mdaMonitoringStyles = {
  filterDialog: {},
  filterDialogTitle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  filterDialogTitleLeft: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  filterDialogTitleText: {},
  filterIcon: {
    fontSize: "1.125rem",
  },
  selectAllButton: {},
  filterDialogContent: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    pt: 1,
  },
  filterDialogActions: {},
  dialogActionsContainer: {},
  dialogButtonsContainer: {},
  cancelButton: {},
  applyFiltersButton: {},
  searchBarContainer: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  searchBarContainerVerySmall: {
    gap: 1,
  },
  filterButton: {
    width: "36px",
    height: "36px",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    backgroundColor: "var(--bg-paper)",
    position: "relative",
    transition: "all 0.2s ease-in-out",
  },
  filterButtonActive: {
    borderColor: "rgba(0, 133, 49, 1)",
    backgroundColor: "rgba(0, 133, 49, 0.04)",
    "&:hover": {
      backgroundColor: "rgba(0, 133, 49, 0.08)",
      borderColor: "rgba(0, 133, 49, 1)",
    },
  },
  filterButtonInactive: {
    "&:hover": {
      backgroundColor: "var(--bg-subtle)",
      borderColor: "var(--accent-on-bg)",
    },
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
  filterCheckboxIcon: {},
  filterFormControlLabel: {
    margin: 0,
    borderRadius: "8px",
    paddingLeft: "8px",
    paddingRight: "12px",
    height: "36px",
    transition: "all 0.2s ease-in-out",
  },
  filterFormControlLabelActive: {
    border: "1px solid rgba(0, 133, 49, 1)",
    backgroundColor: "rgba(0, 133, 49, 0.04)",
    "&:hover": {
      backgroundColor: "rgba(0, 133, 49, 0.08)",
      borderColor: "rgba(0, 133, 49, 1)",
    },
    "& .MuiFormControlLabel-label": {
      fontSize: "0.75rem",
      fontWeight: 600,
      color: "rgba(0, 133, 49, 1)",
      letterSpacing: "0.5px",
    },
  },
  filterFormControlLabelInactive: {
    border: "1px solid var(--border-color)",
    backgroundColor: "var(--bg-paper)",
    "&:hover": {
      backgroundColor: "var(--bg-subtle)",
      borderColor: "var(--accent-on-bg)",
    },
    "& .MuiFormControlLabel-label": {
      fontSize: "0.75rem",
      fontWeight: 600,
      color: "var(--accent-on-bg)",
      letterSpacing: "0.5px",
    },
  },
  filterLabelBox: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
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
    },
  },
  searchTextFieldInput: {
    height: "36px",
    width: "320px",
    minWidth: "200px",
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
  },
  searchTextFieldInputVerySmall: {
    width: "100%",
    minWidth: "160px",
  },
  searchIcon: {
    color: "var(--text-muted)",
    marginRight: 1,
    fontSize: "1.25rem",
  },
  searchIconVerySmall: {
    fontSize: "1.125rem",
  },
  searchIconDisabled: {
    color: "#ccc",
    marginRight: 1,
  },
  searchProgress: {
    marginLeft: 1,
    color: "var(--accent-on-bg)",
  },
  headerTitleTypography: {
    paddingRight: "14px",
  },
};
