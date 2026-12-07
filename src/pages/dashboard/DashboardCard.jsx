import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { BORDER, MUTED, NAVY } from "./dashboardStyles";

export const SectionTitle = ({ children }) => (
  <Typography
    component="h2"
    sx={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--accent-on-bg)", mb: 1.25 }}>
    {children}
  </Typography>
);

export const EmptyText = ({ children }) => (
  <Typography
    sx={{ px: 2, py: 3, fontSize: "0.8125rem", textAlign: "center", color: MUTED }}>
    {children}
  </Typography>
);

const DashboardCard = ({ title, children }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      backgroundColor: "var(--bg-paper)",
      border: BORDER,
      borderRadius: "8px",
    }}>
    <Typography
      component="h3"
      sx={{
        px: 2,
        py: 1.5,
        fontSize: "0.875rem",
        fontWeight: 700,
        color: "var(--accent-on-bg)",
        borderBottom: BORDER,
      }}>
      {title}
    </Typography>
    {children}
  </Box>
);

SectionTitle.propTypes = { children: PropTypes.node };
EmptyText.propTypes = { children: PropTypes.node };
DashboardCard.propTypes = { title: PropTypes.string, children: PropTypes.node };

export default DashboardCard;
