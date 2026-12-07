import { useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { Alert, Box, Button, IconButton, Typography } from "@mui/material";
import {
  Add as AddIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
import { getRequiredDocuments } from "./formSubmissionUtils";

const NAVY = "rgb(33, 61, 112)";
const EXTENSIONS = ["pdf", "jpg", "jpeg", "png"];
const MAX_SIZE = 10 * 1024 * 1024;

const getExtension = (name = "") => name.split(".").pop().toLowerCase();

const formatSize = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const AttachmentField = ({
  requisitionName = "",
  readOnly,
  disabled,
  onView,
}) => {
  const {
    formState: { errors },
    watch,
    setValue,
  } = useFormContext();
  const inputRef = useRef(null);
  const [refused, setRefused] = useState([]);

  const attachments = watch("attachments") || [];
  const setAttachments = (rows) =>
    setValue("attachments", rows, { shouldValidate: true });

  const documents = getRequiredDocuments(requisitionName);
  const isMissing = Boolean(errors.attachments);

  const handleFiles = (event) => {
    const files = Array.from(event.target.files);
    event.target.value = "";
    const isAllowed = (file) =>
      EXTENSIONS.includes(getExtension(file.name)) && file.size <= MAX_SIZE;

    setRefused(
      files.filter((file) => !isAllowed(file)).map(({ name }) => name),
    );
    setAttachments([
      ...attachments,
      ...files
        .filter(isAllowed)
        .map((file) => ({ file_attachment: file, existing_file_id: null })),
    ]);
  };

  return (
    <Box sx={{ border: "1px solid #c4c8d0", borderRadius: "8px", p: 2, mb: 3 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1,
        }}>
        <Typography sx={{ fontWeight: 700, color: "var(--accent-on-bg)" }}>
          Attachments
        </Typography>
        {!readOnly && (
          <Button
            size="small"
            variant="outlined"
            disabled={disabled}
            startIcon={<AddIcon />}
            onClick={() => inputRef.current.click()}
            sx={{ color: "var(--accent-on-bg)", borderColor: "#c4c8d0", fontWeight: 700 }}>
            Attach file
          </Button>
        )}
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={EXTENSIONS.map((extension) => `.${extension}`).join(",")}
          onChange={handleFiles}
        />
      </Box>

      {!readOnly && documents.length > 0 && (
        <Alert
          severity={
            isMissing ? "error" : attachments.length > 0 ? "info" : "warning"
          }
          sx={{ mb: 1 }}>
          <Typography sx={{ fontSize: "0.8125rem" }}>
            <b>
              Required for{" "}
              {requisitionName
                .replace("REPLACEMENT DUE TO ", "")
                .toLowerCase()
                .replace("awol", "AWOL")}
              :
            </b>
            {isMissing
              ? " attach at least one file"
              : attachments.length === 0 && " no files attached yet"}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5, fontSize: "0.8125rem" }}>
            {documents.map((document) => (
              <li key={document}>{document}</li>
            ))}
          </Box>
        </Alert>
      )}

      {refused.length > 0 && (
        <Alert severity="error" sx={{ mb: 1 }} onClose={() => setRefused([])}>
          Not attached: {refused.join(", ")}. Only PDF, JPG or PNG, up to 10 MB
          each.
        </Alert>
      )}

      {attachments.map((attachment, index) => {
        const file = attachment.file_attachment;
        const name = file?.name ?? attachment.existing_file_name;
        return (
          <Box
            key={attachment.existing_file_id ?? `${index}-${name}`}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              borderTop: "1px solid #e5e7eb",
              py: 0.5,
            }}>
            <Typography
              sx={{
                px: 0.5,
                borderRadius: "3px",
                backgroundColor: "#e53935",
                color: "white",
                fontSize: "0.625rem",
                fontWeight: 700,
              }}>
              {getExtension(name).toUpperCase()}
            </Typography>
            <Typography noWrap title={name} sx={{ flex: 1, fontSize: "0.8125rem" }}>
              {name}
            </Typography>
            {file && (
              <Typography sx={{ fontSize: "0.75rem", color: "#6b7280" }}>
                {formatSize(file.size)}
              </Typography>
            )}
            <IconButton
              size="small"
              aria-label={`View ${name}`}
              onClick={() => onView(index)}>
              <VisibilityIcon sx={{ fontSize: "1.125rem", color: "var(--accent-on-bg)" }} />
            </IconButton>
            {!readOnly && (
              <IconButton
                size="small"
                aria-label={`Remove ${name}`}
                onClick={() =>
                  setAttachments(attachments.filter((_, i) => i !== index))
                }>
                <CloseIcon sx={{ fontSize: "1.125rem" }} />
              </IconButton>
            )}
          </Box>
        );
      })}

      {attachments.length === 0 && (readOnly || documents.length === 0) && (
        <Typography sx={{ fontSize: "0.8125rem", color: "#6b7280" }}>
          No files attached{readOnly ? "" : " yet"}
        </Typography>
      )}
      {!readOnly && (
        <Typography sx={{ mt: 1, fontSize: "0.7188rem", color: "#6b7280" }}>
          PDF, JPG or PNG, up to 10 MB each. You can pick several at once.
        </Typography>
      )}
    </Box>
  );
};

export default AttachmentField;
