import { useState, useEffect } from "react";
import { Alert } from "@mui/material";
import { useSnackbar } from "notistack";
import {
  usePostTeamsMutation,
  useUpdateTeamsMutation,
} from "../../../features/api/extras/teamsApi";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AppModal from "../../../reusable-components/app-modal/AppModal";
import ModalField from "../../../reusable-components/app-modal/ModalField";
import ModalFooter from "../../../reusable-components/app-modal/ModalFooter";

export default function TeamsModal({
  open,
  handleClose,
  refetch,
  showArchived,
  selectedTeam,
}) {
  const [teamName, setTeamName] = useState("");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({ teamName: false, code: false });

  const [postTeam, { isLoading: adding }] = usePostTeamsMutation();
  const [updateTeam, { isLoading: updating }] = useUpdateTeamsMutation();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (open) {
      setTeamName(selectedTeam?.name || "");
      setCode(selectedTeam?.code || "");
      setErrorMessage(null);
      setErrors({ teamName: false, code: false });
    }
  }, [open, selectedTeam]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    let newErrors = { teamName: false, code: false };

    if (!teamName.trim()) newErrors.teamName = true;
    if (!code.trim()) newErrors.code = true;

    setErrors(newErrors);

    if (newErrors.teamName || newErrors.code) {
      setErrorMessage("Please fill out all required fields.");
      return;
    }

    const payload = {
      name: teamName.trim(),
      code: code.trim(),
      status: showArchived ? "inactive" : "active",
    };

    try {
      if (selectedTeam) {
        await updateTeam({ id: selectedTeam.id, ...payload }).unwrap();
        enqueueSnackbar("Team updated successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });
      } else {
        await postTeam(payload).unwrap();
        enqueueSnackbar("Team added successfully!", {
          variant: "success",
          autoHideDuration: 2000,
        });
      }
      refetch();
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
        selectedTeam ? (
          <EditOutlinedIcon className="app-modal__header-icon" />
        ) : (
          <AddCircleOutlineIcon className="app-modal__header-icon" />
        )
      }
      title={selectedTeam ? "Edit Team" : "Add Team"}>
      {errorMessage && (
        <Alert severity="error" className="app-modal__alert">
          {errorMessage}
        </Alert>
      )}

      <div className="app-modal__group">
        <p className="app-modal__group-label">Team Details</p>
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
            label="Team Name"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            disabled={adding || updating}
            error={!!errors.teamName}
            helperText={errors.teamName ? "Team Name is required" : ""}
          />
        </div>
      </div>

      <ModalFooter
        onCancel={handleClose}
        onSubmit={handleSubmit}
        loading={!!(adding || updating)}
        isEdit={!!selectedTeam}
      />
    </AppModal>
  );
}
