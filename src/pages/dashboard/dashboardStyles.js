// Selected-card outline; follows the palette and reads on light and dark.
export const NAVY = "var(--accent-on-bg)";
export const MUTED = "var(--text-muted)";
export const OVERDUE = "#b3261e";
export const BORDER = "1px solid var(--border-color)";

export const BLUE = "#2f5597";
export const ORANGE = "#f05a1a";
export const OTHERS_COLOR = "#9aa3b2";
export const TEAM_COLORS = [
  "#257de0",
  "#f47230",
  "#00b894",
  "#f2a600",
  "#ee7fac",
  "#008a17",
  "#6a4ce2",
];

export const TILE_GRID = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: 1.5,
};

export const CARD_GRID = {
  display: "grid",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    md: "minmax(0, 7fr) minmax(0, 5fr)",
  },
  gap: 1.5,
};
