import PropTypes from "prop-types";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import "./UniversalButtons.scss";

// Buttons from Aurora Store, styled with SEDAR theme variables (so dark
// mode and the palette picker apply). Variants:
//   header  — translucent white, for the navy page header (default)
//   primary — solid palette color
//   accent  — SEDAR orange
//   outline — bordered, for secondary actions in pages and dialogs

const withTooltip = (tooltip, node) =>
  tooltip ? (
    <Tooltip title={tooltip} placement="bottom">
      <span className="ubtn__tip">{node}</span>
    </Tooltip>
  ) : (
    node
  );

const UniversalButton = ({
  label,
  shortLabel,
  icon,
  onClick,
  variant = "header",
  tooltip,
  disabled = false,
  loading = false,
  type = "button",
  className = "",
}) =>
  withTooltip(
    tooltip,
    <button
      type={type}
      className={`ubtn ubtn--${variant}${className ? ` ${className}` : ""}`}
      onClick={onClick}
      disabled={disabled || loading}>
      {loading ? (
        <CircularProgress size={13} thickness={5} color="inherit" />
      ) : (
        icon && <span className="ubtn__icon">{icon}</span>
      )}
      {label &&
        (shortLabel ? (
          <>
            <span className="ubtn__label--full">{label}</span>
            <span className="ubtn__label--short">{shortLabel}</span>
          </>
        ) : (
          <span>{label}</span>
        ))}
    </button>,
  );

UniversalButton.propTypes = {
  label: PropTypes.node,
  shortLabel: PropTypes.node,
  icon: PropTypes.node,
  onClick: PropTypes.func,
  variant: PropTypes.oneOf(["header", "primary", "accent", "outline", "danger"]),
  tooltip: PropTypes.node,
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  type: PropTypes.string,
  className: PropTypes.string,
};

export const ConfirmButton = ({
  label = "Confirm",
  icon = <SaveOutlinedIcon />,
  ...rest
}) => <UniversalButton label={label} icon={icon} variant="primary" {...rest} />;

ConfirmButton.propTypes = { label: PropTypes.node, icon: PropTypes.node };

export const BackButton = ({ label = "Back", ...rest }) => (
  <UniversalButton
    label={label}
    icon={<ArrowBackIcon />}
    variant="outline"
    {...rest}
  />
);

BackButton.propTypes = { label: PropTypes.node };

export default UniversalButton;
