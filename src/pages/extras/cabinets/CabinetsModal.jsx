import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostCabinetsMutation,
  useUpdateCabinetsMutation,
} from "../../../features/api/extras/cabinets";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function CabinetsModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedCabinet,
}) {
  const [cabinetName, setCabinetName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    cabinetName: false,
    code: false,
  });

  const [postCabinet, { isLoading: adding }] = usePostCabinetsMutation();
  const [updateCabinet, { isLoading: updating }] = useUpdateCabinetsMutation();

  useEffect(() => {
    if (open && selectedCabinet) {
      setCabinetName(selectedCabinet?.name || "");
      setCode(selectedCabinet?.code || "");
      setErrorMessage(null);
      setErrors({
        cabinetName: false,
        code: false,
      });
    } else if (!selectedCabinet) {
      setCabinetName("");
      setCode("");
      setErrorMessage(null);
      setErrors({
        cabinetName: false,
        code: false,
      });
    }
  }, [open, selectedCabinet]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    let newErrors = {
      cabinetName: false,
      code: false,
    };

    if (!cabinetName.trim()) newErrors.cabinetName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.cabinetName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: cabinetName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedCabinet?.id) {
        await updateCabinet({ id: selectedCabinet.id, ...payload }).unwrap();
      } else {
        await postCabinet(payload).unwrap();
      }

      if (typeof refetch === "function") refetch();
      handleClose();
    } catch (error) {
      console.error("Error:", error);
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
        selectedCabinet ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedCabinet ? "Edit Cabinet" : "Add Cabinet"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Cabinet Details</p>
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
            label="Cabinet Name"
            value={cabinetName}
            onChange={(e) => setCabinetName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.cabinetName}
            helperText={errors.cabinetName ? "Cabinet Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedCabinet}
      />
    </AppModal>
  );
}
