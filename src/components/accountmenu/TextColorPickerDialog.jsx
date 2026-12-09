import { useState } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import TextFormatIcon from "@mui/icons-material/TextFormat";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AppModal from "../../reusable-components/app-modal/AppModal";
import ColorPicker from "./ColorPicker";
import "./TextColorPickerDialog.scss";

// Text colors the user can change (account menu → Text Colors).
// Each one is a CSS variable used by the sidebar, app bar and dialogs.
const TEXT_COLOR_VARS = [
  {
    id: "sidebar-text",
    label: "Sidebar Text",
    cssVar: "--text-sidebar",
    defaultLight: "#374b73",
    defaultDark: "#d6dbe5",
  },
  {
    id: "sidebar-icon",
    label: "Sidebar Icons",
    cssVar: "--text-sidebar-icon",
    defaultLight: "#5b6b8a",
    defaultDark: "#a9b2c3",
  },
  {
    id: "appbar-text",
    label: "App Bar Text",
    cssVar: "--text-appbar",
    defaultLight: "#1a2740",
    defaultDark: "#d6dbe5",
  },
  {
    id: "appbar-icon",
    label: "App Bar Icons",
    cssVar: "--text-appbar-icon",
    followsPalette: true,
    defaultLight: "#213d70",
    defaultDark: "#213d70",
  },
  {
    id: "dialog-title",
    label: "Dialog Title",
    cssVar: "--text-dialog-title",
    followsPalette: true,
    defaultLight: "#213d70",
    defaultDark: "#213d70",
  },
  {
    id: "dialog-body",
    label: "Dialog Body Text",
    cssVar: "--text-dialog-body",
    defaultLight: "#374b73",
    defaultDark: "#a9b2c3",
  },
];

const GROUPS = [
  { label: "Sidebar", ids: ["sidebar-text", "sidebar-icon"] },
  { label: "App Bar", ids: ["appbar-text", "appbar-icon"] },
  { label: "Dialogs", ids: ["dialog-title", "dialog-body"] },
];

function getIsDark() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

// In dark mode a palette-linked text uses a lighter mix of the palette color,
// so dark palettes (like SEDAR navy) stay readable on the dark background.
const DARK_MIX = 0.4;
const FALLBACK_PRIMARY = "#213d70";

function getPalettePrimary() {
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--palette-primary")
      .trim() || FALLBACK_PRIMARY
  );
}

