import { useEffect, useMemo, useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  Typography,
  IconButton,
  Box,
  TextField,
  Autocomplete,
} from "@mui/material";
import {
  Edit as EditIcon,
  Add as AddIcon,
  DragIndicator as DragIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import dayjs from "dayjs";
import { ReactSortable } from "react-sortablejs";
import { useGetFormUserOptionsQuery } from "../../../features/api/usermanagement/userApi";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DataTable,
  DetailHeader,
  Fact,
  FactGrid,
  FormFooter,
  NAVY,
  NavyOutlinedButton,
  SectionLabel,
} from "../../../reusable-components/detail/DetailParts";

// Create / edit inputs: full size, 8px corners on white (STYLE.md 3b).
const INPUT_SX = {
  "& .MuiOutlinedInput-root": { borderRadius: "8px", backgroundColor: "#fff" },
};

const APPROVER_COLUMNS = [
  { key: "order", label: "#", width: 48 },
  { key: "name", label: "Approver", isKey: true },
  { key: "position", label: "Position" },
  { key: "username", label: "Username" },
];

const getPositionDisplay = (position) => {
  if (!position) return "";
  if (typeof position === "string") return position;
  if (typeof position === "object") {
    return position.position_name || position.name || "";
  }
  return String(position);
};

const getDepartmentDisplay = (department) => {
  if (!department) return "";
  if (typeof department === "string") return department;
  if (typeof department === "object") {
    return department.department_name || department.name || "";
  }
  return String(department);
};

const getUserName = (user) =>
  user?.full_name || user?.name || user?.username || "Unknown User";

const getEntryValues = (entry) => ({
  id: entry?.id,
  name: entry?.name || "",
  code: entry?.code || "",
  description: entry?.description || "",
  requires_employee_signature: !!entry?.requires_employee_signature,
  receiver_user_id: entry?.receiver?.id ?? "",
});

const getEntrySequence = (entry) =>
  [...(entry?.standard_approvers || [])]
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map((approver, index) => ({
      id: approver.id,
      name: getUserName(approver),
      username: approver.username || "",
      position: getPositionDisplay(approver.position),
      department: getDepartmentDisplay(approver.department),
      order: index + 1,
    }));

// Handles: { result: [...] }, { result: { data: [...] } }, plain array
const extractOptions = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.result)) return data.result;
  if (Array.isArray(data.result?.data)) return data.result.data;
  if (Array.isArray(data.data)) return data.data;
  return [];
};

// Searchable user dropdown: GET forms/user-options?search=
// Used by both the Receiver and the Approver pickers.
const UserOptionAutocomplete = ({
  label,
  value,
  onChange,
  excludeIds = [],
  disabled = false,
  error = false,
  helperText,
  sx,
}) => {
  const [opened, setOpened] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isFetching } = useGetFormUserOptionsQuery(
    { search: debouncedSearch },
    { skip: !opened },
  );

  // Selected value is always part of the options so it stays visible
  // even when the search term changes.
  const options = useMemo(() => {
    const fromApi = extractOptions(data).filter(
      (option) => !excludeIds.includes(option.id) || option.id === value?.id,
    );
    if (value && !fromApi.some((option) => option.id === value.id)) {
      return [value, ...fromApi];
    }
    return fromApi;
  }, [data, excludeIds, value]);

  return (
    <Autocomplete
      options={options}
      value={value || null}
      onChange={(e, option) => onChange(option || null)}
      onOpen={() => setOpened(true)}
      onInputChange={(e, text, reason) => {
        if (reason === "input" || reason === "clear") {
          setSearch(text);
        }
      }}
      getOptionLabel={(option) => option?.full_name || getUserName(option)}
      filterOptions={(list) => list}
      getOptionDisabled={(option) => option?.has_user_account === false}
      isOptionEqualToValue={(option, selected) => option?.id === selected?.id}
      loading={isFetching}
      loadingText="Loading users..."
      noOptionsText={
        debouncedSearch ? `No users found for "${debouncedSearch}"` : "No users"
      }
      disabled={disabled}
      sx={sx}
      renderOption={(props, option) => (
        <li {...props} key={option.id}>
          <Box>
            <Typography
              sx={{
                fontSize: "0.8125rem",
                fontWeight: 700,
                textTransform: "uppercase",
              }}>
              {getUserName(option)}
            </Typography>
            <Typography sx={{ fontSize: "0.6875rem", color: "text.secondary" }}>
              {[
                option.employee_code || option.username,
                option.position_title || getPositionDisplay(option.position),
              ]
                .filter(Boolean)
                .join(" · ")}
              {option.has_user_account === false ? " · No user account" : ""}
            </Typography>
          </Box>
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={error}
          helperText={helperText}
          sx={INPUT_SX}
        />
      )}
    />
  );
};

const FieldGrid = ({ children }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
      columnGap: 2,
      rowGap: 2.5,
      width: "100%",
      pt: 1,
    }}>
    {children}
  </Box>
);

const Col = ({ span = 12, children }) => (
  <Box
    sx={{
      gridColumn: { xs: "span 12", sm: `span ${span}` },
      minWidth: 0,
    }}>
    {children}
  </Box>
);

