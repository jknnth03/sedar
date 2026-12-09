import PropTypes from "prop-types";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

// Shows an attached image at full size (fit to the screen).
const ImagePreviewDialog = ({ open, onClose, src, title = "Photo" }) => (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth={false}
    PaperProps={{
      sx: {
        width: "auto",
        maxWidth: "min(92vw, 960px)",
        borderRadius: "12px",
        backgroundColor: "var(--bg-paper)",
      },
    }}>
    <DialogTitle
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        py: 1.25,
        pr: 1,
        borderBottom: "1px solid var(--border-color)",
      }}>
      <Typography
        component="span"
        noWrap
        title={title}
        sx={{
          flex: 1,
          minWidth: 0,
          fontWeight: 600,
          fontSize: "0.95rem",
          color: "var(--text-dialog-title)",
        }}>
        {title}
      </Typography>
      <IconButton aria-label="Close" onClick={onClose} size="small">
        <CloseIcon fontSize="small" />
      </IconButton>
    </DialogTitle>
    <DialogContent
      sx={{
        p: "16px !important",
        display: "flex",
        justifyContent: "center",
        backgroundColor: "var(--bg-subtle)",
      }}>
      {src && (
        <Box
          component="img"
          src={src}
          alt={title}
          sx={{
            display: "block",
            maxWidth: "100%",
            maxHeight: "75vh",
            objectFit: "contain",
            borderRadius: "8px",
          }}
        />
      )}
    </DialogContent>
  </Dialog>
);

ImagePreviewDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  src: PropTypes.string,
  title: PropTypes.string,
};

export default ImagePreviewDialog;
