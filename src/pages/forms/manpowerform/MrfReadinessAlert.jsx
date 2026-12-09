import { Alert, Box, Typography } from "@mui/material";

// Issues block the MRF; warnings (the superior) don't.
const MrfReadinessAlert = ({ row, footer }) => {
  const issues = row?.mrf_issues ?? [];
  const warnings = row?.mrf_warnings ?? [];
  const isBlocked = issues.length > 0;
  const items = isBlocked ? issues : warnings;
  if (items.length === 0) return null;

  return (
    <Alert
      severity={isBlocked ? "error" : "warning"}
      sx={{ gridColumn: "1 / -1" }}>
      <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
        {isBlocked
          ? "This position isn't ready for an MRF"
          : "Heads-up on this position"}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5, fontSize: "0.8125rem" }}>
        {items.map((item) => (
          <li key={item.code}>{item.message}</li>
        ))}
      </Box>
      {isBlocked && (
        <Typography sx={{ mt: 0.5, fontSize: "0.75rem" }}>{footer}</Typography>
      )}
    </Alert>
  );
};

export default MrfReadinessAlert;