const FormModal = ({
  open = false,
  onClose,
  onSave,
  selectedEntry = null,
  isLoading = false,
  mode = "create",
}) => {
  const {
    control,
    formState: { errors },
    reset,
    handleSubmit,
  } = useFormContext();

  const [currentMode, setCurrentMode] = useState(mode);
  const [originalMode, setOriginalMode] = useState(mode);
  const [approverSequence, setApproverSequence] = useState([]);
  // option object picked in the Approver dropdown (before pressing ADD)
  const [selectedApprover, setSelectedApprover] = useState(null);
  // option object picked in the Receiver dropdown
  const [receiverPicked, setReceiverPicked] = useState(null);

  const approverIds = useMemo(
    () => approverSequence.map((app) => app.id),
    [approverSequence],
  );

  // Resolve the Receiver form value (id) into an option object
  const resolveReceiver = (id) => {
    if (!id) return null;
    if (receiverPicked?.id === id) return receiverPicked;
    if (selectedEntry?.receiver?.id === id) return selectedEntry.receiver;
    return null;
  };

  useEffect(() => {
    if (open) {
      setCurrentMode(mode);
      setOriginalMode(mode);
      setReceiverPicked(null);

      if (mode === "create") {
        reset({
          name: "",
          code: "",
          description: "",
          requires_employee_signature: false,
          receiver_user_id: "",
        });
      } else if (selectedEntry && (mode === "view" || mode === "edit")) {
        reset(getEntryValues(selectedEntry));
      }
    }
  }, [open, mode, selectedEntry, reset]);

  useEffect(() => {
    if (open) {
      if (mode === "create") {
        setApproverSequence([]);
      } else if (selectedEntry && (mode === "view" || mode === "edit")) {
        setApproverSequence(getEntrySequence(selectedEntry));
      }
      setSelectedApprover(null);
    }
  }, [open, mode, selectedEntry]);

  const handleModeChange = (newMode) => {
    setCurrentMode(newMode);
  };

  const handleCancelEdit = () => {
    setCurrentMode(originalMode);
    if (selectedEntry) {
      reset(getEntryValues(selectedEntry));
      setReceiverPicked(null);
      setApproverSequence(getEntrySequence(selectedEntry));
      setSelectedApprover(null);
    }
  };

  const handleDragEnd = (newOrder) => {
    const updatedItems = newOrder.map((item, index) => ({
      ...item,
      order: index + 1,
    }));
    setApproverSequence([...updatedItems]);
  };

  const handleAddApprover = (option) => {
    if (!option) return;

    const newApprover = {
      id: option.id,
      name: getUserName(option),
      username: option.username || option.employee_code || "",
      position: option.position_title || getPositionDisplay(option.position),
      department: getDepartmentDisplay(option.department),
      order: approverSequence.length + 1,
    };
    setApproverSequence([...approverSequence, newApprover]);
    setSelectedApprover(null);
  };

  const handleRemoveApprover = (userId) => {
    const updatedSequence = approverSequence
      .filter((app) => app.id !== userId)
      .map((item, index) => ({
        ...item,
        order: index + 1,
      }));
    setApproverSequence([...updatedSequence]);
  };

  const onSubmit = (data) => {
    const payload = {
      ...data,
      receiver_user_id: data.receiver_user_id || null,
      standard_approver_ids: approverSequence.map((app) => app.id),
    };

    if (onSave) {
      onSave(payload, currentMode);
    }
  };

  const handleClose = () => {
    reset();
    setApproverSequence([]);
    setSelectedApprover(null);
    setReceiverPicked(null);
    setCurrentMode(mode);
    setOriginalMode(mode);
    onClose();
  };

  const getModalTitle = () => {
    if (currentMode === "create") return "New approval form";
    return [currentMode === "edit" && "Edit", selectedEntry?.name]
      .filter(Boolean)
      .join(" · ");
  };

  const isReadOnly = currentMode === "view";
  const isEditMode = currentMode === "edit";

  const receiver = selectedEntry?.receiver;

  const renderApproverRow = (approver) => (
    <Box
      key={approver.id}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 1,
        py: 1.25,
        borderBottom: "1px solid #eef0f3",
        backgroundColor: "#fff",
        cursor: "move",
        "&.sortable-chosen": { backgroundColor: "#eef2f9" },
        "&.sortable-ghost": { opacity: 0.4 },
      }}>
      <DragIcon sx={{ color: "#9ca3af", fontSize: 20 }} />
      <Box
        sx={{
          width: 24,
          height: 24,
          borderRadius: "50%",
          backgroundColor: NAVY,
          color: "#fff",
          fontSize: "12px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}>
        {approver.order}
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>
          {approver.name}
        </Typography>
        <Typography sx={{ fontSize: "13px", color: "#6b7280" }}>
          {[approver.position, approver.username].filter(Boolean).join(" · ")}
        </Typography>
      </Box>
      <IconButton
        onClick={() => handleRemoveApprover(approver.id)}
        size="small"
        className="no-drag"
        sx={{ color: "#dc3545" }}>
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Box>
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { ...DETAIL_PAPER_SX, maxWidth: "900px" } }}>
      <DetailHeader
        formType="Approval form"
        title={getModalTitle()}
        meta={
          currentMode !== "create" && selectedEntry?.updated_at
            ? [
                `Last updated ${dayjs(selectedEntry.updated_at).format("MMM D, YYYY")}`,
              ]
            : []
        }
        onClose={handleClose}
        closeDisabled={isLoading}
      />

      <DialogContent sx={DETAIL_BODY_SX}>
        {isReadOnly ? (
          <>
            <FactGrid
              facts={[
                { label: "Form code", value: selectedEntry?.code },
                {
                  label: "Receiver",
                  value: receiver?.full_name,
                  caption: receiver?.username,
                },
              ]}>
              <Fact
                label="Description"
                value={selectedEntry?.description}
                sx={{ gridColumn: "1 / -1" }}
              />
            </FactGrid>

            <Box sx={{ mt: 3 }}>
              <SectionLabel>Approver sequence</SectionLabel>
              {approverSequence.length === 0 ? (
                <Typography sx={{ fontSize: "14px", color: "#9ca3af" }}>
                  —
                </Typography>
              ) : (
                <DataTable columns={APPROVER_COLUMNS} rows={approverSequence} />
              )}
            </Box>
          </>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGrid>
              <Col span={6}>
                <Controller
                  name="name"
                  control={control}
                  rules={{ required: "Form name is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={
                        <span>
                          Form name <span style={{ color: "red" }}>*</span>
                        </span>
                      }
                      fullWidth
                      error={!!errors.name}
                      helperText={errors.name?.message}
                      sx={INPUT_SX}
                    />
                  )}
                />
              </Col>

              <Col span={6}>
                <Controller
                  name="code"
                  control={control}
                  rules={{ required: "Form code is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={
                        <span>
                          Form code <span style={{ color: "red" }}>*</span>
                        </span>
                      }
                      fullWidth
                      error={!!errors.code}
                      helperText={errors.code?.message}
                      sx={INPUT_SX}
                    />
                  )}
                />
              </Col>

              <Col span={12}>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Description"
                      fullWidth
                      multiline
                      rows={3}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                      sx={INPUT_SX}
                    />
                  )}
                />
              </Col>

              <Col span={12}>
                <Controller
                  name="receiver_user_id"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <UserOptionAutocomplete
                      label="Receiver"
                      value={resolveReceiver(field.value)}
                      onChange={(option) => {
                        setReceiverPicked(option);
                        field.onChange(option?.id ?? "");
                      }}
                      error={!!errors.receiver_user_id}
                      helperText={errors.receiver_user_id?.message}
                    />
                  )}
                />
              </Col>

              {/* Employee signature switch hidden (concern 24, B54): employees
                  have no logins. The saved value is still sent back unchanged. */}

              <Col span={12}>
                <SectionLabel>Approver sequence</SectionLabel>
                <Box
                  sx={{
                    mb: 1.5,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1,
                  }}>
                  <UserOptionAutocomplete
                    label="Add approver"
                    value={selectedApprover}
                    onChange={setSelectedApprover}
                    excludeIds={approverIds}
                    sx={{ flex: 1, minWidth: 0 }}
                  />
                  <NavyOutlinedButton
                    startIcon={<AddIcon />}
                    onClick={() => handleAddApprover(selectedApprover)}
                    disabled={!selectedApprover}
                    sx={{ height: "56px", minWidth: "100px" }}>
                    Add
                  </NavyOutlinedButton>
                </Box>

                {approverSequence.length === 0 ? (
                  <Typography sx={{ fontSize: "14px", color: "#9ca3af" }}>
                    No approvers yet
                  </Typography>
                ) : (
                  <Box sx={{ borderTop: "1px solid #eef0f3" }}>
                    <ReactSortable
                      list={[...approverSequence]}
                      setList={handleDragEnd}
                      animation={200}
                      delayOnTouchStart={true}
                      delay={2}
                      ghostClass="sortable-ghost"
                      chosenClass="sortable-chosen"
                      filter=".no-drag">
                      {approverSequence.map(renderApproverRow)}
                    </ReactSortable>
                  </Box>
                )}
              </Col>
            </FieldGrid>
          </form>
        )}
      </DialogContent>

      {isReadOnly ? (
        <Box sx={DETAIL_FOOTER_SX}>
          <NavyOutlinedButton
            onClick={() => handleModeChange("edit")}
            disabled={isLoading}
            startIcon={<EditIcon />}>
            Edit
          </NavyOutlinedButton>
        </Box>
      ) : (
        <FormFooter
          onCancel={
            isEditMode && originalMode === "view" ? handleCancelEdit : handleClose
          }
          onSubmit={handleSubmit(onSubmit)}
          submitLabel={isEditMode ? "Save" : "Submit"}
          submitIcon={isEditMode ? <EditIcon /> : <AddIcon />}
          isSubmitting={isLoading}
        />
      )}
    </Dialog>
  );
};

FormModal.displayName = "FormModal";

export default FormModal;
