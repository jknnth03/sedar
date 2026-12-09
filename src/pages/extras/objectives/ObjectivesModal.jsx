import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostObjectiveMutation,
  useUpdateObjectiveMutation,
} from "../../../features/api/extras/objectivesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function ObjectivesModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedObjective,
}) {
  const [objectiveName, setObjectiveName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ objectiveName: false, code: false });

  const [postObjective, { isLoading: adding }] = usePostObjectiveMutation();
  const [updateObjective, { isLoading: updating }] =
    useUpdateObjectiveMutation();

  useEffect(() => {
    if (open && selectedObjective) {
      setObjectiveName(selectedObjective?.name || "");
      setCode(selectedObjective?.code || "");
      setErrorMessage(null);
      setErrors({ objectiveName: false, code: false });
    } else if (!selectedObjective) {
      setObjectiveName("");
      setCode("");
      setErrorMessage(null);
      setErrors({ objectiveName: false, code: false });
    }
  }, [open, selectedObjective]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const newErrors = { objectiveName: false, code: false };

    if (!objectiveName.trim()) newErrors.objectiveName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.objectiveName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: objectiveName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedObjective) {
        await updateObjective({
          id: selectedObjective.id,
          ...payload,
        }).unwrap();
      } else {
        await postObjective(payload).unwrap();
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
        selectedObjective ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedObjective ? "Edit Objective" : "Add Objective"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Objective Details</p>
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
            label="Objective Name"
            value={objectiveName}
            onChange={(e) => setObjectiveName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.objectiveName}
            helperText={
              errors.objectiveName ? "Objective Name is required" : ""
            }
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedObjective}
      />
    </AppModal>
  );
}
