import { useEffect, useState } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";

import {
  usePostBanksMutation,
  useUpdateBanksMutation,
} from "../../../features/api/extras/banksApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

const BanksModal = ({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedBank,
}) => {
  const { enqueueSnackbar } = useSnackbar();

  const [bankName, setBankName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({
    bankName: false,
    code: false,
  });

  const [postBank, { isLoading: adding }] = usePostBanksMutation();
  const [updateBank, { isLoading: updating }] = useUpdateBanksMutation();

  useEffect(() => {
    if (open && selectedBank) {
      setBankName(selectedBank?.name || "");
      setCode(selectedBank?.code || "");
      setErrorMessage(null);
      setErrors({ bankName: false, code: false });
    } else if (!selectedBank) {
      setBankName("");
      setCode("");
      setErrorMessage(null);
      setErrors({ bankName: false, code: false });
    }
  }, [open, selectedBank]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    const newErrors = {
      bankName: !bankName.trim(),
      code: !code.trim(),
    };

    setErrors(newErrors);

    if (newErrors.bankName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: bankName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedBank) {
        await updateBank({
          id: selectedBank.id,
          ...payload,
        }).unwrap();
        enqueueSnackbar("Bank updated successfully!", {
          variant: "success",
        });
      } else {
        await postBank(payload).unwrap();
        enqueueSnackbar("Bank created successfully!", {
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
        selectedBank ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedBank ? "Edit Bank" : "Add Bank"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Bank Details</p>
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
            label="Bank Name"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.bankName}
            helperText={errors.bankName ? "Bank name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedBank}
      />
    </AppModal>
  );
};

export default BanksModal;
