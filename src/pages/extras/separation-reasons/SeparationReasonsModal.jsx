import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostSeparationReasonMutation,
  useUpdateSeparationReasonMutation,
} from "../../../features/api/extras/separationReasonsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function SeparationReasonModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedSeparationReason,
}) {
  const [separationReasonName, setSeparationReasonName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postSeparationReason, { isLoading: adding }] =
    usePostSeparationReasonMutation();
  const [updateSeparationReason, { isLoading: updating }] =
    useUpdateSeparationReasonMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setSeparationReasonName(selectedSeparationReason?.name || "");
      setCode(selectedSeparationReason?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedSeparationReason]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!separationReasonName.trim() || !code.trim()) {
      setErrorMessage("Both Separation Reason Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: separationReasonName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedSeparationReason) {
        await updateSeparationReason({
          id: selectedSeparationReason.id,
          ...payload,
        }).unwrap();
        enqueueSnackbar("Separation Reason updated successfully!", {
          variant: "success",
        });
      } else {
        await postSeparationReason(payload).unwrap();
        enqueueSnackbar("Separation Reason added successfully!", {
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
        selectedSeparationReason ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={
        selectedSeparationReason
          ? "Edit Separation Reason"
          : "Add Separation Reason"
      }>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Separation Reason Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Separation Reason Name"
            value={separationReasonName}
            onChange={(e) => setSeparationReasonName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedSeparationReason}
      />
    </AppModal>
  );
}
