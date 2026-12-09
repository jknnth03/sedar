import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostRestDaysMutation,
  useUpdateRestDaysMutation,
} from "../../../features/api/extras/restdaysApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function RestDaysModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedRestDay,
}) {
  const [restDayName, setRestDayName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postRestDay, { isLoading: adding }] = usePostRestDaysMutation();
  const [updateRestDay, { isLoading: updating }] = useUpdateRestDaysMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setRestDayName(selectedRestDay?.name || "");
      setCode(selectedRestDay?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedRestDay]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!restDayName.trim() || !code.trim()) {
      setErrorMessage("Both Rest Day Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: restDayName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedRestDay) {
        await updateRestDay({ id: selectedRestDay.id, ...payload }).unwrap();
        enqueueSnackbar("Rest Day updated successfully!", {
          variant: "success",
        });
      } else {
        await postRestDay(payload).unwrap();
        enqueueSnackbar("Rest Day added successfully!", {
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
        selectedRestDay ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedRestDay ? "Edit Rest Day" : "Add Rest Day"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Rest Day Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Rest Day Name"
            value={restDayName}
            onChange={(e) => setRestDayName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedRestDay}
      />
    </AppModal>
  );
}
