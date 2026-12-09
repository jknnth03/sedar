import {
  FormSkeleton,
  PreviewSkeleton,
} from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  CircularProgress,
  Autocomplete,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
} from "@mui/material";
import {
  CheckCircle as ReceiveIcon,
  Block as CancelIcon,
  Help as HelpIcon,
  Undo as ReturnIcon,
  InfoOutlined as InfoIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import dayjs from "dayjs";
import {
  useCancelReceivedMrfMutation,
  useGetHireOptionsQuery,
} from "../../../features/api/receiving/receivingApi";
import { useSnackbar } from "notistack";
import {
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  Fact,
  NAVY,
  SectionLabel,
} from "../../../reusable-components/detail/DetailParts";

// The newest CANCELLED entry of the activity log: who, when and why (concern 12).
const getCancelEntry = (submission) =>
  (submission?.activity_log || [])
    .filter((entry) => entry.event_type === "CANCELLED")
    .sort(
      (a, b) => dayjs(b.timestamp).valueOf() - dayjs(a.timestamp).valueOf(),
    )[0] || null;

const GREY_OUTLINE_SX = {
  borderColor: "#d1d5db",
  color: "#4b5563",
  "&:hover": {
    borderColor: "#9ca3af",
    backgroundColor: "rgba(107, 114, 128, 0.04)",
  },
};

// HR cancelling a received MRF: the shared confirm look (styles/ConfirmationDialog,
// STYLE.md confirm windows) with a required reason; CANCEL MRF stays off until
// one is typed.
const CancelMrfDialog = ({ open, reference, isLoading, onBack, onConfirm }) => {
  const [reason, setReason] = useState("");
  useEffect(() => {
    if (open) setReason("");
  }, [open]);
  return (
    <Dialog
      open={open}
      onClose={isLoading ? undefined : onBack}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        },
      }}>
      <DialogTitle sx={{ textAlign: "center", pt: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" mb={2}>
          <HelpIcon sx={{ fontSize: 60, color: "#ff4400" }} />
        </Box>
        <Typography
          variant="h6"
          fontWeight="bold"
          textAlign="center"
          sx={{ color: "#213d70", fontSize: "18px" }}>
          Confirm Cancel
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ textAlign: "center", px: 3 }}>
        <Typography variant="body1" gutterBottom sx={{ fontSize: "14px", mb: 2 }}>
          Are you sure you want to cancel this manpower requisition form?
        </Typography>
        {reference && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: "13px", mb: 3 }}>
            Manpower Requisition Form - {reference}
          </Typography>
        )}
        <TextField
          label="Reason for Cancellation"
          placeholder="Please provide a reason for cancelling this form..."
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          multiline
          rows={3}
          fullWidth
          inputProps={{ maxLength: 2000 }}
          disabled={isLoading}
          variant="outlined"
          sx={{
            mt: reference ? 0 : 1,
            "& .MuiOutlinedInput-root": { borderRadius: 2 },
          }}
        />
      </DialogContent>
      <DialogActions sx={{ justifyContent: "center", pb: 3, px: 3 }}>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            onClick={onBack}
            disabled={isLoading}
            sx={{
              ...GREY_OUTLINE_SX,
              borderRadius: 2,
              minWidth: 80,
              height: "40px",
            }}>
            Back
          </Button>
          <Button
            variant="contained"
            onClick={() => onConfirm(reason.trim())}
            disabled={isLoading || !reason.trim()}
            sx={{
              borderRadius: 2,
              minWidth: 80,
              height: "40px",
              backgroundColor: "#dc3545",
              "&:hover": { backgroundColor: "#c82333" },
            }}>
            {isLoading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "CANCEL MRF"
            )}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};
import MrfReadView, {
  toMrfView,
} from "../../../reusable-components/detail/MrfReadView";
import { useGetNextEmployeeIdQuery } from "../../../features/api/employee/mainApi";
import { useGetAllShowPrefixesQuery } from "../../../features/api/extras/prefixesApi";

