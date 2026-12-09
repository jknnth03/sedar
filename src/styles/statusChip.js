// Status chip colors that work in both light and dark mode.
// Pass the status color (e.g. "#ff9800"); the background is a light tint of
// it on the page color, and the text is the color pulled toward the theme's
// normal text color, so it stays readable on either theme.
export const statusChipColors = (color) => ({
  backgroundColor: `color-mix(in srgb, ${color} 14%, var(--bg-paper))`,
  color: `color-mix(in srgb, ${color} 72%, var(--text-primary))`,
  border: `1px solid color-mix(in srgb, ${color} 45%, transparent)`,
});

// Same, plus a slightly stronger tint on hover (for clickable chips).
export const statusChipColorsWithHover = (color) => ({
  ...statusChipColors(color),
  "&:hover": {
    backgroundColor: `color-mix(in srgb, ${color} 24%, var(--bg-paper))`,
  },
});
