// Aurora Store page look, as MUI `sx` fragments, for the pages that build
// their header with Box + style objects instead of <PageContainer>.
// Spread them into a page's container/header styles:
//   mainContainer:   { ...auroraPageSx, display: "flex", ... }
//   headerContainer: { display: "flex", padding: ..., ...auroraHeaderSx }
// The header fragment restyles whatever MUI controls a page puts in its
// header (title, buttons, icon buttons, search field, archived/filter
// toggles) into the translucent white look on the navy bar, so every page
// matches without changing its markup.

const ON_HEADER_BG = "rgba(255, 255, 255, 0.16)";
const ON_HEADER_BG_HOVER = "rgba(255, 255, 255, 0.28)";
const ON_HEADER_BORDER = "rgba(255, 255, 255, 0.32)";
const ON_HEADER_BORDER_HOVER = "rgba(255, 255, 255, 0.55)";

const onHeaderControl = {
  color: "#fff !important",
  backgroundColor: `${ON_HEADER_BG} !important`,
  border: `1px solid ${ON_HEADER_BORDER} !important`,
  boxShadow: "none !important",
  transform: "none !important",
  borderRadius: "8px",
  "&:hover": {
    backgroundColor: `${ON_HEADER_BG_HOVER} !important`,
    borderColor: `${ON_HEADER_BORDER_HOVER} !important`,
  },
  "&.Mui-disabled": {
    color: "rgba(255, 255, 255, 0.55) !important",
    backgroundColor: "rgba(255, 255, 255, 0.08) !important",
    borderColor: "rgba(255, 255, 255, 0.18) !important",
  },
};

export const auroraPageSx = {
  height: "100%",
  flex: 1,
  minHeight: 0,
  backgroundColor: "var(--bg-paper)",
  borderRadius: "12px",
  overflow: "hidden",
  boxShadow: "0 2px 12px var(--shadow)",
};

export const auroraHeaderSx = {
  backgroundColor: "var(--palette-primary)",
  color: "#fff",
  borderBottom: "none",
  // colors for the shared SearchBar / filter / archived controls
  "--ctl-fg": "#fff",
  "--ctl-bg": ON_HEADER_BG,
  "--ctl-bg-hover": ON_HEADER_BG_HOVER,
  "--ctl-border": ON_HEADER_BORDER,
  "--ctl-border-hover": ON_HEADER_BORDER_HOVER,
  "--ctl-muted": "rgba(255, 255, 255, 0.75)",
  boxShadow: "none",
  '[data-theme="dark"] &': {
    backgroundColor: "var(--palette-primary-dark)",
    borderBottom: "1px solid var(--border-color)",
  },

  // Title
  "& .MuiTypography-root": {
    color: "#fff !important",
  },
  "& .header, & h1, & h2, & h3, & h4, & h5, & h6": {
    color: "#fff !important",
  },

  // Buttons
  "& .MuiButton-root": {
    ...onHeaderControl,
    height: "34px",
    fontWeight: 600,
    textTransform: "none",
  },
  "& .MuiIconButton-root": {
    ...onHeaderControl,
  },

  // Search field
  "& .MuiInputBase-root": {
    color: "#fff !important",
    backgroundColor: `${ON_HEADER_BG} !important`,
    borderRadius: "8px",
    "&.Mui-disabled": {
      backgroundColor: "rgba(255, 255, 255, 0.08) !important",
    },
  },
  "& .MuiInputBase-input": {
    color: "#fff !important",
    WebkitTextFillColor: "#fff !important",
    "&::placeholder": {
      color: "rgba(255, 255, 255, 0.75) !important",
      opacity: "1 !important",
    },
  },
  "& .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root fieldset": {
    borderColor: `${ON_HEADER_BORDER} !important`,
    borderWidth: "1px !important",
  },
  "& .MuiOutlinedInput-root:hover fieldset, & .MuiOutlinedInput-root.Mui-focused fieldset":
    {
      borderColor: `${ON_HEADER_BORDER_HOVER} !important`,
    },
  "& .MuiInputAdornment-root, & .MuiInputBase-root .MuiSvgIcon-root": {
    color: "rgba(255, 255, 255, 0.85) !important",
  },
  "& .MuiSelect-icon": {
    color: "#fff !important",
  },

  // Archived / filter toggles (FormControlLabel + Checkbox)
  "& .MuiFormControlLabel-root": {
    ...onHeaderControl,
    height: "34px",
    "& .MuiFormControlLabel-label": {
      color: "#fff !important",
    },
  },
  "& .MuiFormControlLabel-root:has(.Mui-checked)": {
    backgroundColor: "#d32f2f !important",
    borderColor: "#d32f2f !important",
  },
  "& .MuiCheckbox-root, & .MuiSwitch-root .MuiSvgIcon-root": {
    color: "rgba(255, 255, 255, 0.85) !important",
    "&.Mui-checked": {
      color: "#fff !important",
    },
  },

  "& .MuiCircularProgress-root": {
    color: "#fff !important",
  },
  "& .MuiChip-root": {
    border: "1px solid rgba(255, 255, 255, 0.5)",
  },
};
