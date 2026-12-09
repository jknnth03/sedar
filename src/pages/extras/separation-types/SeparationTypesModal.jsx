import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostSeparationTypeMutation,
  useUpdateSeparationTypeMutation,
} from "../../../features/api/extras/separationTypesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function SeparationTypeModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedSeparationType,
}) {
  const [separationTypeName, setSeparationTypeName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postSeparationType, { isLoading: adding }] =
    usePostSeparationTypeMutation();
  const [updateSeparationType, { isLoading: updating }] =
    useUpdateSeparationTypeMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setSeparationTypeName(selectedSeparationType?.name || "");
      setCode(selectedSeparationType?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedSeparationType]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!separationTypeName.trim() || !code.trim()) {
      setErrorMessage("Both Separation Type Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: separationTypeName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedSeparationType) {
        await updateSeparationType({
          id: selectedSeparationType.id,
          ...payload,
        }).unwrap();
        enqueueSnackbar("Separation Type updated successfully!", {
          variant: "success",
        });
      } else {
        await postSeparationType(payload).unwrap();
        enqueueSnackbar("Separation Type added successfully!", {
          variant: "success",
        });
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
        selectedSeparationType ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={
        selectedSeparationType ? "Edit Separation Type" : "Add Separation Type"
      }>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Separation Type Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Separation Type Name"
            value={separationTypeName}
            onChange={(e) => setSeparationTypeName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedSeparationType}
      />
    </AppModal>
  );
}
