import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import {
  usePostHonorTitlesMutation,
  useUpdateHonorTitlesMutation,
} from "../../../features/api/extras/honortitlesApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function HonorTitleModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedHonorTitle,
}) {
  const [honorTitleName, setHonorTitleName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    honorTitleName: false,
    code: false,
  });

  const [postHonorTitle, { isLoading: adding }] = usePostHonorTitlesMutation();
  const [updateHonorTitle, { isLoading: updating }] =
    useUpdateHonorTitlesMutation();

  useEffect(() => {
    if (open && selectedHonorTitle) {
      setHonorTitleName(selectedHonorTitle?.name || "");
      setCode(selectedHonorTitle?.code || "");
      setErrorMessage(null);
      setErrors({ honorTitleName: false, code: false });
    } else if (!selectedHonorTitle) {
      setHonorTitleName("");
      setCode("");
      setErrorMessage(null);
      setErrors({ honorTitleName: false, code: false });
    }
  }, [open, selectedHonorTitle]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const newErrors = {
      honorTitleName: false,
      code: false,
    };

    if (!honorTitleName.trim()) newErrors.honorTitleName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.honorTitleName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: honorTitleName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedHonorTitle) {
        await updateHonorTitle({
          id: selectedHonorTitle.id,
          ...payload,
        }).unwrap();
      } else {
        await postHonorTitle(payload).unwrap();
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
        selectedHonorTitle ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedHonorTitle ? "Edit Honor Title" : "Add Honor Title"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Honor Title Details</p>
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
            label="Honor Title Name"
            value={honorTitleName}
            onChange={(e) => setHonorTitleName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.honorTitleName}
            helperText={
              errors.honorTitleName ? "Honor Title Name is required" : ""
            }
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedHonorTitle}
      />
    </AppModal>
  );
}
