import React from "react";
import { Box, Divider, Typography } from "@mui/material";
import { Fact, SectionLabel } from "../../../reusable-components/detail/DetailParts";
import { getStatusLabel } from "../../developmental-assignment/pdp/PdpModalStyles";

// B42 (concern 22): a DA's CAT 2s on the DA details, read-only. The one with
// is_earlier_period false is the current CAT 2; the ones an extension replaced
// follow as "Earlier period" (grey). No edit or submit buttons here.

const GREY = "#9ca3af";

// Empty values are null so Fact shows its muted dash.
const formatDate = (value) => (value ? value.format("MMM D, YYYY") : null);

const formatScore = (value) =>
  value === null || value === undefined || value === ""
    ? null
    : `${Number(value)}%`;

const CatTwoRow = ({ assessment, muted = false }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      gap: 2,
      opacity: muted ? 0.85 : 1,
    }}>
    <Fact
      label="Status"
      value={assessment.status ? getStatusLabel(assessment.status) : null}
    />
    <Fact label="Date assessed" value={formatDate(assessment.date_assessed)} />
    <Fact
      label="Total score"
      value={formatScore(assessment.total_score_percentage)}
      emphasize={!muted}
    />
  </Box>
);

const DaCatTwoSection = ({ assessments = [] }) => {
  const catTwos = assessments.filter(
    (item) => String(item.type || "").toUpperCase() === "CAT2",
  );
  if (catTwos.length === 0) return null;

  const current = catTwos.filter((item) => !item.is_earlier_period);
  const earlier = catTwos.filter((item) => item.is_earlier_period);

  return (
    <Box sx={{ px: 3, pb: 2 }}>
      <SectionLabel>CAT 2</SectionLabel>

      {current.map((assessment) => (
        <CatTwoRow key={assessment.id} assessment={assessment} />
      ))}

      {earlier.map((assessment, index) => (
        <Box key={assessment.id} sx={{ mt: 2 }}>
          <Divider sx={{ mb: 1.5 }} />
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: 700,
              color: GREY,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              mb: 1,
            }}>
            {earlier.length > 1
              ? `Earlier period ${index + 1}`
              : "Earlier period"}
          </Typography>
          <CatTwoRow assessment={assessment} muted />
        </Box>
      ))}
    </Box>
  );
};

export default DaCatTwoSection;
