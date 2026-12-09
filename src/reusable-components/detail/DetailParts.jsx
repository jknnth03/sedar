import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import {
  Cancel as CancelIcon,
  CheckCircle as CheckCircleIcon,
  Close as CloseIcon,
  Undo as ReturnIcon,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import dayjs from "dayjs";

// Shared pieces of the read windows (STYLE.md section 3, style B).
export const NAVY = "var(--palette-primary)";

// One chip map for every window (STYLE.md, status chips).
export const STATUS_CHIP = {
  "FOR RECEIVING": { color: "#f57c00", bgColor: "#fff4e6" },
  RECEIVED: { color: "#2e7d32", bgColor: "#e8f5e9" },
  RETURNED: { color: "#d32f2f", bgColor: "#ffebee" },
  REJECTED: { color: "#d32f2f", bgColor: "#ffebee" },
  PENDING: { color: "#1d4ed8", bgColor: "#eff6ff" },
  "FOR APPROVAL": { color: "#1d4ed8", bgColor: "#eff6ff" },
  APPROVED: { color: "#2e7d32", bgColor: "#e8f5e9" },
  "AWAITING RESUBMISSION": { color: "#9c27b0", bgColor: "#f3e5f5" },
  CANCELLED: { color: "#6b7280", bgColor: "#f3f4f6" },
};

// Colours for a list row's chip, so a list and its window match (F86).
export const getChipColors = (label) =>
  STATUS_CHIP[getStatusLabel(label)] || { color: "#757575", bgColor: "#f5f5f5" };

// An MRF's status in the words its lists use: PENDING is "FOR APPROVAL",
// APPROVED is "FOR RECEIVING" (waiting for HR).
export const getMrfStatusLabel = (status) => {
  const label = getStatusLabel(status);
  if (label === "PENDING") return "FOR APPROVAL";
  if (label === "APPROVED") return "FOR RECEIVING";
  return label;
};

export const getStatusLabel = (status) =>
  String(status || "")
    .toUpperCase()
    .replace(/[_-]+/g, " ")
    .trim();

// Paper of a read window: fits its content, scrolls inside past 88% of the screen.
export const DETAIL_PAPER_SX = {
  borderRadius: 2,
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  maxHeight: "88vh",
  maxWidth: "1200px",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
};

// The scrolling body under the header.
export const DETAIL_BODY_SX = {
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  px: 3,
  py: 2.5,
};

// The footer bar: reason on the left, buttons on the right.
export const DETAIL_FOOTER_SX = {
  borderTop: "1px solid var(--border-color)",
  px: 3,
  py: 1.75,
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 1.5,
  justifyContent: "flex-end",
};

// Up to 4 facts in one row; 5-6 in two rows of 3; 7-8 in two rows of 4.
export const getFactColumns = (count) =>
  count === 5 || count === 6
    ? "minmax(0, 1.6fr) minmax(0, 1.2fr) minmax(0, 1fr)"
    : "repeat(4, minmax(0, 1fr))";

export const StatusChip = ({ status }) => {
  const label = getStatusLabel(status);
  if (!label) return null;
  const chip = STATUS_CHIP[label] || STATUS_CHIP.PENDING;
  return (
    <Chip
      label={label}
      size="small"
      sx={{
        height: 22,
        fontSize: "11px",
        fontWeight: 700,
        color: chip.color,
        backgroundColor: chip.bgColor,
        border: `1px solid ${chip.color}`,
      }}
    />
  );
};

// Form type line, "REF · SUBJECT" + status chip, then "Requested by NAME · ...".
export const DetailHeader = ({
  formType,
  title,
  status,
  extraStatus,
  requestedBy,
  meta = [],
  onClose,
  closeDisabled = false,
}) => {
  const metaParts = meta.filter(Boolean);
  return (
    <DialogTitle sx={{ px: 3, py: 2, borderBottom: "1px solid var(--border-color)" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
        }}>
        <Box sx={{ minWidth: 0 }}>
          {formType && (
            <Typography
              sx={{
                fontSize: "11px",
                fontWeight: 600,
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}>
              {formType}
            </Typography>
          )}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              flexWrap: "wrap",
            }}>
            <Typography sx={{ fontSize: "20px", fontWeight: 700, color: "var(--accent-on-bg)" }}>
              {title}
            </Typography>
            <StatusChip status={status} />
            {/* A second state next to the status, e.g. RECEIVED + CANCELLED. */}
            <StatusChip status={extraStatus} />
          </Box>
          {(requestedBy || metaParts.length > 0) && (
            <Typography sx={{ fontSize: "14px", color: "var(--text-secondary)", mt: 0.25 }}>
              {requestedBy && (
                <>
                  Requested by{" "}
                  <Box
                    component="span"
                    sx={{ fontWeight: 600, color: "var(--text-primary)" }}>
                    {requestedBy}
                  </Box>
                </>
              )}
              {metaParts
                .map((part, index) =>
                  index === 0 && !requestedBy ? part : ` · ${part}`,
                )
                .join("")}
            </Typography>
          )}
        </Box>
        <IconButton onClick={onClose} size="small" disabled={closeDisabled}>
          <CloseIcon sx={{ color: "var(--accent-on-bg)" }} />
        </IconButton>
      </Box>
    </DialogTitle>
  );
};

