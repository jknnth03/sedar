import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { REQUIRED, ROW_COLUMNS } from "./pdpFormUtils";

export const linkButtonSx = {
  color: "var(--accent-on-bg)",
  fontWeight: 600,
  fontSize: "0.7813rem",
  textTransform: "none",
};

export const deleteButtonSx = {
  color: "#9aa0aa",
  "&:hover": { color: "#d32f2f", backgroundColor: "#fdecea" },
};

const RequiredLabel = ({ children }) => (
  <span>
    {children}
    <span style={{ color: "#f44336", marginLeft: "4px" }}>*</span>
  </span>
);

// `hideLabel`: the label is already the column heading, so it is only kept for screen readers.
export const PdpField = ({
  label,
  hideLabel = false,
  type = "text",
  value,
  maxLength,
  minRows,
  error,
  onChange,
}) => {
  const textFieldProps = {
    size: "small",
    fullWidth: true,
    label: hideLabel ? undefined : <RequiredLabel>{label}</RequiredLabel>,
    error: Boolean(error),
    // A missing value only needs the red border.
    helperText: error === REQUIRED ? undefined : error,
  };

  if (type === "date") {
    return (
      <DatePicker
        disablePast
        value={value}
        onChange={onChange}
        slotProps={{ textField: textFieldProps }}
      />
    );
  }

  return (
    <TextField
      {...textFieldProps}
      multiline
      minRows={minRows}
      value={value}
      inputProps={{ "aria-label": label, maxLength }}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

const PdpRows = ({
  rows,
  columns,
  errors,
  emptyText,
  addLabel,
  minRows = 0,
  createRow,
  onChange,
}) => {
  const gridSx = {
    display: "grid",
    gridTemplateColumns: ROW_COLUMNS,
    gap: 1.5,
    alignItems: "start",
    minWidth: 720,
  };

  return (
    <>
      {rows.length === 0 ? (
        <Typography sx={{ fontSize: "0.8438rem", color: "#6b7280" }}>
          {emptyText}
        </Typography>
      ) : (
        <Box sx={{ overflowX: "auto" }}>
          <Box sx={gridSx}>
            {columns.map((column) => (
              <Typography
                key={column.field}
                sx={{
                  gridColumn: `span ${column.span ?? 1}`,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "#5b6472",
                }}>
                <RequiredLabel>{column.label}</RequiredLabel>
              </Typography>
            ))}
          </Box>
          {rows.map((row) => (
            <Box key={row.key} sx={{ ...gridSx, mt: 1 }}>
              {columns.map((column) => (
                <Box
                  key={column.field}
                  sx={{ gridColumn: `span ${column.span ?? 1}`, minWidth: 0 }}>
                  <PdpField
                    hideLabel
                    label={column.label}
                    type={column.type}
                    maxLength={column.maxLength}
                    value={row[column.field]}
                    error={errors[`${row.key}.${column.field}`]}
                    onChange={(value) =>
                      onChange((prev) =>
                        prev.map((other) =>
                          other.key === row.key
                            ? { ...other, [column.field]: value }
                            : other,
                        ),
                      )
                    }
                  />
                </Box>
              ))}
              {rows.length > minRows && (
                <IconButton
                  size="small"
                  aria-label="Remove row"
                  onClick={() =>
                    onChange((prev) =>
                      prev.filter((other) => other.key !== row.key),
                    )
                  }
                  sx={{ ...deleteButtonSx, mt: "4px" }}>
                  <DeleteOutlineIcon sx={{ fontSize: "1.125rem" }} />
                </IconButton>
              )}
            </Box>
          ))}
        </Box>
      )}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={() => {
          const added = createRow();
          onChange((prev) => [...prev, added]);
        }}
        sx={{ ...linkButtonSx, mt: 0.5 }}>
        {addLabel}
      </Button>
    </>
  );
};

export default PdpRows;
