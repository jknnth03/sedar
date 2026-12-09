import ConfirmDialog from "../../../../reusable-components/confirm-dialog/ConfirmDialog";
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  IconButton,
  Box,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import MDADAFormPrinting from "../mdaform/MDAFormPrinting";

export const UpdateConfirmationDialog = ({
  open,
  isConfirming,
  selectedEntry,
  onConfirm,
  onCancel,
}) => {
  return (
    <ConfirmDialog
      open={open}
      onClose={isConfirming ? undefined : onCancel}
      onConfirm={onConfirm}
      tone="primary"
      message={
        <>
          Are you sure you want to <strong>Update</strong> this MDA-DA Form?
        </>
      }
      detail={selectedEntry && (selectedEntry?.reference_number || "")}
      loading={!!isConfirming}
    />
  );
};

export const ResubmitConfirmationDialog = ({
  open,
  isConfirming,
  selectedEntry,
  onConfirm,
  onCancel,
}) => {
  return (
    <ConfirmDialog
      open={open}
      onClose={isConfirming ? undefined : onCancel}
      onConfirm={onConfirm}
      tone="primary"
      message={
        <>
          Are you sure you want to <strong>Resubmit</strong> this MDA-DA Form?
        </>
      }
      detail={selectedEntry && (selectedEntry?.reference_number || "")}
      loading={!!isConfirming}
    />
  );
};

export const PrintDialog = ({ open, printData, onClose }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          width: "90vw",
          height: "90vh",
          maxWidth: "1200px",
          maxHeight: "900px",
        },
      }}>
      <DialogTitle>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}>
          <Typography variant="h6">Print MDA-DA Form</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ padding: 0 }}>
        {printData && <MDADAFormPrinting data={printData} />}
      </DialogContent>
    </Dialog>
  );
};