// One fact: navy label on one line, the value under it, a muted dash when empty.
export const Fact = ({ label, value, caption, emphasize = false, sx }) => (
  <Box sx={{ minWidth: 0, ...sx }}>
    <Typography
      variant="caption"
      sx={{
        color: "var(--accent-on-bg)",
        fontSize: "12px",
        fontWeight: 600,
        display: "block",
        mb: 0.5,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: value ? "var(--text-primary)" : "var(--text-muted)",
        fontSize: emphasize ? "15px" : "14px",
        fontWeight: emphasize && value ? 600 : 400,
        lineHeight: 1.4,
        wordBreak: "break-word",
        whiteSpace: "pre-line",
      }}>
      {value || "—"}
    </Typography>
    {caption && (
      <Typography
        variant="caption"
        sx={{ color: "var(--text-secondary)", fontSize: "13px", wordBreak: "break-word" }}>
        {caption}
      </Typography>
    )}
  </Box>
);

export const SectionLabel = ({ children }) => (
  <Typography
    sx={{
      fontWeight: 700,
      color: "var(--accent-on-bg)",
      mb: 1.25,
      fontSize: "13px",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    }}>
    {children}
  </Typography>
);

// Small grey caps over a group of facts in a long record (STYLE.md, labelled groups).
export const GroupLabel = ({ children, first = false }) => (
  <Typography
    sx={{
      fontSize: "12px",
      fontWeight: 600,
      color: "var(--text-secondary)",
      textTransform: "uppercase",
      letterSpacing: "0.04em",
      mt: first ? 0 : 2.5,
      mb: 1.25,
    }}>
    {children}
  </Typography>
);

// Facts on one grid; `children` can add spanning fields on the same grid.
export const FactGrid = ({ facts = [], columns, children }) => {
  const shown = facts.filter(Boolean);
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr 1fr",
          md: columns || getFactColumns(shown.length),
        },
        columnGap: 3,
        rowGap: 2.5,
      }}>
      {shown.map((fact) => (
        <Fact key={fact.label} {...fact} />
      ))}
      {children}
    </Box>
  );
};

// A thin divider and a section heading.
export const Section = ({ title, children }) => (
  <>
    <Divider sx={{ my: 2.5 }} />
    {title && <SectionLabel>{title}</SectionLabel>}
    {children}
  </>
);

// Files in a row of 3 (one column on narrow screens).
export const FileGrid = ({ children }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
      columnGap: 2,
      rowGap: 0.25,
    }}>
    {children}
  </Box>
);

// Raw <table> cells don't get the app font (there is no global body font),
// so the shared tables set the theme's font themselves.
const TABLE_FONT = (theme) => theme.typography.fontFamily;

const isSame = (from, to) =>
  String(from ?? "").trim() === String(to ?? "").trim();

