import PropTypes from "prop-types";
import { Box } from "@mui/material";

// Concern 17: data changes filed together share a batch number ("RE-0001").
const BatchChip = ({ reference, sx }) => {
  if (!reference) return null;
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        px: 1,
        py: 0.125,
        borderRadius: "12px",
        backgroundColor: "#efe7fb",
        color: "#5b2a9e",
        fontSize: "11px",
        fontWeight: 600,
        whiteSpace: "nowrap",
        ...sx,
      }}>
      Batch {reference}
    </Box>
  );
};

BatchChip.propTypes = { reference: PropTypes.string, sx: PropTypes.object };

export default BatchChip;
