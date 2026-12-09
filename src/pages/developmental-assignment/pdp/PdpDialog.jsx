import { FormSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import EditOffIcon from "@mui/icons-material/EditOff";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import SendIcon from "@mui/icons-material/Send";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useSnackbar } from "notistack";
import PdpContent, { PdpSummary } from "./PdpContent";
import PdpPrintForm from "./PdpPrintForm";
import PdpView, { PdpOneTabs } from "./PdpView";
import { getErrors, toForm, toPayload, withStarterRows } from "./pdpFormUtils";
import {
  DraftButton,
  StyledDialog,
  StyledDialogActions,
  StyledDialogContent,
  StyledDialogTitle,
  SubmitButton,
} from "./PdpModalStyles";

const NOT_EDITABLE = ["APPROVED", "CANCELLED", "KICKOFF_COMPLETE"];
const PRINTABLE = ["APPROVED", "KICKOFF_COMPLETE", "FOR_ASSESSMENT"];

// Used by PDP and PDP 2. `onSave(payload, "draft" | "submit" | "update")` opens the page's own confirmation, and the page closes this dialog when the save succeeds.
const PdpDialog = ({ open, onClose, onSave, entry, query }) => {
  const { enqueueSnackbar } = useSnackbar();
  const contentRef = useRef(null);
  const [editForm, setEditForm] = useState(null); // null = view
  const [checkedAs, setCheckedAs] = useState(null); // "draft" or "submit" after a blocked save
  const [isPrinting, setIsPrinting] = useState(false);

  const { currentData, isFetching, error } = query;
  const task = currentData?.result;

  const isForApproval = task?.status === "FOR_APPROVAL";
  const isEditing = editForm !== null;
  const errors = isEditing && checkedAs ? getErrors(editForm, checkedAs) : {};

  const stopEditing = () => {
    setEditForm(null);
    setCheckedAs(null);
  };

  useEffect(() => {
    setEditForm(null);
    setCheckedAs(null);
    setIsPrinting(false);
  }, [open, entry?.id]);

  const save = (saveAs) => {
    const messages = Object.values(getErrors(editForm, saveAs));
    if (messages.length > 0) {
      setCheckedAs(saveAs);
      enqueueSnackbar("Please check the fields marked in red.", {
        variant: "error",
        autoHideDuration: 3000,
      });
      setTimeout(() =>
        contentRef.current
          ?.querySelector(".Mui-error")
          ?.scrollIntoView({ block: "center", behavior: "smooth" }),
      );
      return;
    }
    setCheckedAs(null);
    const action = saveAs === "submit" && isForApproval ? "update" : saveAs;
    onSave(toPayload(editForm, saveAs), action);
  };

  const canEdit = task && !isFetching && !NOT_EDITABLE.includes(task.status);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <StyledDialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <StyledDialogTitle component="div">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <AssignmentIcon sx={{ color: "var(--accent-on-bg)" }} />
            <Typography variant="h6" component="h2">
              {isEditing ? "EDIT PDP SUBMISSION" : "VIEW PDP SUBMISSION"}
            </Typography>
            {isEditing ? (
              <Tooltip title="CANCEL EDIT" arrow>
                <IconButton aria-label="Cancel edit" onClick={stopEditing}>
                  <EditOffIcon
                    sx={{ fontSize: "20px", color: "rgba(235, 0, 0, 1)" }}
                  />
                </IconButton>
              </Tooltip>
            ) : (
              <Tooltip
                title={canEdit ? "EDIT FORM" : "Edit not available"}
                arrow>
                <span>
                  <IconButton
                    aria-label="Edit form"
                    disabled={!canEdit}
                    onClick={() => setEditForm(withStarterRows(toForm(task)))}>
                    <EditIcon
                      sx={{
                        fontSize: "20px",
                        color: canEdit
                          ? "rgba(0, 136, 32, 1)"
                          : "rgba(0, 0, 0, 0.26)",
                      }}
                    />
                  </IconButton>
                </span>
              </Tooltip>
            )}
            {!isEditing && PRINTABLE.includes(task?.status) && (
              <Tooltip title="PRINT" arrow>
                <IconButton
                  aria-label="Print"
                  onClick={() => setIsPrinting(true)}>
                  <PrintIcon
                    sx={{ fontSize: "1.25rem", color: "var(--accent-on-bg)" }}
                  />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          <IconButton aria-label="Close" onClick={onClose}>
            <CloseIcon sx={{ fontSize: "18px" }} />
          </IconButton>
        </StyledDialogTitle>

        {task && <PdpSummary task={task} isEditing={isEditing} />}

        <StyledDialogContent ref={contentRef}>
          {error ? (
            <Alert severity="error">
              Failed to load PDP details. Please try again.
            </Alert>
          ) : !task ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <FormSkeleton fields={6} />
            </Box>
          ) : (
            <PdpOneTabs task={task}>
              {!isEditing ? (
                <PdpView task={task} />
              ) : (
                <PdpContent
                  form={editForm}
                  errors={errors}
                  onChange={setEditForm}
                />
              )}
            </PdpOneTabs>
          )}
        </StyledDialogContent>

        {isEditing && (
          <StyledDialogActions>
            {!isForApproval && (
              <DraftButton onClick={() => save("draft")} sx={{ mr: 2 }}>
                <SaveIcon sx={{ fontSize: 16 }} />
                SAVE AS DRAFT
              </DraftButton>
            )}
            <SubmitButton onClick={() => save("submit")}>
              {isForApproval ? (
                <EditIcon sx={{ fontSize: 16 }} />
              ) : (
                <SendIcon sx={{ fontSize: 16 }} />
              )}
              {isForApproval ? "UPDATE" : "SUBMIT"}
            </SubmitButton>
          </StyledDialogActions>
        )}
      </StyledDialog>

      <Dialog
        open={isPrinting}
        onClose={() => setIsPrinting(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { maxWidth: "1200px", height: "90vh" } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e0e0e0",
            p: 2,
          }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Print PDP Form
          </Typography>
          <IconButton aria-label="Close" onClick={() => setIsPrinting(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 0, overflow: "auto" }}>
          {task && <PdpPrintForm task={task} />}
        </DialogContent>
      </Dialog>
    </LocalizationProvider>
  );
};

export default PdpDialog;
