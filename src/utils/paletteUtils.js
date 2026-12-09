// Color palettes for the account menu → Palette Picker.
// The first one is SEDAR's own navy theme and is the default.
export const DEFAULT_PALETTE_ID = "sedar-navy";

export const PALETTES = [
  {
    id: "sedar-navy",
    name: "SEDAR Navy",
    primary: "#213d70",
    light: "#e9f0fb",
    dark: "#142a4f",
    rowBg: "#f3f6fb",
  },
  {
    id: "sedar-orange",
    name: "SEDAR Orange",
    primary: "#ef6c00",
    light: "#fff3e6",
    dark: "#b53d00",
    rowBg: "#fff8f0",
  },
  {
    id: "blue",
    name: "Blue",
    primary: "#1e88e5",
    light: "#e8f4fd",
    dark: "#1565c0",
    rowBg: "#e8f4fd",
  },
  {
    id: "carljustine",
    name: "Midnight",
    primary: "#1c3a5e",
    light: "#edf2f8",
    dark: "#0e2040",
    rowBg: "#edf2f8",
  },
  {
    id: "teal",
    name: "Teal",
    primary: "#00796b",
    light: "#e0f2f1",
    dark: "#004d40",
    rowBg: "#e0f2f1",
  },
  {
    id: "forest",
    name: "Forest",
    primary: "#2e7d32",
    light: "#edf7ee",
    dark: "#1b5e20",
    rowBg: "#edf7ee",
  },
  {
    id: "lavender",
    name: "Lavender",
    primary: "#7b5ea7",
    light: "#f3eefb",
    dark: "#553d80",
    rowBg: "#f3eefb",
  },
  {
    id: "berry",
    name: "Berry",
    primary: "#9c2d6e",
    light: "#fdf0f7",
    dark: "#6e1a4a",
    rowBg: "#fdf0f7",
  },
  {
    id: "crimson",
    name: "Crimson",
    primary: "#c62828",
    light: "#fdeaea",
    dark: "#8e0000",
    rowBg: "#fdeaea",
  },
  {
    id: "slate",
    name: "Slate",
    primary: "#3a3a3a",
    light: "#f0f0f0",
    dark: "#1a1a1a",
    rowBg: "#f0f0f0",
  },
];

export const applyPalette = (paletteId) => {
  const palette =
    PALETTES.find((p) => p.id === paletteId) ??
    PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID);
  const root = document.documentElement;
  // The palette's light/rowBg colors are pastel tints made for light mode.
  // In dark mode use a faint tint of the primary color on the dark page
  // instead, so table rows and highlights don't turn pale behind light text.
  const isDark = root.getAttribute("data-theme") === "dark";
  const light = isDark
    ? `color-mix(in srgb, ${palette.primary} 22%, var(--bg-paper))`
    : palette.light;
  const rowBg = isDark
    ? `color-mix(in srgb, ${palette.primary} 10%, transparent)`
    : palette.rowBg;
  root.style.setProperty("--palette-primary", palette.primary);
  root.style.setProperty("--palette-primary-light", light);
  root.style.setProperty(
    "--palette-primary-dark",
    palette.dark ?? palette.primary,
  );
  root.style.setProperty("--palette-row-bg", rowBg);
  root.style.setProperty("--bg-left", palette.primary);
  localStorage.setItem("selectedPalette", palette.id);
  window.dispatchEvent(new CustomEvent("paletteChanged"));
};

export const initPalette = () => {
  const saved = localStorage.getItem("selectedPalette");
  const id = PALETTES.some((p) => p.id === saved) ? saved : DEFAULT_PALETTE_ID;
  applyPalette(id);
  return id;
};

export const getPalette = (paletteId) =>
  PALETTES.find((p) => p.id === paletteId) ??
  PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID);
