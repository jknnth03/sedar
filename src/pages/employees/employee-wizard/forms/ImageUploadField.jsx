import { useState, useEffect } from "react";
import { Controller } from "react-hook-form";
import {
  FormControl,
  FormHelperText,
  Box,
  Avatar,
  ButtonBase,
  IconButton,
  Tooltip,
} from "@mui/material";
import { CloudUpload, Delete, Visibility } from "@mui/icons-material";
import ImagePreviewDialog from "../../../../reusable-components/image-preview/ImagePreviewDialog";

const ImageUploadField = ({
  control,
  errors,
  mode,
  isFieldDisabled,
  isReadOnly,
  watch,
  setValue,
  initialData,
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [fileName, setFileName] = useState(null);
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const watchedImage = watch ? watch("image") : null;
  const watchedImageFilename = watch ? watch("image_filename") : null;
  const watchedImageDataUrl = watch ? watch("image_data_url") : null;

  useEffect(() => {
    if (mode === "create") {
      if (watchedImage instanceof File) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
          if (setValue) {
            setValue("image_data_url", reader.result, { shouldDirty: true });
          }
        };
        reader.readAsDataURL(watchedImage);
        setFileName(watchedImage.name);
      } else if (
        watchedImageDataUrl &&
        watchedImageDataUrl.startsWith("data:") &&
        !watchedImage
      ) {
        setImagePreview(watchedImageDataUrl);
        setFileName(watchedImageFilename || "uploaded-image");
      } else if (
        watchedImageFilename &&
        !watchedImage &&
        !watchedImageDataUrl
      ) {
        setFileName(watchedImageFilename);
        setImagePreview(null);
      } else if (
        typeof watchedImage === "string" &&
        watchedImage.startsWith("data:")
      ) {
        setImagePreview(watchedImage);
        setFileName(watchedImageFilename || "uploaded-image");
      } else if (
        !watchedImage &&
        !watchedImageFilename &&
        !watchedImageDataUrl
      ) {
        setImagePreview(null);
        setFileName(null);
      }
    } else if (mode === "edit" || mode === "view") {
      if (isImageRemoved) {
        return;
      }

      if (!watchedImage && !watchedImageFilename && !watchedImageDataUrl) {
        setImagePreview(null);
        setFileName(null);
        return;
      }

      if (watchedImage instanceof File) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
          if (setValue) {
            setValue("image_data_url", reader.result, { shouldDirty: true });
          }
        };
        reader.readAsDataURL(watchedImage);
        setFileName(watchedImage.name);
        return;
      }

      if (watchedImageDataUrl && watchedImageDataUrl.startsWith("data:")) {
        setImagePreview(watchedImageDataUrl);
        setFileName(watchedImageFilename || "uploaded-image");
        return;
      }

      if (watchedImageFilename) {
        setFileName(watchedImageFilename);

        const existingImageUrl =
          initialData?.general_info?.image_url ||
          initialData?.image_url ||
          initialData?.image;

        if (existingImageUrl && existingImageUrl.startsWith("http")) {
          setImagePreview(existingImageUrl);
        } else if (existingImageUrl) {
          setImagePreview(
            `${
              import.meta.env.VITE_API_BASE_URL || ""
            }/uploads/employees/${existingImageUrl}`,
          );
        } else {
          setImagePreview(null);
        }
        return;
      }

      const existingImageFilename =
        initialData?.general_info?.image_url_filename ||
        initialData?.image_url_filename ||
        initialData?.image_filename;

      if (existingImageFilename && !isImageRemoved) {
        setFileName(existingImageFilename);

        const existingImageUrl =
          initialData?.general_info?.image_url ||
          initialData?.image_url ||
          initialData?.image;

        if (existingImageUrl && existingImageUrl.startsWith("http")) {
          setImagePreview(existingImageUrl);
        } else if (existingImageUrl) {
          setImagePreview(
            `${
              import.meta.env.VITE_API_BASE_URL || ""
            }/uploads/employees/${existingImageUrl}`,
          );
        } else {
          setImagePreview(null);
        }
      }
    }
  }, [
    watchedImage,
    watchedImageFilename,
    watchedImageDataUrl,
    initialData,
    mode,
    setValue,
    isImageRemoved,
  ]);

  const handleImageUpload = (event, onChange) => {
    const file = event.target.files[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
      if (!validTypes.includes(file.type)) {
        alert("Please select a valid image file (JPEG, PNG, or GIF)");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }

      setIsImageRemoved(false);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        if (setValue) {
          setValue("image_data_url", reader.result, { shouldDirty: true });
        }
      };
      reader.readAsDataURL(file);

      setFileName(file.name);
      onChange(file);

      if (setValue) {
        setValue("image_filename", file.name, { shouldDirty: true });
      }

      event.target.value = "";
    }
  };

  const handleRemoveImage = (onChange) => {
    setIsImageRemoved(true);

    setImagePreview(null);
    setFileName(null);
    onChange(null);

    if (setValue) {
      setValue("image_filename", "", { shouldDirty: true });
      setValue("image_data_url", "", { shouldDirty: true });
    }

    const fileInput = document.getElementById("image-upload-input");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  return (
    <Controller
      name="image"
      control={control}
      render={({ field: { onChange, value } }) => {
        const displayImage =
          imagePreview ||
          (typeof value === "string" && value.startsWith("data:")
            ? value
            : null);
        const displayFileName = fileName || watchedImageFilename;
        const hasImage = displayImage || displayFileName;

        return (
          <FormControl
            fullWidth
            variant="outlined"
            error={!!errors.image}
            sx={{
              width: "100%",
              height: "100%", // match the e-signature box beside it
              position: "relative",
              "& .MuiFormHelperText-root": {
                position: "absolute",
                bottom: "-20px",
                marginTop: "0px",
              },
            }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flex: 1,
                border: errors.image
                  ? "2px dashed #d32f2f"
                  : "2px dashed var(--border-color)",
                borderRadius: 1,
                overflow: "hidden",
                backgroundColor: "var(--bg-paper)",
                minHeight: "56px",
                "&:hover": {
                  borderColor:
                    !isReadOnly && !isFieldDisabled
                      ? errors.image
                        ? "#d32f2f"
                        : "#1976d2"
                      : errors.image
                        ? "#d32f2f"
                        : "var(--border-color)",
                },
              }}>
              {displayImage && (
                <Box sx={{ p: 1 }}>
                  <Tooltip title="View photo">
                    <ButtonBase
                      aria-label="View photo"
                      onClick={() => setPreviewOpen(true)}
                      sx={{ borderRadius: "50%" }}>
                      <Avatar
                        src={displayImage}
                        sx={{
                          width: 40,
                          height: 40,
                          border: "1px solid var(--border-color)",
                        }}
                      />
                    </ButtonBase>
                  </Tooltip>
                </Box>
              )}

              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 2,
                  py: 1,
                  minHeight: "56px",
                  cursor:
                    (!isReadOnly && !isFieldDisabled) || displayImage
                      ? "pointer"
                      : "default",
                }}
                onClick={() => {
                  if (!isReadOnly && !isFieldDisabled) {
                    document.getElementById("image-upload-input")?.click();
                  } else if (displayImage) {
                    // Read-only: clicking the file name shows the photo.
                    setPreviewOpen(true);
                  }
                }}>
                {/* The upload arrow only where a photo can be uploaded. */}
                {!isReadOnly && (
                  <CloudUpload
                    sx={{
                      color: "#ff4400 !important",
                      fontSize: "1.25rem",
                      flexShrink: 0,
                      fill: "#ff4400 !important",
                    }}
                  />
                )}

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  {/* Plain text: a file name must never be rendered as HTML. */}
                  <Box
                    component="span"
                    title={displayFileName || undefined}
                    sx={{
                      fontSize: "0.875rem",
                      color: "var(--text-muted)",
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      display: "block",
                      lineHeight: 1.5,
                    }}>
                    {displayFileName ||
                      (mode === "create"
                        ? "Click here to Upload Employee Photo"
                        : "No Photo Attached")}
                  </Box>
                </Box>
                {displayImage && (
                  <Tooltip title="View photo">
                    <IconButton
                      size="small"
                      aria-label="View photo"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setPreviewOpen(true);
                      }}
                      sx={{
                        width: 28,
                        height: 28,
                        flexShrink: 0,
                        color: "var(--accent-on-bg)",
                        "& .MuiSvgIcon-root": { fontSize: "1.1rem" },
                      }}>
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                )}
                {hasImage && !isReadOnly && (
                  <IconButton
                    size="small"
                    color="error"
                    aria-label="Remove photo"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleRemoveImage(onChange);
                    }}
                    disabled={isFieldDisabled}
                    sx={{
                      width: 24,
                      height: 24,
                      minWidth: 24,
                      flexShrink: 0,
                      p: 0,
                      "& .MuiSvgIcon-root": {
                        fontSize: "1rem",
                      },
                    }}>
                    <Delete />
                  </IconButton>
                )}
              </Box>
            </Box>

            {!isReadOnly && (
              <input
                accept="image/*"
                style={{ display: "none" }}
                id="image-upload-input"
                type="file"
                onChange={(event) => handleImageUpload(event, onChange)}
                disabled={isFieldDisabled}
              />
            )}

            {errors.image && (
              <FormHelperText>{errors.image.message}</FormHelperText>
            )}

            <ImagePreviewDialog
              open={previewOpen && !!displayImage}
              onClose={() => setPreviewOpen(false)}
              src={displayImage}
              title={displayFileName || "Employee photo"}
            />
          </FormControl>
        );
      }}
    />
  );
};

ImageUploadField.displayName = "ImageUploadField";

export default ImageUploadField;