const HIRE_TYPES = {
  MOVEMENT: "MOVEMENT",
  INTERNAL: "INTERNAL",
  EXTERNAL: "EXTERNAL",
};

const ADDITIONAL_REQUISITION_NAME = "ADDITIONAL MANPOWER";

const extractHireOptionRows = (response) =>
  (Array.isArray(response) ? response : response?.result || response?.data) ||
  [];

const getHireOptionLabel = (option) =>
  option?.full_name || option?.name || option?.employee_name || "";

const getHireOptionSubtitle = (option) =>
  [option?.employee_code, option?.position_title, option?.current_status]
    .filter(Boolean)
    .join(" • ");

const getPrefixLabel = (option) =>
  option?.name || option?.code || option?.prefix || "";

const getFilingHireTypeLabel = (filing) => {
  if (filing?.hire_type_label) return filing.hire_type_label;
  if (filing?.hire_type === "MOVEMENT") return "Internal · Employee movement";
  if (filing?.hire_type === "INTERNAL") return "Internal · Returning employee";
  if (filing?.hire_type === "EXTERNAL") return "External";
  return "";
};

const getPersonName = (person) => {
  if (!person) return "";
  if (typeof person === "string") return person;
  return person.full_name || person.name || person.employee_name || "";
};

const resolveEmployeeToBeReplaced = (submission) => {
  const submittable = submission?.submittable || {};
  const requisitionName = String(
    submittable.requisition_type?.name || "",
  ).toUpperCase();

  if (requisitionName === ADDITIONAL_REQUISITION_NAME) return "";

  const candidates = [
    submittable.replacement_info,
    submittable.replacement,
    submission?.replacement_info,
    submission?.replacement,
  ].filter(Boolean);

  // Movement replacements are no longer skipped: for
  // "REPLACEMENT DUE TO EMPLOYEE MOVEMENT" the employee who moved
  // lives in replacement.employee and must be shown as the one replaced.
  for (const candidate of candidates) {
    const name =
      getPersonName(candidate.details?.employee) ||
      getPersonName(candidate.employee) ||
      getPersonName(candidate.employee_to_be_replaced) ||
      getPersonName(candidate);
    if (name) return name;
  }

  return (
    getPersonName(submittable.employee_to_be_replaced) ||
    getPersonName(submittable.employee_to_be_replaced_id) ||
    getPersonName(submission?.replacement_move?.employee) ||
    ""
  );
};

// Shared read-window parts (STYLE.md section 3).
const FilingField = Fact;
const SideLabel = SectionLabel;

const getHireOptionsLabel = (hireType, internalMode) => {
  if (hireType === "EXTERNAL") return "Search registered new hire";
  if (internalMode === HIRE_TYPES.MOVEMENT) return "Search employee";
  return "Search former employee";
};

const RECEIVE_AS_TEXT = {
  MOVEMENT: "An active employee moving in from another position.",
  INTERNAL: "A former employee coming back.",
  EXTERNAL: "A new hire registered for this MRF.",
};

