import PropTypes from "prop-types";
import CircularProgress from "@mui/material/CircularProgress";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

/**
 * Aurora Store footer for AppModal: a line on top, Cancel on the left of
 * the primary button. Styles: styles/_modal.scss.
 */
const ModalFooter = ({
  onCancel,
  onSubmit,
  loading = false,
  isEdit = false,
  submitLabel,
  cancelLabel = "Cancel",
  disabled = false,
}) => (
  <div className="app-modal__footer">
    <button
      type="button"
      className="app-modal__cancel-btn"
      onClick={onCancel}
      disabled={loading}>
      {cancelLabel}
    </button>
    <button
      type="button"
      className="app-modal__save-btn"
      onClick={onSubmit}
      disabled={loading || disabled}>
      {loading ? (
        <CircularProgress size={14} thickness={5} color="inherit" />
      ) : isEdit ? (
        <EditOutlinedIcon />
      ) : (
        <SaveOutlinedIcon />
      )}
      {loading ? "Saving..." : submitLabel || (isEdit ? "Update" : "Save")}
    </button>
  </div>
);

ModalFooter.propTypes = {
  onCancel: PropTypes.func,
  onSubmit: PropTypes.func,
  loading: PropTypes.bool,
  isEdit: PropTypes.bool,
  submitLabel: PropTypes.node,
  cancelLabel: PropTypes.node,
  disabled: PropTypes.bool,
};

export default ModalFooter;
