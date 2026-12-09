import { useEffect, useState } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostRequisitionsMutation,
  useUpdateRequisitionsMutation,
} from "../../../features/api/extras/requisitionsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

const RequisitionsModal = ({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedRequisition,
}) => {
  const { enqueueSnackbar } = useSnackbar();

  const [requisitionName, setRequisitionName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    requisitionName: false,
    code: false,
  });

  const [postRequisition, { isLoading: adding }] =
    usePostRequisitionsMutation();
  const [updateRequisition, { isLoading: updating }] =
    useUpdateRequisitionsMutation();

  useEffect(() => {
    if (open && selectedRequisition) {
      setRequisitionName(selectedRequisition?.name || "");
      setCode(selectedRequisition?.code || "");
      setErrorMessage(null);
      setErrors({
        requisitionName: false,
        code: false,
      });
    } else if (!selectedRequisition) {
      setRequisitionName("");
      setCode("");
      setErrorMessage(null);
      setErrors({
        requisitionName: false,
        code: false,
      });
    }
  }, [open, selectedRequisition]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    // Validation
    let newErrors = {
      requisitionName: false,
      code: false,
    };

    if (!requisitionName.trim()) newErrors.requisitionName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.requisitionName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: requisitionName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedRequisition) {
        await updateRequisition({
          id: selectedRequisition.id,
          ...payload,
        }).unwrap();
        enqueueSnackbar("Requisition type updated successfully!", {
          variant: "success",
        });
      } else {
        await postRequisition(payload).unwrap();
        enqueueSnackbar("Requisition type created successfully!", {
          variant: "success",
        });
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
        selectedRequisition ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedRequisition ? "Edit Requisition" : "Add Requisition"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Requisition Details</p>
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
            label="Requisition Name"
            value={requisitionName}
            onChange={(e) => setRequisitionName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.requisitionName}
            helperText={
              errors.requisitionName ? "Requisition Name is required" : ""
            }
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedRequisition}
      />
    </AppModal>
  );
};

export default RequisitionsModal;
