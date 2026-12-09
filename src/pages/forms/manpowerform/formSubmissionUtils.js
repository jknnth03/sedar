export const shouldEnableEditButton = (selectedEntry) => {
  if (!selectedEntry) return false;

  const entry = selectedEntry?.result || selectedEntry;
  const status = entry?.status?.toUpperCase() || "";

  if (
    status === "RECEIVED" ||
    status === "CANCELLED" ||
    status === "FOR RECEIVING"
  ) {
    return false;
  }

  return entry?.actions?.can_update !== false;
};

export const shouldEnableResubmitButton = (selectedEntry) => {
  if (!selectedEntry || !selectedEntry.actions) return false;
  const status = selectedEntry.status?.toUpperCase() || "";
  if (status === "APPROVED" || status === "CANCELLED" || status === "RECEIVED")
    return false;
  return selectedEntry.actions.can_resubmit === true;
};

export const shouldShowResubmitButton = (selectedEntry) => {
  if (!selectedEntry) return false;
  const status = selectedEntry.status?.toUpperCase() || "";
  return status === "AWAITING RESUBMISSION";
};

export const isAdditionalManpower = (requisitionType) => {
  if (!requisitionType) return false;
  return requisitionType.name === "ADDITIONAL MANPOWER";
};

export const isReplacementDueToEmployeeMovement = (requisitionType) => {
  if (!requisitionType) return false;
  return requisitionType.name === "REPLACEMENT DUE TO EMPLOYEE MOVEMENT";
};

const KPI_AND_PROFILE = [
  "KPI for the position",
  "Job Profile for the position",
];
const INCIDENT_REPORT = ["Incident Report"];
const INCIDENT_REPORT_AND_NOD = ["Incident Report", "NOD if available"];

// Types listed here need at least one file. Deceased and Employee Movement need none.
// The backend has the same rule (SedarRequisitionType::requiresAttachment).
const REQUIRED_DOCUMENTS = [
  ["ADDITIONAL MANPOWER", ["Organizational Structure", ...KPI_AND_PROFILE]],
  ["RESIGNATION", ["Resignation Letter", ...KPI_AND_PROFILE]],
  ["END OF CONTRACT", ["Performance Evaluation", ...KPI_AND_PROFILE]],
  ["RETIREMENT", KPI_AND_PROFILE],
  ["TERMINATION", INCIDENT_REPORT_AND_NOD],
  ["BACK OUT", INCIDENT_REPORT_AND_NOD],
  ["DISMISSED", INCIDENT_REPORT_AND_NOD],
  ["BLACKLISTED", INCIDENT_REPORT_AND_NOD],
  ["AWOL", INCIDENT_REPORT],
  ["RETURNED TO AGENCY", INCIDENT_REPORT],
];

export const getRequiredDocuments = (requisitionName = "") =>
  REQUIRED_DOCUMENTS.find(([name]) => requisitionName.includes(name))?.[1] ??
  [];

// The backend lists every reason a position isn't ready under position_id.
export const getMrfErrorMessage = (error, fallback) => {
  const issues = error?.data?.errors?.position_id;
  const message = error?.data?.message || fallback;
  if (!Array.isArray(issues) || issues.includes(message)) return message;
  return `${message} ${issues.join(" ")}`;
};

// Additional Manpower only: the position has no headcount left (FULL or OVER).
export const getHeadcountIssue = (row) => {
  const headcount = row?.headcount_summary;
  if (!["FULL", "OVER"].includes(headcount?.status)) return null;
  return {
    code: "HEADCOUNT_REACHED",
    // Incoming MRFs / moves count as taken, so 7 filled + 1 incoming reads 8/8.
    message: `Headcount reached (${headcount.filled + headcount.incoming}/${headcount.budget})`,
  };
};

// Blocking issues for the picked row. mrf_issues comes from the API (incl. NO_KPIS
// and NO_JOB_DESCRIPTION for every type, B65); headcount is Additional Manpower only.
export const getMrfIssues = (row, isAdditional) => {
  const extra = isAdditional ? [getHeadcountIssue(row)] : [];
  return [...(row?.mrf_issues ?? []), ...extra.filter(Boolean)];
};

// The row picked on create: it carries mrf_ready, mrf_issues and mrf_warnings.
export const getPickedRow = (form) =>
  isAdditionalManpower(form.requisition_type_id)
    ? form.position_id
    : form.employee_to_be_replaced_id;

const appendEditableFields = (formData, data) => {
  const type = data.requisition_type_id;

  formData.append("employment_type", data.employment_type);
  formData.append("remarks", data.remarks?.trim() ?? "");
  if (isAdditionalManpower(type))
    formData.append("justification", data.justification.trim());
  if (isReplacementDueToEmployeeMovement(type) && data.movement_type_id)
    formData.append("movement_type_id", data.movement_type_id);

  data.attachments.forEach((attachment) => {
    if (attachment.file_attachment instanceof File)
      formData.append(
        "manpower_form_attachments[]",
        attachment.file_attachment,
      );
    else if (attachment.existing_file_id)
      formData.append("existing_attachments[]", attachment.existing_file_id);
  });
};

// The backend fills in the position (from the employee or the move), the job level and the expected salary.
export const buildCreatePayload = (data) => {
  const type = data.requisition_type_id;
  const formData = new FormData();

  formData.append("form_id", "1");
  formData.append("requisition_type_id", type.id);
  if (isAdditionalManpower(type))
    formData.append("position_id", data.position_id.id);
  else if (isReplacementDueToEmployeeMovement(type))
    formData.append(
      "source_mrf_submission_id",
      data.movement_source.source_mrf_submission_id,
    );
  else
    formData.append(
      "employee_to_be_replaced_id",
      data.employee_to_be_replaced_id.id,
    );
  appendEditableFields(formData, data);
  return formData;
};

// The requisition type, employee, position, job level and expected salary can't change on edit.
export const buildEditPayload = (data) => {
  const formData = new FormData();

  formData.append("_method", "PATCH");
  appendEditableFields(formData, data);
  return formData;
};

export const safeRenderText = (text) => {
  if (typeof text === "string") return text;
  if (typeof text === "number") return text.toString();
  if (text && typeof text === "object") return "";
  return text || "";
};
