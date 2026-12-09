import PropTypes from "prop-types";
import Dialog from "@mui/material/Dialog";
import CircularProgress from "@mui/material/CircularProgress";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import "./ConfirmDialog.scss";

const TONE_ICON = {
  danger: <WarningAmberRoundedIcon />,
  warning: <WarningAmberRoundedIcon />,
  success: <CheckCircleOutlineRoundedIcon />,
  restore: <RestoreRoundedIcon />,
  primary: <HelpOutlineRoundedIcon />,
};

/**
 * Aurora Store confirm dialog: centered icon, title, message, optional extra
 * content (e.g. a remarks field), Cancel + colored Confirm.
 * tone: danger (red) | warning (orange) | success (green) | restore (green)
 *       | primary (palette).
 */
const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Confirmation",
  message,
  detail,
  children,
  tone = "danger",
  icon,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  confirmDisabled = false,
}) => {
  const handleClose = () => {
    if (!loading) onClose?.();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ className: "cdialog" }}>
      <div className="cdialog__body">
        <div className={`cdialog__icon cdialog__icon--${tone}`}>
          {icon || TONE_ICON[tone] || TONE_ICON.primary}
        </div>
        <h2 className="cdialog__title">{title}</h2>
        {message && <div className="cdialog__message">{message}</div>}
        {detail && <div className="cdialog__detail">{detail}</div>}
        {children && <div className="cdialog__extra">{children}</div>}
      </div>
      <div className="cdialog__actions">
        <button
          type="button"
          className="cdialog__btn cdialog__btn--cancel"
          onClick={handleClose}
          disabled={loading}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`cdialog__btn cdialog__btn--${tone}`}
          onClick={onConfirm}
          disabled={loading || confirmDisabled}>
          {loading ? (
            <>
              <CircularProgress size={14} thickness={5} color="inherit" />
              <span>Processing...</span>
            </>
          ) : (
            confirmLabel
          )}
        </button>
      </div>
    </Dialog>
  );
};

ConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
  title: PropTypes.node,
  message: PropTypes.node,
  detail: PropTypes.node,
  children: PropTypes.node,
  tone: PropTypes.oneOf(["danger", "warning", "success", "restore", "primary"]),
  icon: PropTypes.node,
  confirmLabel: PropTypes.node,
  cancelLabel: PropTypes.node,
  loading: PropTypes.bool,
  confirmDisabled: PropTypes.bool,
};

export default ConfirmDialog;