function mixWithWhite(hex, amount) {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  if (Number.isNaN(n)) return hex;
  const ch = (shift) => {
    const c = (n >> shift) & 255;
    return Math.round(c * amount + 255 * (1 - amount))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

const sameColor = (a, b) => (a || "").toLowerCase() === (b || "").toLowerCase();

// Default as a hex, for the swatches in the dialog.
function getDefault(item) {
  if (item.followsPalette) {
    const primary = getPalettePrimary();
    return getIsDark() ? mixWithWhite(primary, DARK_MIX) : primary;
  }
  return getIsDark() ? item.defaultDark : item.defaultLight;
}

// Default as CSS, so palette-linked texts change as soon as the palette does.
function getDefaultCss(item) {
  if (item.followsPalette) {
    const base = `var(--palette-primary, ${FALLBACK_PRIMARY})`;
    return getIsDark()
      ? `color-mix(in srgb, ${base} ${DARK_MIX * 100}%, white)`
      : base;
  }
  return getDefault(item);
}

// Light and dark keep separate custom colors.
function tcKey(cssVar) {
  return getIsDark() ? `tc_dark_${cssVar}` : `tc_${cssVar}`;
}

function getSaved(item) {
  return localStorage.getItem(tcKey(item.cssVar));
}

function applyTextColor(cssVar, value) {
  document.documentElement.style.setProperty(cssVar, value);
}

function initTextColors() {
  TEXT_COLOR_VARS.forEach((item) => {
    applyTextColor(item.cssVar, getSaved(item) || getDefaultCss(item));
  });
}

export { initTextColors };

// One-click colors shown on every row; "+" opens the full picker.
function getQuickColors(item) {
  const primary = getPalettePrimary();
  const list = [
    getDefault(item),
    primary,
    "#1a2740",
    "#5f5f5f",
    "#9e9e9e",
    "#ffffff",
  ];
  return list.filter(
    (c, i) => list.findIndex((x) => x.toLowerCase() === c.toLowerCase()) === i,
  );
}

const TextColorPickerDialog = ({ open, onClose }) => {
  const buildColorMap = () => {
    const map = {};
    TEXT_COLOR_VARS.forEach((item) => {
      map[item.id] = getSaved(item) || getDefault(item);
    });
    return map;
  };

  const [colors, setColors] = useState(buildColorMap);
  const [openGroup, setOpenGroup] = useState(GROUPS[0].label);
  const [pickerState, setPickerState] = useState(null);
  const isDark = getIsDark();

  // Re-read saved colors each time the dialog opens (the theme may have changed).
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setColors(buildColorMap());
  }

  const setColor = (item, hex) => {
    const isDefault = sameColor(hex, getDefault(item));
    applyTextColor(item.cssVar, isDefault ? getDefaultCss(item) : hex);
    if (isDefault) {
      localStorage.removeItem(tcKey(item.cssVar));
    } else {
      localStorage.setItem(tcKey(item.cssVar), hex);
    }
    setColors((prev) => ({ ...prev, [item.id]: hex }));
  };

  const handleMore = (e, id) => {
    e.stopPropagation();
    if (pickerState?.id === id) {
      setPickerState(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setPickerState({ id, position: { top: rect.bottom + 6, left: rect.left } });
  };

  const handleResetAll = () => {
    TEXT_COLOR_VARS.forEach((item) => {
      applyTextColor(item.cssVar, getDefaultCss(item));
      localStorage.removeItem(tcKey(item.cssVar));
    });
    setColors(buildColorMap());
    setPickerState(null);
  };

  const handleClose = () => {
    setPickerState(null);
    onClose();
  };

  const changedIn = (group) =>
    group.ids.filter((id) => {
      const item = TEXT_COLOR_VARS.find((t) => t.id === id);
      return item && !sameColor(colors[id], getDefault(item));
    }).length;

  const pickerItem = pickerState
    ? TEXT_COLOR_VARS.find((t) => t.id === pickerState.id)
    : null;

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      icon={<TextFormatIcon className="app-modal__header-icon" />}
      title="Text Colors">
      <div className="tcd" onClick={() => setPickerState(null)}>
        <div className="tcd-mode">
          <span>
            Editing colors for <strong>{isDark ? "Dark" : "Light"} Mode</strong>.
            Switch the theme to edit the other one.
          </span>
          <button
            type="button"
            className="tcd-reset-all"
            onClick={handleResetAll}>
            <RestartAltIcon fontSize="small" />
            Reset all
          </button>
        </div>

        {GROUPS.map((group) => {
          const isOpen = openGroup === group.label;
          const changed = changedIn(group);
          return (
            <div
              key={group.label}
              className={`tcd-group${isOpen ? " tcd-group--open" : ""}`}>
              <button
                type="button"
                className="tcd-group-head"
                aria-expanded={isOpen}
                onClick={() => setOpenGroup(isOpen ? null : group.label)}>
                <span className="tcd-group-title">{group.label}</span>
                {changed > 0 && (
                  <span className="tcd-group-badge">{changed} changed</span>
                )}
                <ExpandMoreIcon className="tcd-group-arrow" fontSize="small" />
              </button>

              {isOpen && (
                <div className="tcd-group-body">
                  {group.ids.map((id) => {
                    const item = TEXT_COLOR_VARS.find((t) => t.id === id);
                    if (!item) return null;
                    const current = colors[id];
                    const quick = getQuickColors(item);
                    const isCustom = !quick.some((c) => sameColor(c, current));
                    return (
                      <div key={id} className="tcd-row">
                        <span className="tcd-sample" style={{ color: current }}>
                          Aa
                        </span>
                        <span className="tcd-label">{item.label}</span>
                        <div className="tcd-swatches">
                          {quick.map((c, i) => (
                            <button
                              key={c}
                              type="button"
                              className={`tcd-swatch${sameColor(c, current) ? " tcd-swatch--selected" : ""}`}
                              style={{ background: c }}
                              title={i === 0 ? "Default" : c}
                              onClick={(e) => {
                                e.stopPropagation();
                                setColor(item, c);
                              }}>
                              {sameColor(c, current) && (
                                <CheckIcon className="tcd-swatch-check" />
                              )}
                            </button>
                          ))}
                          <button
                            type="button"
                            className={`tcd-swatch tcd-swatch--more${isCustom ? " tcd-swatch--selected" : ""}`}
                            style={isCustom ? { background: current } : undefined}
                            title="More colors"
                            onClick={(e) => handleMore(e, id)}>
                            {isCustom ? (
                              <CheckIcon className="tcd-swatch-check" />
                            ) : (
                              <AddIcon className="tcd-swatch-plus" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <p className="tcd-hint">
          The first color in each row is the default. Changes apply right away.
        </p>
      </div>

      {pickerItem && (
        <ColorPicker
          key={pickerItem.id}
          color={colors[pickerItem.id]}
          position={pickerState.position}
          onChange={(hex) => setColor(pickerItem, hex)}
          onClose={() => setPickerState(null)}
        />
      )}
    </AppModal>
  );
};

export default TextColorPickerDialog;
