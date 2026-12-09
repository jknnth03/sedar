import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostToolsMutation,
  useUpdateToolsMutation,
} from "../../../features/api/extras/toolsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function ToolsModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedTool,
}) {
  const [toolName, setToolName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);

  const [postTool, { isLoading: adding }] = usePostToolsMutation();
  const [updateTool, { isLoading: updating }] = useUpdateToolsMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setToolName(selectedTool?.name || "");
      setCode(selectedTool?.code || "");
      setErrorMessage(null);
    }
  }, [open, selectedTool]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!toolName.trim() || !code.trim()) {
      setErrorMessage("Both Tool Name and Code cannot be empty.");
      return;
    }

    const payload = {
      name: toolName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedTool) {
        await updateTool({ id: selectedTool.id, ...payload }).unwrap();
        enqueueSnackbar("Tool updated successfully!", { variant: "success" });
      } else {
        await postTool(payload).unwrap();
        enqueueSnackbar("Tool added successfully!", { variant: "success" });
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
        selectedTool ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedTool ? "Edit Tool" : "Add Tool"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Tool Details</p>
        <div className="app-modal__stack">
          <ModalField
            label="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={adding || updating}
          />
          <ModalField
            label="Tool Name"
            value={toolName}
            onChange={(e) => setToolName(e.target.value)}
            disabled={adding || updating}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedTool}
      />
    </AppModal>
  );
}
