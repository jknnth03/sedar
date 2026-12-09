import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostNationalitiesMutation,
  useUpdateNationalitiesMutation,
} from "../../../features/api/extras/nationalitiesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function NationalitiesModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedNationality,
}) {
  const [nationalityName, setNationalityName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postNationality, { isLoading: adding }] =
    usePostNationalitiesMutation();
  const [updateNationality, { isLoading: updating }] =
    useUpdateNationalitiesMutation();
  const { enqueueSnackbar } = useSnackbar();

  const isEditing = Boolean(selectedNationality);

  useEffect(() => {
    if (open) {
      if (selectedNationality) {
        setNationalityName(selectedNationality.name || "");
        setCode(selectedNationality.code || "");
      } else {
        setNationalityName("");
        setCode("");
      }
      setErrorMessage(null);
    }
  }, [open, selectedNationality]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!nationalityName.trim() || !code.trim()) {
      setErrorMessage("Both Nationality Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: nationalityName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (isEditing) {
        await updateNationality({
          id: selectedNationality.id,
          ...payload,
        }).unwrap();
        enqueueSnackbar("Nationality updated successfully!", {
          variant: "success",
        });
      } else {
        await postNationality(payload).unwrap();
        enqueueSnackbar("Nationality added successfully!", {
          variant: "success",
        });
      }

      refetch?.();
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
        isEditing ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={isEditing ? "Edit Nationality" : "Add Nationality"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Nationality Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Nationality Name"
            value={nationalityName}
            onChange={(e) => setNationalityName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!isEditing}
      />
    </AppModal>
  );
}
