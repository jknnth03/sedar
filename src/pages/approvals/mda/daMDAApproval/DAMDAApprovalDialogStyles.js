export const dialogPaperStyles = {
  borderRadius: 2,
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
};

export const dialogTitleStyles = {
  padding: "18px 26px",
};

export const titleBoxStyles = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

export const titleIconBoxStyles = {
  display: "flex",
  alignItems: "center",
  gap: 1,
};

export const titleTextStyles = {
  fontWeight: 600,
  color: "var(--accent-on-bg)",
  fontSize: "1rem",
};

export const closeIconStyles = {
  color: "var(--accent-on-bg)",
};

export const sectionBoxStyles = {
  backgroundColor: "var(--bg-paper)",
  border: "1px solid var(--border-color)",
  borderRadius: 2,
  p: 3,
  mb: 2,
};

export const sectionTitleStyles = {
  fontWeight: 600,
  color: "var(--accent-on-bg)",
  mb: 2,
  fontSize: "0.875rem",
};

export const fieldRowStyles = {
  display: "flex",
  gap: 6,
  mb: 1.5,
};

export const fieldRowLastStyles = {
  display: "flex",
  gap: 6,
};

export const fieldBoxStyles = {
  flex: 1,
  minHeight: "60px",
};

export const fieldLabelStyles = {
  color: "var(--accent-on-bg)",
  fontSize: "0.6875rem",
  fontWeight: 600,
  display: "block",
  mb: 0.5,
};

export const fieldValueStyles = {
  color: "#000000ff",
  fontSize: "0.8125rem",
};

export const descriptionValueStyles = {
  color: "#000000ff",
  fontSize: "0.8125rem",
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
};

export const processedBoxStyles = {
  textAlign: "center",
  py: 2,
  backgroundColor: "var(--bg-paper)",
  borderRadius: 2,
};

export const processedTextStyles = {
  fontSize: "1rem",
};

export const dialogActionsStyles = {
  px: 4.4,
  pb: 2,
  pt: 2,
  justifyContent: "flex-end",
  gap: 2,
};

export const rejectButtonStyles = {
  backgroundColor: "#dc3545",
  color: "white",
  minWidth: "100px",
  height: "40px",
  fontSize: "0.875rem",
  fontWeight: 600,
  textTransform: "uppercase",
  borderRadius: 1,
  "&:hover": {
    backgroundColor: "#c82333",
  },
};

export const approveButtonStyles = {
  backgroundColor: "#28a745",
  color: "white",
  minWidth: "100px",
  height: "40px",
  fontSize: "0.875rem",
  fontWeight: 600,
  textTransform: "uppercase",
  borderRadius: 1,
  "&:hover": {
    backgroundColor: "#218838",
  },
};

export const confirmDialogTitleStyles = {
  textAlign: "center",
  pt: 3,
};

export const confirmIconBoxStyles = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  mb: 2,
};

export const confirmIconStyles = {
  fontSize: "3.75rem",
  color: "#ff4400",
};

export const confirmTitleStyles = {
  color: "var(--accent-on-bg)",
  fontSize: "1.125rem",
};

export const confirmContentStyles = {
  textAlign: "center",
  px: 3,
};

export const confirmMessageStyles = {
  fontSize: "0.875rem",
  mb: 2,
};

export const confirmIdStyles = {
  fontSize: "0.8125rem",
  mb: 3,
};

export const textFieldStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
  },
};

export const confirmActionsStyles = {
  justifyContent: "center",
  pb: 3,
  px: 3,
};

export const confirmButtonBoxStyles = {
  display: "flex",
  gap: 2,
};

export const cancelButtonStyles = {
  borderRadius: 2,
  minWidth: 80,
  height: "40px",
  borderColor: "#d1d5db",
  color: "#4b5563",
  "&:hover": {
    borderColor: "#9ca3af",
    backgroundColor: "rgba(107, 114, 128, 0.04)",
  },
};

export const confirmActionButtonStyles = (confirmAction) => ({
  borderRadius: 2,
  minWidth: 80,
  height: "40px",
  backgroundColor: confirmAction === "approve" ? "#28a745" : "#dc3545",
  "&:hover": {
    backgroundColor: confirmAction === "approve" ? "#218838" : "#c82333",
  },
});

export const skeletonFieldBoxStyles = {
  flex: 1,
  minHeight: "60px",
};

export const skeletonTextStyles = {
  mb: 0.5,
};

export const skeletonRowStyles = {
  display: "flex",
  gap: 6,
  mb: 1.5,
};
