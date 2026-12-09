import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostTitlesMutation,
  useUpdateTitlesMutation,
} from "../../../features/api/extras/titleApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function TitleModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedTitle,
}) {
  const [titleName, setTitleName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ titleName: false, code: false });

  const [postTitle, { isLoading: adding }] = usePostTitlesMutation();
  const [updateTitle, { isLoading: updating }] = useUpdateTitlesMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setTitleName(selectedTitle?.name || "");
      setCode(selectedTitle?.code || "");
      setErrorMessage(null);
      setErrors({ titleName: false, code: false });
    }
  }, [open, selectedTitle]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    let newErrors = { titleName: false, code: false };

    if (!titleName.trim()) newErrors.titleName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.titleName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: titleName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedTitle) {
        await updateTitle({ id: selectedTitle.id, ...payload }).unwrap();
        enqueueSnackbar("Title updated successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });
      } else {
        await postTitle(payload).unwrap();
        enqueueSnackbar("Title added successfully!", {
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
        selectedTitle ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedTitle ? "Edit Title" : "Add Title"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Title Details</p>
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
            label="Title Name"
            value={titleName}
            onChange={(e) => setTitleName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.titleName}
            helperText={errors.titleName ? "Title Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedTitle}
      />
    </AppModal>
  );
}
