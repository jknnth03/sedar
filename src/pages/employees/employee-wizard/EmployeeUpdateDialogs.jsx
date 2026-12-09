import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  CalendarToday as CalendarIcon,
  Close as CloseIcon,
  History as HistoryIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import { useGetEmployeeUpdateHistoryQuery } from "../../../features/api/employee/mainApi";

// Registered-employee updates (concern 10): review before saving, the pending
// update banner, and the update history. Change rows are read by key name
// because the backend may send the keys in any order.

const NAVY = "rgb(33, 61, 112)";
const today = () => dayjs().format("YYYY-MM-DD");
const shown = (value) =>
  value === null || value === undefined || value === "" ? "—" : value;
const savedAt = (value) =>
  value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "—";

const HEAD_SX = {
  backgroundColor: "#f8f9fa",
  color: "var(--accent-on-bg)",
  fontSize: "12px",
  fontWeight: 600,
  whiteSpace: "nowrap",
};
const LABEL_SX = {
  color: "var(--accent-on-bg)",
  fontSize: "11px",
  fontWeight: 600,
  display: "block",
  mb: 0.75,
};
const RESULT_PILL = {
  PENDING: { backgroundColor: "#fef3c7", color: "#92400e" },
  APPLIED: { backgroundColor: "#e5f5e8", color: "#1e7b34" },
  CANCELLED: { backgroundColor: "#eeeeee", color: "#555555" },
};

const DialogHeader = ({ title, onClose }) => (
  <DialogTitle
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 1,
      fontWeight: 600,
      fontSize: "1.05rem",
    }}>
    {title}
    <IconButton size="small" onClick={onClose} aria-label="Close">
      <CloseIcon />
    </IconButton>
  </DialogTitle>
);

