import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostDegreesMutation,
  useUpdateDegreesMutation,
} from "../../../features/api/extras/degreesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function DegreesModal({
  open,
  onClose,
  refetch,
  showArchived,
  selectedDegree,
}) {
  const [degreeName, setDegreeName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    degreeName: false,
    code: false,
  });

  const [postDegree, { isLoading: adding }] = usePostDegreesMutation();
  const [updateDegree, { isLoading: updating }] = useUpdateDegreesMutation();

  useEffect(() => {
    if (open && selectedDegree) {
      setDegreeName(selectedDegree?.name || "");
      setCode(selectedDegree?.code || "");
      setErrorMessage(null);
      setErrors({ degreeName: false, code: false });
    } else if (!selectedDegree) {
      setDegreeName("");
      setCode("");
      setErrorMessage(null);
      setErrors({ degreeName: false, code: false });
    }
  }, [open, selectedDegree]);

  const handleClose = () => {
    if (typeof onClose === "function") onClose();
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    let newErrors = {
      degreeName: false,
      code: false,
    };

    if (!degreeName.trim()) newErrors.degreeName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.degreeName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: degreeName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedDegree) {
        await updateDegree({ id: selectedDegree.id, ...payload }).unwrap();
      } else {
        await postDegree(payload).unwrap();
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
        selectedDegree ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedDegree ? "Edit Degree" : "Add Degree"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Degree Details</p>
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
            label="Degree Name"
            value={degreeName}
            onChange={(e) => setDegreeName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.degreeName}
            helperText={errors.degreeName ? "Degree Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedDegree}
      />
    </AppModal>
  );
}
