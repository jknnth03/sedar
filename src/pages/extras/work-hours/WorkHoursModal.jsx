import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostWorkHoursMutation,
  useUpdateWorkHoursMutation,
} from "../../../features/api/extras/workhoursApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function WorkHoursModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedWorkHour,
}) {
  const [workHourName, setWorkHourName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postWorkHour, { isLoading: adding }] = usePostWorkHoursMutation();
  const [updateWorkHour, { isLoading: updating }] =
    useUpdateWorkHoursMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setWorkHourName(selectedWorkHour?.name || "");
      setCode(selectedWorkHour?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedWorkHour]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!workHourName.trim() || !code.trim()) {
      setErrorMessage("Both Work Hour Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: workHourName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedWorkHour) {
        await updateWorkHour({ id: selectedWorkHour.id, ...payload }).unwrap();
        enqueueSnackbar("Work Hour updated successfully!", {
          variant: "success",
        });
      } else {
        await postWorkHour(payload).unwrap();
        enqueueSnackbar("Work Hour added successfully!", {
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
        selectedWorkHour ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedWorkHour ? "Edit Work Hour" : "Add Work Hour"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Work Hour Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Work Hour Name"
            value={workHourName}
            onChange={(e) => setWorkHourName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedWorkHour}
      />
    </AppModal>
  );
}
