import { IconButton, Tooltip } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

export const HIDDEN_JOB_RATE = "••••••";

// Eye button that shows / hides pay. Hidden is the starting state everywhere it is used.
const JobRateToggle = ({ visible, onToggle, what = "job rate" }) => {
  const label = `${visible ? "Hide" : "Show"} ${what}`;
  const Icon = visible ? VisibilityOffIcon : VisibilityIcon;
  return (
    <Tooltip title={label} arrow placement="top">
      <IconButton
        size="small"
        aria-label={label}
        onClick={(event) => {
          event.stopPropagation();
          onToggle();
        }}
        sx={{ p: 0.25, color: "var(--accent-on-bg)" }}>
        <Icon sx={{ fontSize: "1.125rem" }} />
      </IconButton>
    </Tooltip>
  );
};

export default JobRateToggle;
