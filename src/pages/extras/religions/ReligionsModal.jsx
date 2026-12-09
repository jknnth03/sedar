import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostReligionsMutation,
  useUpdateReligionsMutation,
} from "../../../features/api/extras/religionsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function ReligionsModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedReligion,
}) {
  const [religionName, setReligionName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ religionName: false, code: false });

  const [postReligion, { isLoading: adding }] = usePostReligionsMutation();
  const [updateReligion, { isLoading: updating }] =
    useUpdateReligionsMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setReligionName(selectedReligion?.name || "");
      setCode(selectedReligion?.code || "");
      setErrorMessage(null);
      setErrors({ religionName: false, code: false });
    }
  }, [open, selectedReligion]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    let newErrors = { religionName: false, code: false };

    if (!religionName.trim()) newErrors.religionName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.religionName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: religionName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedReligion) {
        await updateReligion({ id: selectedReligion.id, ...payload }).unwrap();
        enqueueSnackbar("Religion updated successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });
      } else {
        await postReligion(payload).unwrap();
        enqueueSnackbar("Religion added successfully!", {
          variant: "success",
          autoHideDuration: 2000,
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
        selectedReligion ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedReligion ? "Edit Religion" : "Add Religion"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Religion Details</p>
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
            label="Religion Name"
            value={religionName}
            onChange={(e) => setReligionName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.religionName}
            helperText={errors.religionName ? "Religion Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedReligion}
      />
    </AppModal>
  );
}
