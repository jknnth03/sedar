import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";

import {
  usePostStatusMutation,
  useUpdateStatusMutation,
} from "../../../features/api/extras/statusExtrasApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function StatusModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedStatus,
}) {
  const [statusName, setStatusName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postStatus, { isLoading: adding }] = usePostStatusMutation();
  const [updateStatus, { isLoading: updating }] = useUpdateStatusMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setStatusName(selectedStatus?.name || "");
      setCode(selectedStatus?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedStatus]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!statusName.trim() || !code.trim()) {
      setErrorMessage("Both Status Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: statusName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedStatus) {
        await updateStatus({ id: selectedStatus.id, ...payload }).unwrap();
        enqueueSnackbar("Status updated successfully!", {
          variant: "success",
        });
      } else {
        await postStatus(payload).unwrap();
        enqueueSnackbar("Status added successfully!", {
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
        selectedStatus ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedStatus ? "Edit Status" : "Add Status"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Status Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Status Name"
            value={statusName}
            onChange={(e) => setStatusName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedStatus}
      />
    </AppModal>
  );
}
