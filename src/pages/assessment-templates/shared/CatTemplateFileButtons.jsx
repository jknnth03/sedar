import React, { useState } from "react";
import { Box, Button, CircularProgress } from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import { useSnackbar } from "notistack";
import { useExportCatTemplatesMutation } from "../../../features/api/assessment-template/catTemplateFileApi";
import { getApiErrorMessage } from "../../../utils/apiError";
import CatTemplatesImportDialog from "./CatTemplatesImportDialog";

// B40 (concern 20): Export / Import CAT templates, on the CAT 1 and CAT 2
// template pages. One file holds both (CAT 1 = KICKOFF, CAT 2 = FINAL).

const NAVY = "rgb(33, 61, 112)";

const outlinedSx = {
  height: "36px",
  borderRadius: "8px",
  borderColor: "#ccc",
  color: "var(--accent-on-bg)",
  fontSize: "12px",
  fontWeight: 600,
  letterSpacing: "0.5px",
  whiteSpace: "nowrap",
  backgroundColor: "white",
  "&:hover": { borderColor: NAVY, backgroundColor: "var(--bg-subtle)" },
};

const CatTemplateFileButtons = ({ compact = false, disabled = false }) => {
  const { enqueueSnackbar } = useSnackbar();
  const [importOpen, setImportOpen] = useState(false);
  const [exportCatTemplates, { isLoading: isExporting }] =
    useExportCatTemplatesMutation();

  const handleExport = async () => {
    try {
      await exportCatTemplates().unwrap();
    } catch (error) {
      enqueueSnackbar(getApiErrorMessage(error, "Export failed."), {
        variant: "error",
        autoHideDuration: 3000,
      });
    }
  };

  return (
    <Box sx={{ display: "flex", gap: 1 }}>
      <Button
        variant="outlined"
        onClick={handleExport}
        disabled={disabled || isExporting}
        startIcon={
          isExporting ? (
            <CircularProgress size={16} sx={{ color: "var(--accent-on-bg)" }} />
          ) : (
            <FileDownloadOutlinedIcon />
          )
        }
        sx={outlinedSx}>
        {compact ? "EXPORT" : "EXPORT CAT TEMPLATES"}
      </Button>
      <Button
        variant="outlined"
        onClick={() => setImportOpen(true)}
        disabled={disabled}
        startIcon={<FileUploadOutlinedIcon />}
        sx={outlinedSx}>
        {compact ? "IMPORT" : "IMPORT CAT TEMPLATES"}
      </Button>

      <CatTemplatesImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </Box>
  );
};

export default CatTemplateFileButtons;
