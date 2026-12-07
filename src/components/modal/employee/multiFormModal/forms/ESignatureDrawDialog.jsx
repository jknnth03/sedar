import { useCallback, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

const ESignatureDrawDialog = ({ onClose, onUse }) => {
  const canvasRef = useRef(null);
  const isPenDown = useRef(false);
  const [hasDrawing, setHasDrawing] = useState(false);

  // Runs once, when the canvas is on the screen: match its pixels to its size.
  const setUpCanvas = useCallback((canvas) => {
    canvasRef.current = canvas;
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    const context = canvas.getContext("2d");
    context.scale(ratio, ratio);
    context.lineWidth = 2.6;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#111";
  }, []);

  const draw = (event) => {
    const { left, top } = canvasRef.current.getBoundingClientRect();
    const context = canvasRef.current.getContext("2d");
    context.lineTo(event.clientX - left, event.clientY - top);
    context.stroke();
  };

  const handlePointerDown = (event) => {
    isPenDown.current = true;
    canvasRef.current.setPointerCapture(event.pointerId);
    canvasRef.current.getContext("2d").beginPath();
    draw(event);
  };

  const handlePointerMove = (event) => {
    if (!isPenDown.current) return;
    draw(event);
    setHasDrawing(true);
  };

  const handlePointerUp = () => {
    isPenDown.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    canvas
      .getContext("2d")
      .clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    setHasDrawing(false);
  };

  const handleUse = () => {
    canvasRef.current.toBlob((blob) =>
      onUse(new File([blob], "e-signature.png", { type: "image/png" })),
    );
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 700,
          color: "var(--accent-on-bg)",
        }}>
        DRAW SIGNATURE
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <canvas
          ref={setUpCanvas}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            display: "block",
            boxSizing: "border-box",
            width: "100%",
            height: "220px",
            border: "1px solid #c4c8d0",
            borderRadius: "4px",
            touchAction: "none",
            cursor: "crosshair",
          }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={handleClear}
          disabled={!hasDrawing}>
          Clear
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleUse}
          disabled={!hasDrawing}>
          Use signature
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ESignatureDrawDialog.propTypes = {
  onClose: PropTypes.func.isRequired,
  onUse: PropTypes.func.isRequired,
};

export default ESignatureDrawDialog;
