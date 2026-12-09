import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostPrefixesMutation,
  useUpdatePrefixesMutation,
} from "../../../features/api/extras/prefixesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function PrefixesModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedPrefix,
}) {
  const [prefixName, setPrefixName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ prefixName: false, code: false });

  const [postPrefix, { isLoading: adding }] = usePostPrefixesMutation();
  const [updatePrefix, { isLoading: updating }] = useUpdatePrefixesMutation();

  useEffect(() => {
    if (open && selectedPrefix) {
      setPrefixName(selectedPrefix?.name || "");
      setCode(selectedPrefix?.code || "");
    } else if (!selectedPrefix) {
      setPrefixName("");
      setCode("");
    }

    setErrorMessage(null);
    setErrors({ prefixName: false, code: false });
  }, [open, selectedPrefix]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const newErrors = {
      prefixName: !prefixName.trim(),
      code: !code.trim(),
    };
    setErrors(newErrors);

    if (newErrors.prefixName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: prefixName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedPrefix) {
        await updatePrefix({ id: selectedPrefix.id, ...payload }).unwrap();
      } else {
        await postPrefix(payload).unwrap();
      }

      if (typeof refetch === "function") refetch();
      handleClose();
    } catch (error) {
      setErrorMessage(
        error?.data?.errors?.code
          ? "The code has already been taken. Please use a different code."
          : error?.data?.message || "An error occurred. Please try again.",
      );
    }
  };

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      icon={
        selectedPrefix ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedPrefix ? "Edit Prefix" : "Add Prefix"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Prefix Details</p>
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
            label="Prefix Name"
            value={prefixName}
            onChange={(e) => setPrefixName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.prefixName}
            helperText={errors.prefixName ? "Prefix Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedPrefix}
      />
    </AppModal>
  );
}
