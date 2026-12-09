import { useRef, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TextField,
  IconButton,
  Alert,
  CircularProgress,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HelpIcon from "@mui/icons-material/Help";
import { useSnackbar } from "notistack";
import {
  useCreatePositionSetupMutation,
  useImportPositionSetupMutation,
} from "../../../features/api/masterlist/positionSetupApi";
import { getErrorMessage, getResult, getRowErrors } from "./positionSetupUtils";

const NAVY = "rgb(33, 61, 112)";

const SUMMARY_FIELDS = [
  { key: "changed", label: "Changed" },
  { key: "new", label: "New" },
  { key: "removed", label: "Removed" },
  { key: "unchanged", label: "Unchanged" },
];

const primaryButtonSx = {
  backgroundColor: "var(--palette-primary)",
  fontWeight: 600,
  "&:hover": { backgroundColor: "var(--palette-primary-dark)" },
};

const secondaryButtonSx = {
  color: "var(--accent-on-bg)",
  fontWeight: 600,
};

const cancelOutlinedSx = {
  color: "#dc3545",
  borderColor: "#dc3545",
  fontWeight: 600,
  "&:hover": {
    borderColor: "#c82333",
    backgroundColor: "rgba(220, 53, 69, 0.04)",
  },
};

const bodyTextSx = {
  fontSize: "0.875rem",
  color: "#3c4858",
  lineHeight: 1.6,
};

const PositionSetupFileDialog = ({
  open,
  onClose,
  onSuccess,
  mode = "import",
  year,
  appliesNow = false,
}) => {
  const isCreate = mode === "create";
  const inputRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();

  const [step, setStep] = useState("select");
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [rowErrors, setRowErrors] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [resolvedYear, setResolvedYear] = useState(null);

  const displayYear = resolvedYear ?? year;

  const [createSetup, { isLoading: isCreating }] =
    useCreatePositionSetupMutation();
  const [importSetup, { isLoading: isImporting }] =
    useImportPositionSetupMutation();
  const isSubmitting = isCreating || isImporting;

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setErrorMessage("");
    event.target.value = "";
  };

  const handleClose = (event, reason) => {
    // A click outside must not throw away the chosen file; use Cancel (or Esc).
    if (reason === "backdropClick") return;
    if (isSubmitting) return;
    if (step === "success") {
      onSuccess?.(displayYear, summary);
      return;
    }
    onClose();
  };

  const handleChooseAnother = () => {
    setFile(null);
    setRowErrors([]);
    setErrorMessage("");
    setStep("select");
  };

  const handleSubmit = async () => {
    if (!file) return;
    setErrorMessage("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      let response;
      if (isCreate) {
        formData.append("year", year);
        response = await createSetup(formData).unwrap();
      } else {
        response = await importSetup({ year, formData }).unwrap();
      }
      const result = getResult(response);
      const finalYear =
        result?.setup?.year ?? result?.year ?? response?.year ?? year;
      setResolvedYear(finalYear);
      setSummary(result?.summary ?? null);
      setStep("success");
      enqueueSnackbar(
        response?.message ||
          (isCreate
            ? `${finalYear} Position Setup created successfully!`
            : "File imported successfully!"),
        { variant: "success", autoHideDuration: 2000 },
      );
    } catch (error) {
      const errors = getRowErrors(error);
      if (errors.length > 0) {
        setRowErrors([...errors].sort((a, b) => Number(a.row) - Number(b.row)));
        setStep("errors");
        return;
      }
      setErrorMessage(getErrorMessage(error));
      setStep("select");
    }
  };

  const errorRowCount = new Set(rowErrors.map((item) => item.row)).size;

  const titles = {
    select: isCreate ? "CREATE POSITION SETUP" : "IMPORT FILE",
    confirm: `Import into the ${displayYear} Position Setup?`,
    success: isCreate
      ? `${displayYear} Position Setup created`
      : "Import complete",
    errors: `${errorRowCount} ${
      errorRowCount === 1 ? "row has" : "rows have"
    } an error. Nothing was ${isCreate ? "created" : "saved"}.`,
  };

  const renderSelect = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
      {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

      {isCreate && (
        <TextField
          label="Year"
          value={displayYear ?? ""}
          size="small"
          disabled
          fullWidth
        />
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        hidden
        onChange={handleFileChange}
      />

      <Box
        onClick={() => !isSubmitting && inputRef.current?.click()}
        sx={{
          border: `1.5px dashed ${file ? NAVY : "#c4cbd6"}`,
          borderRadius: "8px",
          backgroundColor: file ? "var(--bg-subtle)" : "var(--bg-subtle)",
          px: 2,
          py: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          cursor: "pointer",
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            borderColor: "var(--accent-on-bg)",
            backgroundColor: "var(--bg-subtle)",
          },
        }}>
        {file ? (
          <>
            <InsertDriveFileOutlinedIcon
              sx={{ color: "var(--accent-on-bg)", fontSize: 32 }}
            />
            <Typography
              sx={{
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "var(--accent-on-bg)",
                wordBreak: "break-all",
                textAlign: "center",
              }}>
              {file.name}
            </Typography>
            <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
              Click to choose another file
            </Typography>
          </>
        ) : (
          <>
            <UploadFileIcon
              sx={{ color: "var(--accent-on-bg)", fontSize: 32 }}
            />
            <Typography
              sx={{
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "var(--accent-on-bg)",
              }}>
              Choose an Excel file
            </Typography>
            <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
              .xlsx or .xls
            </Typography>
          </>
        )}
      </Box>

      {isCreate ? (
        <Typography sx={bodyTextSx}>
          {appliesNow
            ? "The setup is applied to the live positions right away."
            : "The live positions do not change until the setup is applied."}
        </Typography>
      ) : (
        <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
          Start from Export on this setup and edit that file.
        </Typography>
      )}
    </Box>
  );

  const renderConfirm = () => (
    <Box sx={{ textAlign: "center", pt: 3 }}>
      <HelpIcon sx={{ fontSize: 60, color: "#ff4400" }} />
      <Typography
        sx={{
          fontSize: "1.125rem",
          fontWeight: 700,
          color: "var(--accent-on-bg)",
          mt: 1,
          mb: 2,
        }}>
        {titles.confirm}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2,
          py: 1.5,
          mb: 1.5,
          textAlign: "left",
          border: "1px solid #d9dde5",
          borderRadius: "8px",
          backgroundColor: "var(--bg-subtle)",
        }}>
        <InsertDriveFileOutlinedIcon sx={{ color: "var(--accent-on-bg)" }} />
        <Typography
          sx={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "var(--accent-on-bg)",
            wordBreak: "break-all",
          }}>
          {file?.name}
        </Typography>
      </Box>
      <Typography sx={bodyTextSx}>
        The rows in the file replace the ones in this setup. Positions not in
        the file stay as they are.
      </Typography>
    </Box>
  );

  const renderSuccess = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <CheckCircleOutlineIcon sx={{ color: "#2e7d32" }} />
        <Typography sx={bodyTextSx}>
          {isCreate
            ? appliesNow
              ? "The setup was saved and applied to the live positions."
              : "The setup was saved as DRAFT."
            : "The setup was updated from the file."}
        </Typography>
      </Box>
      {summary && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 1,
          }}>
          {SUMMARY_FIELDS.map((field) => (
            <Box
              key={field.key}
              sx={{
                border: "1px solid #e0e4eb",
                borderRadius: "8px",
                py: 1.5,
                textAlign: "center",
              }}>
              <Typography
                sx={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "var(--accent-on-bg)",
                }}>
                {summary[field.key] ?? 0}
              </Typography>
              <Typography
                sx={{
                  fontSize: "0.6875rem",
                  fontWeight: 600,
                  color: "text.secondary",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                {field.label}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  const renderErrors = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, pt: 1 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <ErrorOutlineIcon sx={{ color: "#d32f2f" }} />
        <Typography sx={{ ...bodyTextSx, color: "#d32f2f", fontWeight: 600 }}>
          Fix the rows in the file and try again.
        </Typography>
      </Box>
      <TableContainer
        sx={{
          maxHeight: 320,
          border: "1px solid #e0e4eb",
          borderRadius: "8px",
        }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {["ROW", "COLUMN", "ERROR"].map((label) => (
                <TableCell
                  key={label}
                  sx={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "var(--accent-on-bg)",
                    backgroundColor: "var(--bg-subtle)",
                  }}>
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rowErrors.map((item, index) => (
              <TableRow key={`${item.row}-${item.column}-${index}`}>
                <TableCell sx={{ fontSize: "0.8125rem", width: 60 }}>
                  {item.row ?? "—"}
                </TableCell>
                <TableCell sx={{ fontSize: "0.8125rem", width: 140 }}>
                  {item.column || "—"}
                </TableCell>
                <TableCell sx={{ fontSize: "0.8125rem" }}>
                  {item.message}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderActions = () => {
    if (step === "select") {
      return (
        <>
          <Button
            onClick={handleClose}
            disabled={isSubmitting}
            sx={secondaryButtonSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={!file || isSubmitting}
            onClick={isCreate ? handleSubmit : () => setStep("confirm")}
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} sx={{ color: "white" }} />
              ) : null
            }
            sx={primaryButtonSx}>
            {isCreate ? "Create setup" : "Import"}
          </Button>
        </>
      );
    }

    if (step === "confirm") {
      return (
        <>
          <Button
            variant="outlined"
            onClick={() => setStep("select")}
            disabled={isSubmitting}
            sx={cancelOutlinedSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={isSubmitting}
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} sx={{ color: "white" }} />
              ) : null
            }
            sx={primaryButtonSx}>
            Import
          </Button>
        </>
      );
    }

    if (step === "errors") {
      return (
        <>
          <Button onClick={handleClose} sx={secondaryButtonSx}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={handleChooseAnother}
            sx={primaryButtonSx}>
            Choose another file
          </Button>
        </>
      );
    }

    return (
      <Button variant="contained" onClick={handleClose} sx={primaryButtonSx}>
        Done
      </Button>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth={{ errors: "md", confirm: "xs" }[step] ?? "sm"}
      PaperProps={{ sx: { borderRadius: "10px" } }}>
      {step !== "confirm" && (
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
            color: "var(--accent-on-bg)",
            fontWeight: 700,
            fontSize: step === "select" ? "1.125rem" : "1rem",
            pb: 1,
          }}>
          {titles[step]}
          <IconButton
            aria-label="Close"
            onClick={handleClose}
            disabled={isSubmitting}
            size="small"
            sx={{ color: "var(--accent-on-bg)" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
      )}

      <DialogContent>
        {step === "select" && renderSelect()}
        {step === "confirm" && renderConfirm()}
        {step === "success" && renderSuccess()}
        {step === "errors" && renderErrors()}
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 2.5,
          justifyContent: step === "confirm" ? "center" : "flex-end",
        }}>
        {renderActions()}
      </DialogActions>
    </Dialog>
  );
};

export default PositionSetupFileDialog;
