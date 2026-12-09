import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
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
import { useImportCatTemplatesMutation } from "../../../features/api/assessment-template/catTemplateFileApi";
import { getApiErrorMessage } from "../../../utils/apiError";

// B40 (concern 20): import CAT 1 / CAT 2 templates from the exported Excel.
// Same steps and look as the Position Setup import (PositionSetupFileDialog).

const NAVY = "rgb(33, 61, 112)";
const NAVY_HOVER = "color-mix(in srgb, var(--palette-primary) 85%, black)";

const SUMMARY_FIELDS = [
  { key: "templates_created", label: "Templates created" },
  { key: "templates_updated", label: "Templates updated" },
  { key: "positions_linked", label: "Positions linked" },
  { key: "positions_skipped_no_band", label: "Skipped: no band" },
  { key: "positions_skipped_no_title", label: "Skipped: no title" },
];

const primaryButtonSx = {
  backgroundColor: NAVY,
  fontWeight: 600,
  "&:hover": { backgroundColor: NAVY_HOVER },
};

const secondaryButtonSx = { color: "var(--accent-on-bg)", fontWeight: 600 };

const greyOutlinedSx = {
  color: "var(--text-secondary)",
  borderColor: "var(--border-color)",
  fontWeight: 600,
  "&:hover": { borderColor: "var(--text-muted)", backgroundColor: "var(--bg-subtle)" },
};

const bodyTextSx = { fontSize: "14px", color: "#3c4858", lineHeight: 1.6 };

const headCellSx = {
  fontSize: "12px",
  fontWeight: 700,
  color: "var(--accent-on-bg)",
  backgroundColor: "#f3f6fb",
};

const getRowErrors = (error) => {
  const data = error?.data;
  if (Array.isArray(data?.row_errors)) return data.row_errors;
  if (Array.isArray(data?.errors?.row_errors)) return data.errors.row_errors;
  return [];
};