// Same dashed empty box as the MRF Job Profile / Supporting Documents.
const EmptyBox = ({ text }) => (
  <Box
    sx={{
      border: "2px dashed #d1d5db",
      borderRadius: 2,
      py: 3,
      px: 2,
      textAlign: "center",
      backgroundColor: "var(--bg-subtle)",
    }}>
    <Typography sx={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>
      {text}
    </Typography>
  </Box>
);

export const ChangesTable = ({ changes }) => (
  <Table
    size="small"
    sx={{ border: "1px solid var(--border-color)", "& td": { fontSize: "13px" } }}>
    <TableHead>
      <TableRow>
        {["Section", "Field", "From", "To"].map((head) => (
          <TableCell key={head} sx={HEAD_SX}>
            {head}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
    <TableBody>
      {changes.map((change) => (
        <TableRow key={`${change.section}-${change.field}`}>
          <TableCell>{change.section}</TableCell>
          <TableCell>{change.label}</TableCell>
          <TableCell sx={{ color: "var(--text-muted)", textDecoration: "line-through" }}>
            {shown(change.old)}
          </TableCell>
          <TableCell sx={{ fontWeight: 600 }}>{shown(change.new)}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

// UPDATE → what the backend says will change. Dated changes need an effective date;
// photo, e-signature and files apply at once.
export const ReviewChangesDialog = ({
  open,
  review,
  employeeName,
  isSaving,
  dateError,
  onBack,
  onSave,
}) => {
  const [effectiveDate, setEffectiveDate] = useState(today());

  useEffect(() => {
    if (open) setEffectiveDate(today());
  }, [open]);

  const changes = review?.changes ?? [];
  const appliesNow = review?.applies_now ?? [];
  const hasDated = changes.length > 0;
  const isEmpty = !hasDated && appliesNow.length === 0;
  const isLater = hasDated && effectiveDate > today();
  const isDateInvalid = hasDated && (!effectiveDate || effectiveDate < today());

  return (
    <Dialog
      open={open}
      onClose={isSaving ? undefined : onBack}
      maxWidth="md"
      fullWidth>
      <DialogHeader
        title={`REVIEW CHANGES · ${employeeName}`}
        onClose={isSaving ? () => {} : onBack}
      />
      <DialogContent dividers>
        {isEmpty ? (
          <EmptyBox text="No changes to save." />
        ) : (
          <>
            {hasDated && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" sx={LABEL_SX}>
                  CHANGES
                </Typography>
                <ChangesTable changes={changes} />
              </Box>
            )}
            {hasDated && (
              // Same look as the wizard's own date fields (Emp Type step).
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  mb: 2,
                }}>
                <TextField
                  type="date"
                  label={
                    <>
                      Effective Date <span style={{ color: "red" }}>*</span>
                    </>
                  }
                  value={effectiveDate}
                  onChange={(event) => setEffectiveDate(event.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: today() }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarIcon />
                      </InputAdornment>
                    ),
                  }}
                  error={isDateInvalid || Boolean(dateError)}
                  disabled={isSaving}
                  fullWidth
                  onClick={(event) => event.target.showPicker?.()}
                  sx={{
                    "& .MuiOutlinedInput-root": { borderRadius: 2 },
                    // One calendar icon (ours, on the left); a click anywhere opens the picker.
                    "& input::-webkit-calendar-picker-indicator": {
                      display: "none",
                    },
                    "& input": { cursor: "pointer" },
                  }}
                />
              </Box>
            )}
            {appliesNow.length > 0 && (
              <Box>
                <Typography variant="caption" sx={LABEL_SX}>
                  APPLIES NOW
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    m: 0,
                    py: 1,
                    pl: 4,
                    border: "1px solid var(--border-color)",
                    borderRadius: 1,
                    fontSize: "13px",
                  }}>
                  {appliesNow.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </Box>
              </Box>
            )}
            {dateError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {dateError}
              </Alert>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        {isEmpty ? (
          <Button variant="outlined" onClick={onBack}>
            Close
          </Button>
        ) : (
          <>
            <Button variant="outlined" onClick={onBack} disabled={isSaving}>
              Back
            </Button>
            <Button
              variant="contained"
              color="success"
              disabled={isSaving || isDateInvalid}
              startIcon={isSaving ? <CircularProgress size={16} /> : null}
              onClick={() => onSave(hasDated ? effectiveDate : null)}>
              {isLater ? `Save for ${effectiveDate}` : "Save now"}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export const PendingUpdateBanner = ({
  pending,
  canCancel,
  onView,
  onCancel,
}) => (
  <Alert
    severity="warning"
    icon={<ScheduleIcon fontSize="small" />}
    sx={{ mb: 2, alignItems: "center", "& .MuiAlert-message": { flex: 1 } }}
    action={
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          onClick={onView}>
          VIEW
        </Button>
        {canCancel && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={onCancel}>
            CANCEL UPDATE
          </Button>
        )}
      </Box>
    }>
    <b>Pending update, effective {pending.effective_date}</b> · saved{" "}
    {savedAt(pending.saved_at)} by {pending.saved_by}
  </Alert>
);

export const PendingChangesDialog = ({ open, pending, onClose }) => (
  <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
    <DialogHeader
      title={`PENDING UPDATE · EFFECTIVE ${pending?.effective_date ?? ""}`}
      onClose={onClose}
    />
    <DialogContent dividers>
      <ChangesTable changes={pending?.changes ?? []} />
    </DialogContent>
    <DialogActions sx={{ px: 3, py: 1.5 }}>
      <Button variant="outlined" onClick={onClose}>
        Close
      </Button>
    </DialogActions>
  </Dialog>
);

export const CancelPendingDialog = ({
  open,
  pending,
  isCancelling,
  onClose,
  onConfirm,
}) => (
  <Dialog
    open={open}
    onClose={isCancelling ? undefined : onClose}
    maxWidth="xs"
    fullWidth>
    <DialogTitle sx={{ fontWeight: 600, fontSize: "1.05rem" }}>
      Cancel pending update?
    </DialogTitle>
    <DialogContent>
      <Typography sx={{ fontSize: "14px" }}>
        The update effective {pending?.effective_date} won&apos;t be applied.
      </Typography>
    </DialogContent>
    <DialogActions sx={{ px: 3, py: 1.5 }}>
      <Button variant="outlined" onClick={onClose} disabled={isCancelling}>
        Keep it
      </Button>
      <Button
        variant="contained"
        color="error"
        onClick={onConfirm}
        disabled={isCancelling}
        startIcon={isCancelling ? <CircularProgress size={16} /> : null}>
        Cancel update
      </Button>
    </DialogActions>
  </Dialog>
);

const PER_PAGE = 25;

export const UpdateHistoryDialog = ({
  open,
  employeeId,
  employeeName,
  onClose,
}) => {
  const [page, setPage] = useState(0);
  const { data, isFetching, isError } = useGetEmployeeUpdateHistoryQuery(
    { id: employeeId, page: page + 1, perPage: PER_PAGE },
    { skip: !open || !employeeId },
  );

  useEffect(() => {
    if (open) setPage(0);
  }, [open]);

  const rows = data?.result?.data ?? [];
  const total = data?.result?.total ?? 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogHeader
        title={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <HistoryIcon />
            {`UPDATE HISTORY · ${employeeName}`}
          </Box>
        }
        onClose={onClose}
      />
      <DialogContent dividers>
        {isError ? (
          <Alert severity="error">Could not load the update history.</Alert>
        ) : isFetching && rows.length === 0 ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : rows.length === 0 ? (
          <EmptyBox text="No updates yet." />
        ) : (
          <>
            <Table
              size="small"
              sx={{
                border: "1px solid var(--border-color)",
                "& td": { fontSize: "13px", verticalAlign: "top" },
                opacity: isFetching ? 0.6 : 1,
              }}>
              <TableHead>
                <TableRow>
                  {["Saved", "By", "Effective", "Result", "Changes"].map(
                    (head) => (
                      <TableCell
                        key={head}
                        sx={{
                          ...HEAD_SX,
                          width: head === "Changes" ? "45%" : undefined,
                        }}>
                        {head}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {savedAt(row.saved_at)}
                    </TableCell>
                    <TableCell>{shown(row.saved_by)}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {shown(row.effective_date)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.result}
                        size="small"
                        sx={{
                          ...RESULT_PILL[row.result],
                          fontWeight: 700,
                          fontSize: "11px",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      {(row.changes ?? []).map((change) => (
                        <div key={`${change.section}-${change.field}`}>
                          <b>{change.label}:</b>{" "}
                          <Box
                            component="span"
                            sx={{
                              color: "var(--text-muted)",
                              textDecoration: "line-through",
                            }}>
                            {shown(change.old)}
                          </Box>{" "}
                          → {shown(change.new)}
                        </div>
                      ))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={total}
              page={page}
              onPageChange={(event, next) => setPage(next)}
              rowsPerPage={PER_PAGE}
              rowsPerPageOptions={[PER_PAGE]}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

EmptyBox.propTypes = { text: PropTypes.string };
DialogHeader.propTypes = { title: PropTypes.node, onClose: PropTypes.func };
ChangesTable.propTypes = { changes: PropTypes.array };
ReviewChangesDialog.propTypes = {
  open: PropTypes.bool,
  review: PropTypes.object,
  employeeName: PropTypes.string,
  isSaving: PropTypes.bool,
  dateError: PropTypes.string,
  onBack: PropTypes.func,
  onSave: PropTypes.func,
};
PendingUpdateBanner.propTypes = {
  pending: PropTypes.object,
  canCancel: PropTypes.bool,
  onView: PropTypes.func,
  onCancel: PropTypes.func,
};
PendingChangesDialog.propTypes = {
  open: PropTypes.bool,
  pending: PropTypes.object,
  onClose: PropTypes.func,
};
CancelPendingDialog.propTypes = {
  open: PropTypes.bool,
  pending: PropTypes.object,
  isCancelling: PropTypes.bool,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
};
UpdateHistoryDialog.propTypes = {
  open: PropTypes.bool,
  employeeId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  employeeName: PropTypes.string,
  onClose: PropTypes.func,
};
