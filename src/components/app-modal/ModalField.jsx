import PropTypes from "prop-types";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";

/**
 * Aurora Store text field for AppModal: bordered box with the label sitting
 * on the border, red border and message on error. Takes the same main props
 * as MUI TextField (label, value, onChange, error, helperText, disabled), so
 * a TextField can be swapped for it. Styles: styles/_modal.scss.
 */
const ModalField = ({
  label,
  value,
  onChange,
  error = false,
  helperText = "",
  disabled = false,
  required = true,
  type = "text",
  multiline = false,
  rows = 3,
  placeholder = "",
  autoFocus = false,
  inputProps = {},
}) => {
  const wrapClass = [
    "app-modal__input-wrap",
    error ? "app-modal__input-wrap--error" : "",
    disabled ? "app-modal__input-wrap--busy" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const shared = {
    value: value ?? "",
    onChange,
    disabled,
    placeholder,
    autoFocus,
    autoComplete: "off",
    "aria-label": label,
    "aria-invalid": !!error,
    ...inputProps,
  };

  return (
    <div className="app-modal__field">
      <div className={wrapClass}>
        <label className="app-modal__label">
          {label}
          {required && <span className="app-modal__required">*</span>}
        </label>
        {multiline ? (
          <textarea rows={rows} {...shared} />
        ) : (
          <input type={type} {...shared} />
        )}
      </div>
      {error && helperText && (
        <p className="app-modal__error">
          <ReportProblemIcon />
          {helperText}
        </p>
      )}
    </div>
  );
};

ModalField.propTypes = {
  label: PropTypes.node,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  error: PropTypes.bool,
  helperText: PropTypes.node,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  type: PropTypes.string,
  multiline: PropTypes.bool,
  rows: PropTypes.number,
  placeholder: PropTypes.string,
  autoFocus: PropTypes.bool,
  inputProps: PropTypes.object,
};

export default ModalField;