const CatTemplatesImportDialog = ({ open, onClose }) => {
  const inputRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();

  const [step, setStep] = useState("select");
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [rowErrors, setRowErrors] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const [importCatTemplates, { isLoading: isImporting }] =
    useImportCatTemplatesMutation();

  const reset = () => {
    setStep("select");
    setFile(null);
    setSummary(null);
    setRowErrors([]);
    setErrorMessage("");
  };

  const handleClose = (event, reason) => {
    // A click outside must not throw away the chosen file; use Cancel (or Esc).
    if (reason === "backdropClick") return;
    if (isImporting) return;
    reset();
    onClose();
  };

  const handleFileChange = (event) => {
    setFile(event.target.files?.[0] ?? null);
    setErrorMessage("");
    event.target.value = "";
  };

  const handleChooseAnother = () => {
    setFile(null);
    setRowErrors([]);
    setErrorMessage("");
    setStep("select");
  };

  const handleImport = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setStep("importing");

    try {
      const response = await importCatTemplates(formData).unwrap();
      setSummary(response?.result?.summary ?? null);
      setStep("success");
      enqueueSnackbar(response?.message || "CAT templates imported.", {
        variant: "success",
        autoHideDuration: 2000,
      });
    } catch (error) {
      const errors = getRowErrors(error);
      setErrorMessage(getApiErrorMessage(error, "Import failed."));
      if (errors.length > 0) {
        setRowErrors(errors);
        setStep("errors");
        return;
      }
      setStep("select");
    }
  };

  const titles = {
    select: "IMPORT CAT TEMPLATES",
    importing: "Importing CAT templates",
    success: "Import complete",
    errors: `${rowErrors.length} ${
      rowErrors.length === 1 ? "error" : "errors"
    }. Nothing was saved.`,
  };

  const renderSelect = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
      {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        hidden
        onChange={handleFileChange}
      />

      <Box
        onClick={() => inputRef.current?.click()}
        sx={{
          border: `1.5px dashed ${file ? NAVY : "#c4cbd6"}`,
          borderRadius: "8px",
          backgroundColor: file ? "#f3f6fb" : "var(--bg-subtle)",
          px: 2,
          py: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          cursor: "pointer",
          transition: "all 0.2s ease-in-out",
          "&:hover": { borderColor: NAVY, backgroundColor: "#f3f6fb" },
        }}>
        {file ? (
          <>
            <InsertDriveFileOutlinedIcon sx={{ color: "var(--accent-on-bg)", fontSize: 32 }} />
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 600,
                color: "var(--accent-on-bg)",
                wordBreak: "break-all",
                textAlign: "center",
              }}>
              {file.name}
            </Typography>
            <Typography sx={{ fontSize: "12px", color: "text.secondary" }}>
              Click to choose another file
            </Typography>
          </>
        ) : (
          <>
            <UploadFileIcon sx={{ color: "var(--accent-on-bg)", fontSize: 32 }} />
            <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "var(--accent-on-bg)" }}>
              Choose an Excel file
            </Typography>
            <Typography sx={{ fontSize: "12px", color: "text.secondary" }}>
              .xlsx or .xls
            </Typography>
          </>
        )}
      </Box>

      <Typography sx={{ fontSize: "12px", color: "text.secondary" }}>
        Start from Export CAT templates and edit that file.
      </Typography>
    </Box>
  );

  const renderConfirm = () => (
    <Box sx={{ textAlign: "center", pt: 3 }}>
      <HelpIcon sx={{ fontSize: 60, color: "#ff4400" }} />
      <Typography
        sx={{ fontSize: "18px", fontWeight: 700, color: "var(--accent-on-bg)", mt: 1, mb: 2 }}>
        Import CAT templates?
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
          backgroundColor: "#f3f6fb",
        }}>
        <InsertDriveFileOutlinedIcon sx={{ color: "var(--accent-on-bg)" }} />
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 600,
            color: "var(--accent-on-bg)",
            wordBreak: "break-all",
          }}>
          {file?.name}
        </Typography>
      </Box>
      <Typography sx={bodyTextSx}>
        Each title in the file gets its CAT 1 and CAT 2 template replaced, and
        every active position with that title is linked to them. CAT forms
        already started keep their own copy.
      </Typography>
    </Box>
  );

  const renderImporting = () => (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        py: 4,
      }}>
      <CircularProgress size={44} sx={{ color: "var(--accent-on-bg)" }} />
      <Typography sx={{ ...bodyTextSx, textAlign: "center" }}>
        Importing {file?.name}. This takes about half a minute; keep this
        window open.
      </Typography>
    </Box>
  );

  const renderSuccess = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <CheckCircleOutlineIcon sx={{ color: "#2e7d32" }} />
        <Typography sx={bodyTextSx}>
          The CAT 1 and CAT 2 templates were updated from the file.
        </Typography>
      </Box>
      {summary && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 1,
          }}>
          {SUMMARY_FIELDS.map((field) => (
            <Box
              key={field.key}
              sx={{
                border: "1px solid #e0e4eb",
                borderRadius: "8px",
                py: 1.5,
                px: 0.5,
                textAlign: "center",
              }}>
              <Typography
                sx={{ fontSize: "20px", fontWeight: 700, color: "var(--accent-on-bg)" }}>
                {summary[field.key] ?? 0}
              </Typography>
              <Typography
                sx={{
                  fontSize: "11px",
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
          {errorMessage && errorMessage !== "Nothing saved"
            ? errorMessage
            : "Fix the rows in the file and try again."}
        </Typography>
      </Box>
      <TableContainer
        sx={{
          maxHeight: 360,
          border: "1px solid #e0e4eb",
          borderRadius: "8px",
        }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {["SHEET", "ROW", "COLUMN", "ERROR"].map((label) => (
                <TableCell key={label} sx={headCellSx}>
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rowErrors.map((item, index) => (
              <TableRow
                key={`${item.sheet}-${item.row}-${item.column}-${index}`}
                sx={{ backgroundColor: index % 2 ? "var(--bg-subtle)" : "white" }}>
                <TableCell
                  sx={{
                    fontSize: "13px",
                    width: 150,
                    fontWeight: 600,
                    color: "var(--accent-on-bg)",
                  }}>
                  {item.sheet || "—"}
                </TableCell>
                <TableCell sx={{ fontSize: "13px", width: 90 }}>
                  {item.row ?? "—"}
                </TableCell>
                <TableCell sx={{ fontSize: "13px", width: 140 }}>
                  {item.column || "—"}
                </TableCell>
                <TableCell sx={{ fontSize: "13px" }}>{item.message}</TableCell>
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
          <Button onClick={handleClose} sx={secondaryButtonSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={!file}
            onClick={() => setStep("confirm")}
            sx={primaryButtonSx}>
            Import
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
            sx={greyOutlinedSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleImport}
            sx={primaryButtonSx}>
            Import
          </Button>
        </>
      );
    }

    if (step === "importing") return null;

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
      maxWidth={
        { errors: "md", success: "md", confirm: "xs" }[step] ?? "sm"
      }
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
            fontSize: step === "select" ? "18px" : "16px",
            pb: 1,
          }}>
          {titles[step]}
          {step !== "importing" && (
            <IconButton
              onClick={handleClose}
              size="small"
              sx={{ color: "var(--accent-on-bg)" }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </DialogTitle>
      )}

      <DialogContent>
        {step === "select" && renderSelect()}
        {step === "confirm" && renderConfirm()}
        {step === "importing" && renderImporting()}
        {step === "success" && renderSuccess()}
        {step === "errors" && renderErrors()}
      </DialogContent>

      {step !== "importing" && (
        <DialogActions
          sx={{
            px: 3,
            pb: 2.5,
            justifyContent: step === "confirm" ? "center" : "flex-end",
          }}>
          {renderActions()}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default CatTemplatesImportDialog;
