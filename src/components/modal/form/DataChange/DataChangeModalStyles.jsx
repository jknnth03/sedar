import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

export const UploadBox = styled(Box)(({ theme }) => ({
  border: "2px dashed var(--border-color)",
  borderRadius: 12,
  padding: "50px 10px",
  textAlign: "center",
  cursor: "pointer",
  transition: "all 0.3s ease",
  backgroundColor: "var(--bg-subtle)",
  "&:hover": {
    borderColor: "#1976d2",
    backgroundColor: "color-mix(in srgb, var(--palette-primary) 10%, transparent)",
  },
  "& .upload-icon": {
    fontSize: "3rem",
    color: "#bbb",
    marginBottom: 12,
  },
  "& .upload-text": {
    color: "var(--text-muted)",
    fontSize: "0.875rem",
    fontWeight: 500,
  },
}));

export const AttachmentBox = styled(Box)(({ theme, hasFile, isReadOnly }) => ({
  border: hasFile ? "2px solid var(--border-color)" : "2px dashed var(--border-color)",
  borderRadius: 8,
  padding: "16px",
  textAlign: "center",
  cursor: isReadOnly ? "default" : "pointer",
  transition: "all 0.3s ease",
  backgroundColor: hasFile ? "var(--bg-paper)" : "var(--bg-subtle)",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  "&:hover": !isReadOnly
    ? {
        borderColor: "#1976d2",
        backgroundColor: hasFile ? "var(--bg-subtle)" : "color-mix(in srgb, var(--palette-primary) 10%, transparent)",
      }
    : {},
}));

export const gridItemStyles = {
  xs12sm6: {
    minWidth: "405px",
    maxWidth: "405px",
  },
  attachmentFullWidth: {
    minWidth: "826px",
    maxWidth: "826px",
  },
};

export const textFieldStyles = {
  outlinedInput: {
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      backgroundColor: "var(--bg-paper)",
    },
  },
};

export const labelWithRequired = {
  color: "#f44336",
};

export const fileNameStyles = {
  fontWeight: 600,
  color: "var(--text-primary)",
  fontSize: "0.9rem",
};

export const replaceAttachmentStyles = {
  fontSize: "0.75rem",
  color: "var(--accent-on-bg)",
  cursor: "pointer",
  mt: 0.5,
  "&:hover": { textDecoration: "underline" },
};

export const uploadAttachmentTitleStyles = {
  fontWeight: 600,
  color: "var(--accent-on-bg)",
  fontSize: "0.9rem",
};

export const uploadAttachmentSubtextStyles = {
  fontSize: "0.75rem",
  color: "var(--text-muted)",
  mt: 0.5,
};

export const attachmentBoxContentStyles = {
  display: "flex",
  alignItems: "center",
  flex: 1,
  cursor: "pointer",
};

export const attachmentBoxMainStyles = {
  width: "100%",
  minWidth: "100%",
};

export const uploadIconStyles = {
  mr: 2,
  fontSize: "1.5rem",
};

export const uploadIconWithFileStyles = {
  ...uploadIconStyles,
  color: "#1976d2",
};

export const uploadIconNoFileStyles = {
  ...uploadIconStyles,
  color: "#bbb",
};

export const buttonStyles = {
  addLine: {
    textTransform: "none",
    fontSize: "0.75rem",
    px: 2,
    py: 0.5,
  },
  deleteLine: {
    ml: 2,
    textTransform: "none",
    fontSize: "0.75rem",
    px: 2,
    py: 0.5,
  },
};

export const containerStyles = {
  main: {
    p: 2,
  },
  attachmentSection: {
    mt: 0,
  },
  attachmentItem: {
    mb: 1,
  },
};

export const hiddenInputStyles = {
  display: "none",
};