const SubmissionDialog = ({
  open,
  onClose,
  submission,
  isDialogLoading = false,
  onReceive,
  onReturn,
  isLoading = false,
}) => {
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelMrf, { isLoading: isCancelling }] =
    useCancelReceivedMrfMutation();
  const { enqueueSnackbar } = useSnackbar();

  const [hireType, setHireType] = useState(null);
  const [internalMode, setInternalMode] = useState(HIRE_TYPES.MOVEMENT);

  const [inputValue, setInputValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedPrefix, setSelectedPrefix] = useState(null);
  const inputReasonRef = useRef("input");

  const activeHireType =
    hireType === "INTERNAL"
      ? internalMode
      : hireType === "EXTERNAL"
        ? HIRE_TYPES.EXTERNAL
        : null;

  useEffect(() => {
    if (inputReasonRef.current !== "input") return;
    const timeout = setTimeout(() => {
      setDebouncedSearch(inputValue.trim());
    }, 400);
    return () => clearTimeout(timeout);
  }, [inputValue]);

  const { data: hireOptionsData, isFetching: isLoadingHireOptions } =
    useGetHireOptionsQuery(
      {
        id: submission?.id,
        hire_type: activeHireType,
        search: debouncedSearch,
      },
      {
        skip: !open || !activeHireType || !submission?.id,
      },
    );

  const showReturningFields =
    hireType === "INTERNAL" &&
    internalMode === HIRE_TYPES.INTERNAL &&
    Boolean(selectedOption);

  const { data: prefixesData, isFetching: isLoadingPrefixes } =
    useGetAllShowPrefixesQuery(undefined, {
      skip: !open || !showReturningFields,
    });

  const prefixOptions = useMemo(
    () => extractHireOptionRows(prefixesData),
    [prefixesData],
  );

  const { currentData: nextIdData } = useGetNextEmployeeIdQuery(
    selectedPrefix?.id,
    {
      skip: !open || !showReturningFields || !selectedPrefix?.id,
    },
  );

  const nextIdNumber =
    nextIdData?.next_id_number ?? nextIdData?.result?.next_id_number ?? null;

  // The backend gives the returning employee the next free number for the
  // prefix at the moment of receiving; HR can't type one (F79).
  const newEmployeeCode =
    selectedPrefix && nextIdNumber != null
      ? `${getPrefixLabel(selectedPrefix)}-${nextIdNumber}`
      : "";

  const hireOptions = useMemo(
    () => (activeHireType ? extractHireOptionRows(hireOptionsData) : []),
    [hireOptionsData, activeHireType],
  );

  const resetSelection = () => {
    inputReasonRef.current = "input";
    setInputValue("");
    setDebouncedSearch("");
    setSelectedOption(null);
    setSelectedPrefix(null);
  };

  const resetHireState = () => {
    setHireType(null);
    setInternalMode(HIRE_TYPES.MOVEMENT);
    resetSelection();
  };

  useEffect(() => {
    if (!open) {
      setConfirmationOpen(false);
      setConfirmationAction("");
      resetHireState();
    }
  }, [open]);

  useEffect(() => {
    resetHireState();
  }, [submission?.id]);

  const handleClose = () => onClose();

  const handleConfirmCancel = async (reason) => {
    try {
      await cancelMrf({ id: submission.id, reason }).unwrap();
      setCancelOpen(false);
      enqueueSnackbar("MRF cancelled.", { variant: "success" });
    } catch (error) {
      enqueueSnackbar(
        error?.data?.errors?.reason?.[0] ||
          error?.data?.message ||
          "Could not cancel the MRF.",
        { variant: "error" },
      );
    }
  };

  // Pick (or clear, with null) the employee in the inline list.
  const handlePickOption = (option) => {
    setSelectedOption(option);
    setSelectedPrefix(
      option && activeHireType === HIRE_TYPES.INTERNAL
        ? option.prefix || null
        : null,
    );
  };

  // One pick for "Receive as": MOVEMENT and INTERNAL (returning) are both
  // hire type INTERNAL with a different mode; EXTERNAL stands alone.
  const handleSelectReceiveAs = (value) => {
    if (value === activeHireType) return;
    if (value === HIRE_TYPES.EXTERNAL) {
      setHireType("EXTERNAL");
      setInternalMode(HIRE_TYPES.MOVEMENT);
    } else {
      setHireType("INTERNAL");
      setInternalMode(value);
    }
    resetSelection();
  };

  const buildHireData = () => {
    if (!activeHireType || !selectedOption) return null;

    const payload = {
      hire_type: activeHireType,
      employee_to_be_hired_id: selectedOption.id,
    };

    if (activeHireType === HIRE_TYPES.INTERNAL) {
      if (selectedPrefix) {
        payload.prefix_id = selectedPrefix.id;
      }
    }

    return payload;
  };

  const isReturningFieldsValid =
    !showReturningFields || Boolean(selectedPrefix);

  const isHireSelectionValid = Boolean(
    activeHireType && selectedOption && isReturningFieldsValid,
  );

  // Shown next to the buttons while RECEIVE is disabled.
  const getReceiveBlockedReason = () => {
    if (!hireType) return "Pick a hire type to receive this MRF.";
    if (!selectedOption) {
      return hireType === "EXTERNAL"
        ? "Pick the registered new hire."
        : "Pick the employee.";
    }
    if (showReturningFields) {
      if (!selectedPrefix) return "Pick the prefix.";
    }
    return "";
  };
  const receiveBlockedReason = isHireSelectionValid
    ? ""
    : getReceiveBlockedReason();

  const handleReceive = () => {
    if (!isHireSelectionValid) return;
    setConfirmationAction("receive");
    setConfirmationOpen(true);
  };

  const handleReturn = () => {
    setConfirmationAction("return");
    setConfirmationOpen(true);
  };

  const handleConfirmReceive = async () => {
    const hireData = buildHireData();
    if (onReceive) {
      try {
        await onReceive(submission, hireData);
      } catch {}
    }
    setConfirmationOpen(false);
    handleClose();
  };

  const handleConfirmReturn = async (reason) => {
    if (onReturn) {
      try {
        await onReturn(submission, reason);
      } catch {}
    }
    setConfirmationOpen(false);
    handleClose();
  };

  const handleConfirmAction = (reason) => {
    if (confirmationAction === "receive") {
      handleConfirmReceive();
    } else if (confirmationAction === "return") {
      handleConfirmReturn(reason);
    }
  };

  const submittable = submission?.submittable || {};
  const position = submittable.position || {};

  const getFormType = () =>
    submission?.form?.name || "Manpower Requisition Form";
  const getPosition = () => position.title?.name || "";
  // The same MRF view as the requester, monitoring and approval windows.
  const baseMrfView = submission ? toMrfView(submission) : null;
  const mrfView = baseMrfView
    ? {
        ...baseMrfView,
        employee:
          baseMrfView.employee || resolveEmployeeToBeReplaced(submission) || "",
      }
    : null;
  const referenceNumber = submittable.reference_number || "";
  const requestedBy = submission?.submitted_by?.full_name || "";
  const departmentName =
    submission?.charging?.department_name || submission?.charging?.name || "";
  const submittedOn = submission?.created_at
    ? dayjs(submission.created_at).format("MMM D, YYYY")
    : "";
  const filing = submission?.filing || null;
  // Concern 12: a received MRF can be cancelled; the status stays RECEIVED.
  const isCancelled = submission?.lifecycle_status === "CANCELLED";
  const cancelState = submission?.cancel || null;
  const cancelEntry = isCancelled ? getCancelEntry(submission) : null;
  const cancelReason = cancelEntry?.context?.reason;
  const getFiledAt = () =>
    filing?.filed_at
      ? dayjs(filing.filed_at).format("MMM D, YYYY · h:mm A")
      : "";

  const isProcessed =
    submission?.status === "APPROVED" ||
    submission?.status === "RECEIVED" ||
    submission?.status === "RETURNED";

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType={getFormType()}
          title={
            [referenceNumber, getPosition()].filter(Boolean).join(" · ") ||
            "Manpower Requisition"
          }
          status={submission?.status}
          extraStatus={isCancelled ? "CANCELLED" : ""}
          requestedBy={submission ? requestedBy : ""}
          meta={submission ? [departmentName, submittedOn] : []}
          onClose={handleClose}
          closeDisabled={isLoading}
        />

        {isDialogLoading || !submission ? (
          <Box
            sx={{
              flex: 1,
              minHeight: 300,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              gap: 2,
            }}>
            {isDialogLoading ? (
              <>
                <CircularProgress size={40} />
                <Typography variant="body2" color="text.secondary">
                  Loading form details...
                </Typography>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No data available.
              </Typography>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
            }}>
            {/* Style B: one column, top to bottom (STYLE.md section 3). */}
            <Box
              sx={{ flex: 1, minHeight: 0, overflowY: "auto", px: 3, py: 2.5 }}>
              <MrfReadView mrf={mrfView} />

              {!isProcessed && (
                <>
                  <Divider sx={{ my: 2.5 }} />
                  <Box sx={{ maxWidth: 520 }}>
                    <SideLabel>Filing</SideLabel>
                    <ToggleButtonGroup
                      exclusive
                      fullWidth
                      size="small"
                      value={activeHireType}
                      onChange={(e, value) => {
                        if (value) handleSelectReceiveAs(value);
                      }}
                      sx={{
                        backgroundColor: "#fff",
                        "& .MuiToggleButton-root": {
                          fontSize: "14px",
                          fontWeight: 600,
                          textTransform: "none",
                          color: "#4b5563",
                          py: 0.6,
                        },
                        "& .Mui-selected": {
                          color: `${NAVY} !important`,
                          backgroundColor: "rgba(33, 61, 112, 0.1) !important",
                        },
                      }}>
                      <ToggleButton value={HIRE_TYPES.MOVEMENT}>
                        Movement
                      </ToggleButton>
                      <ToggleButton value={HIRE_TYPES.INTERNAL}>
                        Returning
                      </ToggleButton>
                      <ToggleButton value={HIRE_TYPES.EXTERNAL}>
                        External
                      </ToggleButton>
                    </ToggleButtonGroup>
                    {activeHireType && (
                      <Typography
                        sx={{
                          fontSize: "13px",
                          color: "#6b7280",
                          mt: 0.75,
                          mb: 1.5,
                        }}>
                        {RECEIVE_AS_TEXT[activeHireType]}
                      </Typography>
                    )}
                    {hireType && (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 1.5,
                        }}>
                        {selectedOption ? (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.25,
                              px: 1.5,
                              py: 1,
                              backgroundColor: "#fff",
                              border: `1px solid ${NAVY}`,
                              borderRadius: 1.5,
                            }}>
                            <ReceiveIcon sx={{ color: "var(--accent-on-bg)", fontSize: 18 }} />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                sx={{ fontSize: "14px", fontWeight: 600 }}>
                                {getHireOptionLabel(selectedOption)}
                              </Typography>
                              <Typography
                                sx={{ fontSize: "12px", color: "#666" }}>
                                {getHireOptionSubtitle(selectedOption)}
                              </Typography>
                            </Box>
                            <Button
                              size="small"
                              onClick={() => handlePickOption(null)}
                              sx={{
                                flex: "none",
                                minWidth: 0,
                                fontSize: "13px",
                                fontWeight: 600,
                              }}>
                              Change
                            </Button>
                          </Box>
                        ) : (
                          <Box>
                            <TextField
                              size="small"
                              fullWidth
                              value={inputValue}
                              onChange={(e) => {
                                inputReasonRef.current = "input";
                                setInputValue(e.target.value);
                              }}
                              placeholder={getHireOptionsLabel(
                                hireType,
                                internalMode,
                              )}
                              sx={{ backgroundColor: "#fff" }}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <SearchIcon
                                      sx={{ fontSize: 18, color: "#9ca3af" }}
                                    />
                                  </InputAdornment>
                                ),
                                endAdornment: isLoadingHireOptions ? (
                                  <InputAdornment position="end">
                                    <CircularProgress size={14} />
                                  </InputAdornment>
                                ) : null,
                              }}
                            />
                            <Box
                              sx={{
                                mt: 1,
                                maxHeight: 240,
                                overflowY: "auto",
                                backgroundColor: "#fff",
                                border: "1px solid #e5e7eb",
                                borderRadius: 1.5,
                              }}>
                              {hireOptions.length === 0 ? (
                                <Typography
                                  sx={{
                                    fontSize: "13.5px",
                                    color: "#9ca3af",
                                    px: 1.5,
                                    py: 1.25,
                                  }}>
                                  {isLoadingHireOptions
                                    ? "Searching…"
                                    : "No matches"}
                                </Typography>
                              ) : (
                                hireOptions.map((option) => (
                                  <Box
                                    key={option.id}
                                    onClick={() => handlePickOption(option)}
                                    sx={{
                                      px: 1.5,
                                      py: 0.75,
                                      cursor: "pointer",
                                      borderBottom: "1px solid #f1f3f5",
                                      "&:last-of-type": { borderBottom: 0 },
                                      "&:hover": { backgroundColor: "#f5f7fb" },
                                    }}>
                                    <Typography sx={{ fontSize: "14px" }}>
                                      {getHireOptionLabel(option)}
                                    </Typography>
                                    <Typography
                                      sx={{ fontSize: "12px", color: "#666" }}>
                                      {getHireOptionSubtitle(option)}
                                    </Typography>
                                  </Box>
                                ))
                              )}
                            </Box>
                          </Box>
                        )}

                        {showReturningFields && (
                          <>
                            <Box
                              sx={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 2,
                              }}>
                              <Autocomplete
                                disableClearable
                                options={prefixOptions}
                                loading={isLoadingPrefixes}
                                value={selectedPrefix}
                                getOptionLabel={(option) =>
                                  option?.id != null &&
                                  option.id === selectedOption?.prefix?.id
                                    ? `${getPrefixLabel(option)} (former record)`
                                    : getPrefixLabel(option)
                                }
                                isOptionEqualToValue={(option, value) =>
                                  option.id === value.id
                                }
                                onChange={(e, newValue) =>
                                  setSelectedPrefix(newValue)
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Prefix"
                                    size="small"
                                    InputProps={{
                                      ...params.InputProps,
                                      endAdornment: (
                                        <>
                                          {isLoadingPrefixes ? (
                                            <CircularProgress size={16} />
                                          ) : null}
                                          {params.InputProps.endAdornment}
                                        </>
                                      ),
                                    }}
                                  />
                                )}
                              />
                            </Box>

                            {newEmployeeCode && (
                              <Box
                                sx={{
                                  backgroundColor: "#e3f4ec",
                                  border: "1px solid #b7e0cc",
                                  borderRadius: 1,
                                  px: 1.5,
                                  py: 1,
                                  fontSize: "14px",
                                  color: "#1b5e43",
                                }}>
                                New employee code:{" "}
                                <Box component="span" sx={{ fontWeight: 700 }}>
                                  {newEmployeeCode}
                                </Box>
                              </Box>
                            )}
                          </>
                        )}
                      </Box>
                    )}
                  </Box>
                </>
              )}

              {filing && (
                <>
                  <Divider sx={{ my: 2.5 }} />
                  <SideLabel>Filing</SideLabel>
                  {/* Trial layout (F157): same 3 columns as the MRF facts
                      above; the long "From position" label gets its own row. */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr 1fr",
                        md: "repeat(3, minmax(0, 1fr))",
                      },
                      columnGap: 3,
                      rowGap: 2.5,
                    }}>
                    <FilingField
                      label="EMPLOYEE"
                      value={filing.employee?.full_name}
                      caption={filing.employee?.employee_code}
                    />
                    <FilingField
                      label="HIRE TYPE"
                      value={getFilingHireTypeLabel(filing)}
                    />
                    <FilingField
                      label="FILED BY"
                      value={filing.filed_by?.full_name}
                      caption={getFiledAt()}
                    />
                    {filing.moved_from_position && (
                      <Box sx={{ gridColumn: "1 / -1" }}>
                        <FilingField
                          label="FROM POSITION"
                          value={
                            filing.moved_from_position.title_with_unit ||
                            filing.moved_from_position.title
                          }
                        />
                      </Box>
                    )}
                  </Box>
                </>
              )}

              {isProcessed && !filing && (
                <>
                  <Divider sx={{ my: 2.5 }} />
                  <Typography sx={{ fontSize: "14px", color: "#6b7280" }}>
                    {submission?.status === "RECEIVED"
                      ? "This MRF has already been received."
                      : submission?.status === "RETURNED"
                        ? "This MRF has been returned."
                        : "This MRF has already been approved."}
                  </Typography>
                </>
              )}
            </Box>

            {!isProcessed && (
              <Box
                sx={{
                  borderTop: "1px solid #e5e7eb",
                  px: 3,
                  py: 1.75,
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 2,
                }}>
                {receiveBlockedReason && (
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                    <InfoIcon sx={{ fontSize: 16, color: "#9ca3af" }} />
                    <Typography sx={{ fontSize: "14px", color: "#6b7280" }}>
                      {receiveBlockedReason}
                    </Typography>
                  </Box>
                )}
                <Box sx={{ display: "flex", gap: 1.5, ml: "auto" }}>
                  <Button
                    onClick={handleReturn}
                    variant="outlined"
                    sx={{
                      borderColor: "#dc3545",
                      color: "#dc3545",
                      width: 150,
                      height: "40px",
                      fontSize: "14px",
                      fontWeight: 600,
                      borderRadius: 1,
                      "&:hover": {
                        borderColor: "#c82333",
                        backgroundColor: "rgba(220, 53, 69, 0.04)",
                      },
                    }}
                    disabled={isLoading}
                    startIcon={<ReturnIcon />}>
                    Return
                  </Button>
                  <Button
                    onClick={handleReceive}
                    variant="contained"
                    sx={{
                      backgroundColor: "#28a745",
                      color: "white",
                      width: 150,
                      height: "40px",
                      fontSize: "14px",
                      fontWeight: 600,
                      borderRadius: 1,
                      boxShadow: "none",
                      "&:hover": { backgroundColor: "#218838" },
                    }}
                    disabled={isLoading || !isHireSelectionValid}
                    startIcon={
                      isLoading ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <ReceiveIcon />
                      )
                    }>
                    {isLoading ? "Processing..." : "Receive"}
                  </Button>
                </Box>
              </Box>
            )}

            {isProcessed && isCancelled && (
              <Box sx={DETAIL_FOOTER_SX}>
                <Typography
                  sx={{ fontSize: "14px", color: "#6b7280", mr: "auto" }}>
                  {cancelEntry
                    ? [
                        `Cancelled by ${cancelEntry.actor?.full_name || "HR"} on ${dayjs(cancelEntry.timestamp).format("MMM D, YYYY")}.`,
                        cancelReason && `Reason: ${cancelReason}`,
                      ]
                        .filter(Boolean)
                        .join(" ")
                    : "This MRF was cancelled."}
                </Typography>
              </Box>
            )}

            {isProcessed && !isCancelled && cancelState && (
              <Box sx={DETAIL_FOOTER_SX}>
                {!cancelState.allowed && cancelState.blocked_reason && (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      mr: "auto",
                    }}>
                    <InfoIcon sx={{ fontSize: 16, color: "#9ca3af" }} />
                    <Typography sx={{ fontSize: "14px", color: "#6b7280" }}>
                      {cancelState.blocked_reason}
                    </Typography>
                  </Box>
                )}
                {/* B47: cancel is open for a month after receiving. */}
                {cancelState.allowed && cancelState.available_until && (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      mr: "auto",
                    }}>
                    <InfoIcon sx={{ fontSize: 16, color: "#9ca3af" }} />
                    <Typography sx={{ fontSize: "14px", color: "#6b7280" }}>
                      {`Can be cancelled until ${dayjs(cancelState.available_until).format("MMM D, YYYY")}.`}
                    </Typography>
                  </Box>
                )}
                <Button
                  onClick={() => setCancelOpen(true)}
                  variant="outlined"
                  disabled={!cancelState.allowed || isCancelling}
                  startIcon={<CancelIcon />}
                  sx={{
                    borderColor: "#dc3545",
                    color: "#dc3545",
                    height: "40px",
                    px: 2.5,
                    fontSize: "14px",
                    fontWeight: 600,
                    borderRadius: 1,
                    "&:hover": {
                      borderColor: "#c82333",
                      backgroundColor: "rgba(220, 53, 69, 0.04)",
                    },
                  }}>
                  Cancel MRF
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Dialog>

      <CancelMrfDialog
        open={cancelOpen}
        reference={referenceNumber}
        isLoading={isCancelling}
        onBack={() => setCancelOpen(false)}
        onConfirm={handleConfirmCancel}
      />

      <ConfirmationDialog
        open={confirmationOpen}
        onClose={() => setConfirmationOpen(false)}
        onConfirm={handleConfirmAction}
        action={confirmationAction}
        submission={submission}
        isLoading={isLoading}
      />
    </>
  );
};