// Every FROM / TO pair as one row: | field | From | To |. The new value is
// bold; rows that don't change are greyed (STYLE.md, From → To table).
export const ChangesTable = ({ rows = [] }) => {
  const shown = rows.filter(Boolean);
  if (shown.length === 0) return null;
  const cell = {
    px: 1.5,
    py: 1,
    fontSize: "14px",
    borderBottom: "1px solid var(--border-color)",
  };
  const head = {
    ...cell,
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--accent-on-bg)",
    textTransform: "uppercase",
    backgroundColor: "var(--bg-subtle)",
  };
  return (
    <Box
      component="table"
      sx={{
        width: "100%",
        borderCollapse: "collapse",
        tableLayout: "fixed",
        fontFamily: TABLE_FONT,
      }}>
      <Box component="thead">
        <Box component="tr">
          <Box
            component="th"
            sx={{ ...head, width: "22%", textAlign: "left" }}
          />
          <Box component="th" sx={{ ...head, textAlign: "left" }}>
            From
          </Box>
          <Box component="th" sx={{ ...head, textAlign: "left" }}>
            To
          </Box>
        </Box>
      </Box>
      <Box component="tbody">
        {/* `unchanged`: grey the row even when To is empty (nothing picked). */}
        {shown.map(({ label, from, to, unchanged = false }) => {
          const same = unchanged || isSame(from, to);
          const muted = { color: "var(--text-muted)" };
          return (
            <Box component="tr" key={label}>
              <Box
                component="td"
                sx={{
                  ...cell,
                  fontSize: "12px",
                  fontWeight: 600,
                  color: same ? "var(--text-muted)" : "var(--accent-on-bg)",
                  textTransform: "uppercase",
                }}>
                {label}
              </Box>
              <Box
                component="td"
                sx={{
                  ...cell,
                  ...(same || !from ? muted : { color: "var(--text-primary)" }),
                }}>
                {from || "—"}
              </Box>
              <Box
                component="td"
                sx={{
                  ...cell,
                  ...(same || !to ? muted : { color: "var(--text-primary)", fontWeight: 600 }),
                }}>
                {to || "—"}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

// "Jan 1 – Jun 30, 2027" (STYLE.md, date ranges).
export const formatDateRange = (start, end) => {
  if (!start && !end) return "";
  if (!start || !end) return dayjs(start || end).format("MMM D, YYYY");
  const from = dayjs(start);
  const to = dayjs(end);
  return from.year() === to.year()
    ? `${from.format("MMM D")} – ${to.format("MMM D, YYYY")}`
    : `${from.format("MMM D, YYYY")} – ${to.format("MMM D, YYYY")}`;
};

const isBlank = (value) =>
  value === null || value === undefined || String(value).trim() === "";

// A read-only table in the shared style (STYLE.md, tables): columns empty in
// every row are hidden, the key column is bold navy, rows alternate shading,
// number columns (`align: "right"`) are right-aligned. Empty cells show "—".
export const DataTable = ({ columns = [], rows = [], getRowKey }) => {
  const shown = columns.filter(
    (column) =>
      column.always ||
      rows.some(
        (row) => !isBlank(column.render ? column.render(row) : row[column.key]),
      ),
  );
  const cell = {
    px: 1.5,
    py: 1,
    fontSize: "14px",
    borderBottom: "1px solid var(--border-color)",
    verticalAlign: "top",
    whiteSpace: "pre-line",
    wordBreak: "break-word",
  };
  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box
        component="table"
        sx={{
          width: "100%",
          borderCollapse: "collapse",
          fontFamily: TABLE_FONT,
        }}>
        <Box component="thead">
          <Box component="tr">
            {shown.map((column) => (
              <Box
                component="th"
                key={column.key}
                sx={{
                  ...cell,
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "var(--accent-on-bg)",
                  textTransform: "uppercase",
                  backgroundColor: "var(--bg-subtle)",
                  textAlign: column.align || "left",
                  width: column.width,
                  whiteSpace: "nowrap",
                }}>
                {column.label}
              </Box>
            ))}
          </Box>
        </Box>
        <Box component="tbody">
          {rows.map((row, index) => (
            <Box
              component="tr"
              key={getRowKey ? getRowKey(row, index) : (row.id ?? index)}
              sx={{ backgroundColor: index % 2 ? "var(--bg-subtle)" : "var(--bg-paper)" }}>
              {shown.map((column) => {
                const value = column.render
                  ? column.render(row)
                  : row[column.key];
                return (
                  <Box
                    component="td"
                    key={column.key}
                    sx={{
                      ...cell,
                      textAlign: column.align || "left",
                      ...(isBlank(value)
                        ? { color: "var(--text-muted)" }
                        : column.isKey
                          ? { color: "var(--accent-on-bg)", fontWeight: 700 }
                          : { color: "var(--text-primary)" }),
                    }}>
                    {isBlank(value) ? (column.emptyText ?? "—") : value}
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

// A file (PDF or image blob) in a window of its own.
export const BlobViewerDialog = ({
  open,
  title,
  blob,
  isFetching,
  error,
  onClose,
}) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!(blob instanceof Blob)) {
      setUrl(null);
      return undefined;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  const center = {
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "var(--bg-subtle)",
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      PaperProps={{
        sx: {
          width: "80vw",
          height: "90vh",
          maxWidth: "none",
          borderRadius: 2,
        },
      }}>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid var(--border-color)",
          px: 3,
          py: 1.5,
        }}>
        <Typography sx={{ fontWeight: 600, fontSize: "16px" }}>
          {title || "Attachment"}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, overflow: "hidden" }}>
        {isFetching ? (
          <Box sx={center}>
            <CircularProgress size={40} />
          </Box>
        ) : error ? (
          <Box sx={center}>
            <Typography color="error">
              Unable to load the attachment.
            </Typography>
          </Box>
        ) : url ? (
          <iframe
            src={url}
            width="100%"
            height="100%"
            style={{ border: "none" }}
            title={title || "Attachment"}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

// Spinner while a window's data loads.
export const DetailLoading = ({ text }) => (
  <Box
    sx={{
      minHeight: 300,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: 2,
    }}>
    {text ? (
      <Typography variant="body2" color="text.secondary">
        {text}
      </Typography>
    ) : (
      <CircularProgress size={40} />
    )}
  </Box>
);

// The last section of an approval window (STYLE.md, approval dialogs):
// what you decided once actioned; nothing while pending (no comment box,
// the reject reason is asked in its confirm).
export const DecisionSection = ({
  isProcessed,
  status,
  actionedAt,
  reason,
  savedComments,
}) =>
  isProcessed ? (
    <Section title="Your decision">
      <Box sx={{ maxWidth: 520 }}>
        <Typography sx={{ fontSize: "14px", color: "var(--text-secondary)" }}>
          You {String(status || "").toLowerCase()} this request
          {actionedAt
            ? ` on ${dayjs(actionedAt).format("MMM D, YYYY · h:mm A")}`
            : ""}
          .
        </Typography>
        {reason && <Fact label="REASON" value={reason} sx={{ mt: 1.5 }} />}
        {savedComments && (
          <Fact label="COMMENTS" value={savedComments} sx={{ mt: 1.5 }} />
        )}
      </Box>
    </Section>
  ) : null;

const footerButtonSx = {
  width: 150,
  height: "40px",
  fontSize: "14px",
  fontWeight: 600,
  borderRadius: 1,
};

// Footer of an approval window: Reject / Return outlined red, Approve filled
// green; `middle` holds a side-path button such as CAT 2's Create PDP II.
export const DecisionFooter = ({
  onReject,
  onApprove,
  isLoading = false,
  actionType,
  rejectLabel = "Reject",
  approveLabel = "Approve",
  middle,
  reasonText,
}) => {
  const busy = (type) => isLoading && actionType === type;
  return (
    <Box sx={DETAIL_FOOTER_SX}>
      {reasonText && (
        <Typography sx={{ fontSize: "14px", color: "var(--text-secondary)", mr: "auto" }}>
          {reasonText}
        </Typography>
      )}
      {onReject && (
        <Button
          onClick={onReject}
          variant="outlined"
          disabled={isLoading}
          startIcon={
            busy("reject") ? (
              <CircularProgress size={16} color="inherit" />
            ) : rejectLabel === "Return" ? (
              <ReturnIcon />
            ) : (
              <CancelIcon />
            )
          }
          sx={{
            ...footerButtonSx,
            borderColor: "#dc3545",
            color: "#dc3545",
            "&:hover": {
              borderColor: "#c82333",
              backgroundColor: "rgba(220, 53, 69, 0.04)",
            },
          }}>
          {busy("reject") ? "Processing..." : rejectLabel}
        </Button>
      )}
      {middle}
      {onApprove && (
        <Button
          onClick={onApprove}
          variant="contained"
          disabled={isLoading}
          startIcon={
            busy("approve") ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <CheckCircleIcon />
            )
          }
          sx={{
            ...footerButtonSx,
            backgroundColor: "#28a745",
            color: "white",
            boxShadow: "none",
            "&:hover": { backgroundColor: "#218838" },
          }}>
          {busy("approve") ? "Processing..." : approveLabel}
        </Button>
      )}
    </Box>
  );
};

// Footer of a create / edit form (STYLE.md 3b): what's missing on the left,
// a plain Cancel and a navy Submit / Save on the right. Green stays for
// Approve / Receive.
export const FormFooter = ({
  reasonText,
  onCancel,
  onSubmit,
  submitLabel = "Save",
  submitIcon,
  isSubmitting = false,
  submitDisabled = false,
  cancelDisabled = false,
}) => (
  <Box sx={DETAIL_FOOTER_SX}>
    {reasonText && (
      <Typography sx={{ fontSize: "14px", color: "var(--text-secondary)", mr: "auto" }}>
        {reasonText}
      </Typography>
    )}
    {onCancel && (
      <Button
        onClick={onCancel}
        disabled={cancelDisabled || isSubmitting}
        sx={{ color: "var(--text-secondary)", fontWeight: 600, height: "40px", px: 2 }}>
        Cancel
      </Button>
    )}
    <Button
      onClick={onSubmit}
      variant="contained"
      disabled={submitDisabled || isSubmitting}
      startIcon={
        isSubmitting ? (
          <CircularProgress size={16} color="inherit" />
        ) : (
          submitIcon
        )
      }
      sx={{
        ...footerButtonSx,
        backgroundColor: NAVY,
        color: "white",
        boxShadow: "none",
        "&:hover": { backgroundColor: "color-mix(in srgb, var(--palette-primary) 85%, black)" },
      }}>
      {isSubmitting ? "Saving..." : submitLabel}
    </Button>
  </Box>
);

// Outlined navy footer button (Print, Create PDP II, Edit).
export const NavyOutlinedButton = ({ children, sx, ...props }) => (
  <Button
    variant="outlined"
    {...props}
    sx={{ ...footerButtonSx, color: "var(--accent-on-bg)", borderColor: NAVY, ...sx }}>
    {children}
  </Button>
);

StatusChip.propTypes = { status: PropTypes.string };
GroupLabel.propTypes = { children: PropTypes.node, first: PropTypes.bool };
FactGrid.propTypes = {
  facts: PropTypes.array,
  columns: PropTypes.string,
  children: PropTypes.node,
};
Section.propTypes = { title: PropTypes.node, children: PropTypes.node };
FileGrid.propTypes = { children: PropTypes.node };
ChangesTable.propTypes = { rows: PropTypes.array };
DataTable.propTypes = {
  columns: PropTypes.array,
  rows: PropTypes.array,
  getRowKey: PropTypes.func,
};
DetailLoading.propTypes = { text: PropTypes.string };
BlobViewerDialog.propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  blob: PropTypes.any,
  isFetching: PropTypes.bool,
  error: PropTypes.any,
  onClose: PropTypes.func,
};
DecisionSection.propTypes = {
  isProcessed: PropTypes.bool,
  status: PropTypes.string,
  actionedAt: PropTypes.string,
  reason: PropTypes.string,
  savedComments: PropTypes.string,
};
DecisionFooter.propTypes = {
  onReject: PropTypes.func,
  onApprove: PropTypes.func,
  isLoading: PropTypes.bool,
  actionType: PropTypes.string,
  rejectLabel: PropTypes.string,
  approveLabel: PropTypes.string,
  middle: PropTypes.node,
  reasonText: PropTypes.node,
};
FormFooter.propTypes = {
  reasonText: PropTypes.node,
  onCancel: PropTypes.func,
  onSubmit: PropTypes.func,
  submitLabel: PropTypes.string,
  submitIcon: PropTypes.node,
  isSubmitting: PropTypes.bool,
  submitDisabled: PropTypes.bool,
  cancelDisabled: PropTypes.bool,
};
NavyOutlinedButton.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.object,
};
DetailHeader.propTypes = {
  formType: PropTypes.string,
  title: PropTypes.node,
  status: PropTypes.string,
  requestedBy: PropTypes.string,
  meta: PropTypes.arrayOf(PropTypes.string),
  onClose: PropTypes.func,
  closeDisabled: PropTypes.bool,
};
Fact.propTypes = {
  label: PropTypes.string,
  value: PropTypes.node,
  caption: PropTypes.node,
  emphasize: PropTypes.bool,
  sx: PropTypes.object,
};
SectionLabel.propTypes = { children: PropTypes.node };
