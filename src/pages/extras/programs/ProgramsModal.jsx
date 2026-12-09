import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostProgramsMutation,
  useUpdateProgramsMutation,
} from "../../../features/api/extras/programsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function ProgramsModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedProgram,
}) {
  const [programName, setProgramName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ programName: false, code: false });

  const [postProgram, { isLoading: adding }] = usePostProgramsMutation();
  const [updateProgram, { isLoading: updating }] = useUpdateProgramsMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      if (selectedProgram) {
        setProgramName(selectedProgram?.name || "");
        setCode(selectedProgram?.code || "");
      } else {
        setProgramName("");
        setCode("");
      }

      setErrorMessage(null);
      setErrors({ programName: false, code: false });
    }
  }, [open, selectedProgram]);

  const handleSubmit = async () => {
    setErrorMessage(null);

    const newErrors = {
      programName: !programName.trim(),
      code: !code.trim(),
    };
    setErrors(newErrors);

    if (newErrors.programName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: programName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedProgram) {
        await updateProgram({ id: selectedProgram.id, ...payload }).unwrap();
        enqueueSnackbar("Program updated successfully!", {
          variant: "success",
        });
      } else {
        await postProgram(payload).unwrap();
        enqueueSnackbar("Program created successfully!", {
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
        selectedProgram ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedProgram ? "Edit Program" : "Add Program"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Program Details</p>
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
            label="Program Name"
            value={programName}
            onChange={(e) => setProgramName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.programName}
            helperText={errors.programName ? "Program Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedProgram}
      />
    </AppModal>
  );
}
