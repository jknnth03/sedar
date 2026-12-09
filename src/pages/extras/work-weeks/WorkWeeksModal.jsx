import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostWorkWeeksMutation,
  useUpdateWorkWeeksMutation,
} from "../../../features/api/extras/workweeksApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function WorkWeeksModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedWorkWeek,
}) {
  const [workWeekName, setWorkWeekName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postWorkWeek, { isLoading: adding }] = usePostWorkWeeksMutation();
  const [updateWorkWeek, { isLoading: updating }] =
    useUpdateWorkWeeksMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setWorkWeekName(selectedWorkWeek?.name || "");
      setCode(selectedWorkWeek?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedWorkWeek]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!workWeekName.trim() || !code.trim()) {
      setErrorMessage("Both Work Week Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: workWeekName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedWorkWeek) {
        await updateWorkWeek({ id: selectedWorkWeek.id, ...payload }).unwrap();
        enqueueSnackbar("Work Week updated successfully!", {
          variant: "success",
        });
      } else {
        await postWorkWeek(payload).unwrap();
        enqueueSnackbar("Work Week added successfully!", {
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
        selectedWorkWeek ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedWorkWeek ? "Edit Work Week" : "Add Work Week"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Work Week Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Work Week Name"
            value={workWeekName}
            onChange={(e) => setWorkWeekName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedWorkWeek}
      />
    </AppModal>
  );
}
