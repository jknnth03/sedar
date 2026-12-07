import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useController, useFormContext } from "react-hook-form";
import { Box, Button, FormHelperText, Typography } from "@mui/material";
import {
  Draw as DrawIcon,
  CloudUpload as UploadIcon,
} from "@mui/icons-material";
import ESignatureDrawDialog from "./ESignatureDrawDialog";

const NAVY = "rgb(33, 61, 112)";
const ERROR = "#d32f2f";
const MAX_SIZE = 2 * 1024 * 1024;

const BUTTON_STYLES = {
  color: "var(--accent-on-bg)",
  borderColor: "#c4c8d0",
  fontWeight: 600,
  "& .MuiSvgIcon-root": { color: "var(--accent-on-bg)" },
  "&:hover": { borderColor: "var(--accent-on-bg)", backgroundColor: "#eef1f6" },
};

// saved: the e_signature object of GET employees/{id}; undefined while registering.
const ESignatureField = ({ saved, isRequired, isReadOnly, isDisabled }) => {
  const { control, setError, clearErrors } = useFormContext();
  const { field, fieldState } = useController({ name: "e_signature", control });
  const [isDrawing, setIsDrawing] = useState(false);
  const [pickedUrl, setPickedUrl] = useState(null);
  const inputRef = useRef(null);

  const picked = field.value;
  const error = fieldState.error?.message;

  useEffect(() => {
    if (!(picked instanceof File)) {
      setPickedUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(picked);
    setPickedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [picked]);

  const imageUrl = pickedUrl || saved?.url;

  const saveSignature = (file) => {
    field.onChange(file);
    clearErrors("e_signature");
  };

  const handleUpload = (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setError("e_signature", {
        type: "manual",
        message: "The e-signature must be a PNG or JPG image.",
      });
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("e_signature", {
        type: "manual",
        message: "The e-signature can't be larger than 2 MB.",
      });
      return;
    }
    saveSignature(file);
  };

  const getBorder = () => {
    if (error) return `2px dashed ${ERROR}`;
    return imageUrl ? "1px solid #c4c4c4" : "2px dashed #e0e0e0";
  };

  return (
    <Box sx={{ position: "relative" }}>
      <Typography
        component="span"
        sx={{
          position: "absolute",
          top: "-9px",
          left: "10px",
          px: 0.5,
          fontSize: "0.75rem",
          lineHeight: 1.5,
          color: error ? ERROR : "rgba(0, 0, 0, 0.6)",
          backgroundColor: "var(--bg-paper)",
        }}>
        E-Signature
        {isRequired && <span style={{ color: "red" }}> *</span>}
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          minHeight: "110px",
          px: 2,
          py: 1.5,
          border: getBorder(),
          borderRadius: 1,
          backgroundColor: "var(--bg-paper)",
        }}>
        {imageUrl ? (
          <Box
            component="img"
            src={imageUrl}
            alt="E-signature"
            sx={{ height: "84px", maxWidth: "260px", objectFit: "contain" }}
          />
        ) : (
          <Typography sx={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
            No signature yet
          </Typography>
        )}

        {!isReadOnly && (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<DrawIcon />}
              onClick={() => setIsDrawing(true)}
              disabled={isDisabled}
              sx={BUTTON_STYLES}>
              {imageUrl ? "Draw again" : "Draw"}
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<UploadIcon />}
              onClick={() => inputRef.current.click()}
              disabled={isDisabled}
              sx={BUTTON_STYLES}>
              {imageUrl ? "Upload another" : "Upload"}
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg"
              hidden
              onChange={handleUpload}
            />
          </Box>
        )}
      </Box>

      {error && (
        <FormHelperText error sx={{ mx: 1.75 }}>
          {error}
        </FormHelperText>
      )}

      {isDrawing && (
        <ESignatureDrawDialog
          onClose={() => setIsDrawing(false)}
          onUse={(file) => {
            saveSignature(file);
            setIsDrawing(false);
          }}
        />
      )}
    </Box>
  );
};

ESignatureField.propTypes = {
  saved: PropTypes.object,
  isRequired: PropTypes.bool,
  isReadOnly: PropTypes.bool,
  isDisabled: PropTypes.bool,
};

export default ESignatureField;
