import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostAttainmentsMutation,
  useUpdateAttainmentsMutation,
} from "../../../features/api/extras/attainmentsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function AttainmentsModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedAttainment,
}) {
  const [attainmentName, setAttainmentName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postAttainment, { isLoading: adding }] = usePostAttainmentsMutation();
  const [updateAttainment, { isLoading: updating }] =
    useUpdateAttainmentsMutation();
  const { enqueueSnackbar } = useSnackbar();

  const isEditing = Boolean(selectedAttainment);

  useEffect(() => {
    if (open) {
      if (selectedAttainment) {
        setAttainmentName(selectedAttainment.name || "");
        setCode(selectedAttainment.code || "");
      } else {
        setAttainmentName("");
        setCode("");
      }
      setErrorMessage(null);
    }
  }, [open, selectedAttainment]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!attainmentName.trim() || !code.trim()) {
      setErrorMessage("Both Attainment Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: attainmentName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (isEditing) {
        await updateAttainment({
          id: selectedAttainment.id,
          ...payload,
        }).unwrap();
        enqueueSnackbar("Attainment updated successfully!", {
          variant: "success",
        });
      } else {
        await postAttainment(payload).unwrap();
        enqueueSnackbar("Attainment added successfully!", {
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
      title={isEditing ? "Edit Attainment" : "Add Attainment"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Attainment Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Attainment Name"
            value={attainmentName}
            onChange={(e) => setAttainmentName(e.target.value)}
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