const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  action,
  submission,
  isLoading = false,
}) => {
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  useEffect(() => {
    if (!open) {
      setReason("");
      setReasonError("");
    }
  }, [open, action]);

  const handleConfirm = () => {
    if (action === "return" && !reason.trim()) {
      setReasonError("Reason is required for return");
      return;
    }
    setReasonError("");
    if (action === "return") {
      onConfirm(reason.trim());
    } else {
      onConfirm();
    }
  };

  const handleReasonChange = (e) => {
    setReason(e.target.value);
    if (reasonError) setReasonError("");
  };

  const getConfirmationTitle = () => {
    if (!action) return "Confirmation";
    return action === "receive" ? "Confirm Receive" : "Confirm Return";
  };

  const getConfirmationMessage = () => {
    if (!action || !submission) return "";
    return action === "receive"
      ? "Are you sure you want to receive this manpower form?"
      : "Are you sure you want to return this manpower form?";
  };

  const getConfirmButtonText = () => {
    if (!action) return "Confirm";
    return action === "receive" ? "RECEIVE" : "RETURN";
  };

  const getSubmissionDisplayName = () =>
    submission?.form?.name || "Manpower Requisition Form";

  const getSubmissionReference = () =>
    submission?.submittable?.reference_number || submission?.id || "N/A";

  const canConfirmReturn = action === "return" ? reason.trim() : true;
  const shouldShowReasonField = action === "return";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        },
      }}>
      <DialogTitle sx={{ textAlign: "center", pt: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" mb={2}>
          <HelpIcon sx={{ fontSize: "3.75rem", color: "#ff4400" }} />
        </Box>
        <Typography
          variant="h6"
          fontWeight="bold"
          textAlign="center"
          sx={{ color: "var(--accent-on-bg)", fontSize: "1.125rem" }}>
          {getConfirmationTitle()}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ textAlign: "center", px: 3 }}>
        <Typography
          variant="body1"
          gutterBottom
          sx={{ fontSize: "0.875rem", mb: 2 }}>
          {getConfirmationMessage()}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontSize: "0.8125rem", mb: shouldShowReasonField ? 3 : 0 }}>
          {getSubmissionDisplayName()} - {getSubmissionReference()}
        </Typography>

        {shouldShowReasonField && (
          <TextField
            label="Reason for Return"
            value={reason}
            onChange={handleReasonChange}
            multiline
            rows={3}
            fullWidth
            placeholder="Please provide a reason for returning this form..."
            error={!!reasonError}
            helperText={reasonError}
            disabled={isLoading}
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                "&.Mui-error": {
                  "& fieldset": { borderColor: "#d32f2f" },
                },
              },
              "& .MuiFormHelperText-root.Mui-error": { color: "#d32f2f" },
            }}
          />
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", pb: 3, px: 3 }}>
        <Box display="flex" gap={2}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              borderRadius: 2,
              minWidth: 80,
              height: "40px",
              borderColor: "#d1d5db",
              color: "#4b5563",
              "&:hover": {
                borderColor: "#9ca3af",
                backgroundColor: "rgba(107, 114, 128, 0.04)",
              },
            }}
            disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            variant="contained"
            sx={{
              borderRadius: 2,
              minWidth: 80,
              height: "40px",
              backgroundColor: action === "receive" ? "#28a745" : "#dc3545",
              "&:hover": {
                backgroundColor: action === "receive" ? "#218838" : "#c82333",
              },
            }}
            disabled={isLoading || (action === "return" && !canConfirmReturn)}>
            {isLoading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              getConfirmButtonText()
            )}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

const ReceivingDialog = {
  SubmissionDialog,
  ConfirmationDialog,
};

export default ReceivingDialog;
