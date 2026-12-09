import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostMovementTypesMutation,
  useUpdateMovementTypesMutation,
} from "../../../features/api/extras/movementTypesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function MovementTypesModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedMovementType,
}) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [requiresMrf, setRequiresMrf] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ name: false, code: false });

  const [postMovementTypes, { isLoading: adding }] =
    usePostMovementTypesMutation();
  const [updateMovementTypes, { isLoading: updating }] =
    useUpdateMovementTypesMutation();

  useEffect(() => {
    if (open && selectedMovementType) {
      setName(selectedMovementType?.name || "");
      setCode(selectedMovementType?.code || "");
      setRequiresMrf(selectedMovementType?.requires_mrf || false);
      setErrorMessage(null);
      setErrors({ name: false, code: false });
    } else if (!selectedMovementType) {
      setName("");
      setCode("");
      setRequiresMrf(false);
      setErrorMessage(null);
      setErrors({ name: false, code: false });
    }
  }, [open, selectedMovementType]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const newErrors = { name: false, code: false };

    if (!name.trim()) newErrors.name = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.name || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: name.trim(),
      code: code.trim(),
      requires_mrf: requiresMrf,
    };

    try {
      if (selectedMovementType) {
        await updateMovementTypes({
          id: selectedMovementType.id,
          ...payload,
        }).unwrap();
      } else {
        await postMovementTypes(payload).unwrap();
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
        selectedMovementType ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedMovementType ? "Edit Movement Type" : "Add Movement Type"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Movement Type Details</p>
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
            label="Movement Type Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.name}
            helperText={errors.name ? "Movement Type Name is required" : ""}
          />
          <label className="app-modal__check">
            <input
              type="checkbox"
              checked={requiresMrf}
              onChange={(e) => setRequiresMrf(e.target.checked)}
              disabled={adding || updating}
            />
            Requires MRF
          </label>
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedMovementType}
      />
    </AppModal>
  );
}
