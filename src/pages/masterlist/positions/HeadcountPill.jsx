import { Chip, Tooltip } from "@mui/material";

const HEADCOUNT_CHIP_COLORS = {
  exact: { backgroundColor: "#e8f5e8", color: "#2e7d32", border: "none" },
  short: { backgroundColor: "#fdf3d8", color: "#8a6100", border: "none" },
  over: { backgroundColor: "#fdecec", color: "#d32f2f", border: "none" },
  noLimit: {
    backgroundColor: "transparent",
    color: "text.secondary",
    border: "1px solid #cfd4dc",
  },
};

// The color follows the arrow: exact green, short amber, over red, no limit grey.
const getHeadcountVariant = (hasBudget, filled, budget) => {
  if (!hasBudget) return "noLimit";
  if (filled > Number(budget)) return "over";
  if (filled < Number(budget)) return "short";
  return "exact";
};

// Filled compared with the budget: "▲ 1" = 1 over, "▼ 2" = 2 short, nothing when exact.
const getHeadcountIndicator = (filled, budget) => {
  const difference = filled - Number(budget);
  if (difference > 0) {
    return { text: `▲ ${difference}`, hint: `${difference} over` };
  }
  if (difference < 0) {
    return { text: `▼ ${-difference}`, hint: `${-difference} short` };
  }
  return null;
};

// "filled / budget" of a position, from its headcount_summary. Used by the Positions list and the View window.
const HeadcountPill = ({ position }) => {
  const summary = position.headcount_summary;
  const budget = summary?.budget ?? position.headcount;
  const hasBudget =
    budget !== null &&
    budget !== undefined &&
    budget !== "" &&
    Number(budget) > 0;

  if (!summary) {
    return hasBudget ? <span>{budget}</span> : "—";
  }

  const filled = Number(summary.filled ?? 0);
  const incoming = Number(summary.incoming ?? 0);

  const label =
    summary.label ||
    (hasBudget ? `${filled} / ${budget}` : `${filled} · no limit`);

  const variant = getHeadcountVariant(hasBudget, filled, budget);
  const colors = HEADCOUNT_CHIP_COLORS[variant];

  const indicator = hasBudget ? getHeadcountIndicator(filled, budget) : null;

  const tooltipText = [
    indicator?.hint,
    `Budget: ${hasBudget ? budget : "no limit"}`,
    `Filled: ${filled}`,
    `Incoming: ${incoming}`,
    hasBudget && summary.available !== undefined && summary.available !== null
      ? `Available: ${summary.available}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Tooltip title={tooltipText} arrow placement="top">
      <Chip
        label={indicator ? `${label}  ${indicator.text}` : label}
        size="small"
        sx={{
          ...colors,
          fontWeight: 700,
          fontSize: "0.6875rem",
          height: "22px",
          borderRadius: "11px",
          "& .MuiChip-label": { padding: "0 8px", whiteSpace: "pre" },
        }}
      />
    </Tooltip>
  );
};

export default HeadcountPill;
