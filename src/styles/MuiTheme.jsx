import { useEffect, useMemo, useState } from "react";
import {
  alpha,
  lighten,
  createTheme,
  ThemeProvider as MuiThemeProvider,
} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { useAppTheme } from "./Themecontext";
import { getPalette } from "../utils/paletteUtils";

// Global MUI look, ported from Aurora Store but in SEDAR colors:
// Poppins font, rounded dialogs, palette-colored loading shimmer, tooltips,
// and icon sizes that follow the Text & Icon Size setting.

const FONT = '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif';
const SEDAR_ORANGE = "#ff9800";

// MUI's default icon sizes, scaled by the user's Icon Size setting
// (--icon-scale, see utils/displaySize.js). An sx fontSize still wins.
const ICON_REM = { small: 1.25, medium: 1.5, large: 2.1875 };

const usePalettePrimary = () => {
  // Copy: the palette picker edits palette objects in place, so a new object
  // is needed for React to see the change.
  const read = () => ({
    ...getPalette(localStorage.getItem("selectedPalette")),
  });
  const [palette, setPalette] = useState(read);
  useEffect(() => {
    const onChange = () => setPalette(read());
    window.addEventListener("paletteChanged", onChange);
    return () => window.removeEventListener("paletteChanged", onChange);
  }, []);
  return palette;
};

const buildTheme = ({ isDark, palette }) => {
  const primary = palette.primary;
  // Navy is unreadable on a dark background, so lighten it there.
  const accent = isDark ? lighten(primary, 0.6) : primary;

  return createTheme({
    palette: {
      mode: isDark ? "dark" : "light",
      primary: {
        main: primary,
        light: palette.light,
        dark: palette.dark,
        contrastText: "#ffffff",
      },
      secondary: { main: SEDAR_ORANGE, contrastText: "#121212" },
      background: isDark
        ? { default: "#161b26", paper: "#1f2533" }
        : { default: "#f5f7fb", paper: "#ffffff" },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: FONT,
      // MUI scales every rem size from this; 13 is a touch smaller than the
      // default 14, like Aurora Store.
      fontSize: 13,
      button: { fontWeight: 600, letterSpacing: "0.3px" },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { fontFamily: FONT },
        },
      },

      MuiSvgIcon: {
        styleOverrides: {
          root: ({ ownerState }) => {
            const rem = ICON_REM[ownerState.fontSize ?? "medium"];
            return rem
              ? { fontSize: `calc(${rem}rem * var(--icon-scale, 1))` }
              : {};
          },
        },
      },

      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: "var(--palette-primary, #213d70)",
            color: "#ffffff",
            fontFamily: FONT,
            fontSize: "0.75rem",
            fontWeight: 600,
            borderRadius: "8px",
            padding: "6px 12px 6px 20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            letterSpacing: "0.1px",
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              left: "-5px",
              top: "50%",
              transform: "translateY(-50%)",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: SEDAR_ORANGE,
            },
          },
          arrow: { color: "var(--palette-primary, #213d70)" },
        },
      },

      // ── Dialogs ─────────────────────────────────────────────
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            fontFamily: FONT,
            backgroundColor: "var(--bg-main)",
            backgroundImage: "none",
            boxShadow: "0 8px 40px rgba(0, 0, 0, 0.14)",
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontFamily: FONT,
            fontSize: "0.95rem",
            fontWeight: 600,
            color: "var(--text-dialog-title)",
            padding: "16px 20px 12px",
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: "16px 20px",
            color: "var(--text-dialog-body)",
            "&::-webkit-scrollbar": { width: 4, height: 4 },
            "&::-webkit-scrollbar-thumb": {
              background: "var(--palette-primary, #213d70)",
              borderRadius: 4,
            },
            "&::-webkit-scrollbar-track": { background: "transparent" },
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: "12px 20px 16px",
            gap: 8,
            borderTop: "1px solid var(--border-color)",
          },
        },
      },

      // ── Form fields (Aurora's input-wrap look) ──────────────
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontFamily: FONT,
            backgroundColor: "var(--bg-paper)",
            "& .MuiOutlinedInput-notchedOutline": {
              borderWidth: 1.5,
              borderColor: "var(--border-color)",
              transition: "border-color 0.2s",
            },
            "&:hover:not(.Mui-disabled):not(.Mui-error) .MuiOutlinedInput-notchedOutline":
              { borderColor: alpha(primary, isDark ? 0.6 : 0.4) },
            "&.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline": {
              borderColor: accent,
              borderWidth: 1.5,
            },
          },
          input: { fontSize: "0.85rem" },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            fontFamily: FONT,
            fontSize: "0.85rem",
            "&.Mui-focused:not(.Mui-error)": { color: accent },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: { root: { fontSize: "0.68rem", marginLeft: 4 } },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            fontFamily: FONT,
            fontSize: "0.8rem",
            fontWeight: 500,
            textTransform: "none",
            "&.Mui-selected": { color: accent, fontWeight: 600 },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: { backgroundColor: SEDAR_ORANGE, height: 3, borderRadius: 3 },
        },
      },

      // ── Tables (colors and sizes are forced in styles/_tables.scss) ──
      MuiTableCell: {
        styleOverrides: {
          head: { padding: "14px 16px" },
          body: { padding: "13px 16px" },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: "none" } },
      },

      // ── Menus & buttons ─────────────────────────────────────
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            border: "1px solid var(--border-color)",
            boxShadow: "0 8px 24px var(--shadow)",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 8, fontFamily: FONT },
        },
      },

      // ── Loading ─────────────────────────────────────────────
      // Aurora-style shimmer tinted with the palette color.
      MuiSkeleton: {
        defaultProps: { animation: "wave" },
        styleOverrides: {
          root: {
            backgroundColor: alpha(primary, isDark ? 0.18 : 0.08),
            "&::after": {
              background: `linear-gradient(90deg, transparent, ${alpha(
                isDark ? "#ffffff" : primary,
                isDark ? 0.08 : 0.1,
              )}, transparent) !important`,
              animationDuration: "1.4s !important",
            },
          },
          text: { borderRadius: 6 },
          rounded: { borderRadius: 8 },
        },
      },
      MuiCircularProgress: {
        defaultProps: { thickness: 4.5 },
        styleOverrides: {
          colorPrimary: { color: accent },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { borderRadius: 4, backgroundColor: alpha(primary, 0.12) },
          bar: { borderRadius: 4 },
        },
      },
    },
  });
};

const MuiTheme = ({ children }) => {
  const { isDark } = useAppTheme();
  const palette = usePalettePrimary();
  const theme = useMemo(
    () => buildTheme({ isDark, palette }),
    [isDark, palette],
  );

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
};

export default MuiTheme;
