import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostFileTypesMutation,
  useUpdateFileTypesMutation,
} from "../../../features/api/extras/filetypesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function FileTypeModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedFileType,
}) {
  const [fileTypeName, setFileTypeName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    fileTypeName: false,
    code: false,
  });

  const [postFileType, { isLoading: adding }] = usePostFileTypesMutation();
  const [updateFileType, { isLoading: updating }] =
    useUpdateFileTypesMutation();

  useEffect(() => {
    if (open && selectedFileType) {
      setFileTypeName(selectedFileType?.name || "");
      setCode(selectedFileType?.code || "");
      setErrorMessage(null);
      setErrors({ fileTypeName: false, code: false });
    } else if (!selectedFileType) {
      setFileTypeName("");
      setCode("");
      setErrorMessage(null);
      setErrors({ fileTypeName: false, code: false });
    }
  }, [open, selectedFileType]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const newErrors = {
      fileTypeName: false,
      code: false,
    };

    if (!fileTypeName.trim()) newErrors.fileTypeName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.fileTypeName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: fileTypeName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedFileType) {
        await updateFileType({ id: selectedFileType.id, ...payload }).unwrap();
      } else {
        await postFileType(payload).unwrap();
      }

      if (typeof refetch === "function") refetch();
      handleClose();
    } catch (error) {
      setErrorMessage(
        error?.data?.errors?.code
          ? "The code has already been taken. Please use a different one."
          : error?.data?.message || "An error occurred. Please try again.",
      );
    }
  };

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      icon={
        selectedFileType ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedFileType ? "Edit File Type" : "Add File Type"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">File Type Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
            error={!!errors.code}
            helperText={errors.code ? "Code is required" : ""}
          />
          <ModalField
            label="File Type Name"
            value={fileTypeName}
            onChange={(e) => setFileTypeName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.fileTypeName}
            helperText={errors.fileTypeName ? "File Type Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedFileType}
      />
    </AppModal>
  );
}
