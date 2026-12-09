import { useState } from "react";
import PropTypes from "prop-types";
import { Box, Divider } from "@mui/material";
import dayjs from "dayjs";
import { useGetMrfAttachmentByIdQuery } from "../../features/api/forms/mrfApi";
import MrfJobProfile, { CompactFileRow } from "./MrfJobProfile";
import {
  BlobViewerDialog,
  Fact,
  SectionLabel,
  formatDateRange,
  getFactColumns,
  getMrfStatusLabel,
} from "./DetailParts";

const ADDITIONAL = "ADDITIONAL MANPOWER";
const MOVEMENT = "REPLACEMENT DUE TO EMPLOYEE MOVEMENT";

const formatPeso = (value) =>
  value === null || value === undefined || value === ""
    ? ""
    : `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (value) => (value ? dayjs(value).format("MMM D, YYYY") : "");

// One MRF from any response: the requester's (`me/mrf-submissions/{id}`,
// with `request`), monitoring's (`monitoring/mrf-submissions/{id}`, with
// `submittable`) or the approver's (`me/mrf-approvals/{id}`, its `submission`
// with `form_details`).
export const toMrfView = (data) => {
  const root = data?.result || data;
  if (!root) return null;
  if (root.form_details) {
    const details = root.form_details;
    return toMrfView({
      ...root,
      request: details,
      replacement: details.replacement,
      reference_number: details.reference_number,
      requested_by:
        typeof root.requested_by === "string"
          ? { full_name: root.requested_by }
          : root.requested_by,
      form_details: undefined,
    });
  }
  const request = root.request;
  const submittable = root.submittable;
  const replacement = request ? root.replacement : submittable?.replacement;
  const position = request?.position || submittable?.position || {};
  const requisitionType =
    (request || submittable)?.requisition_type?.name || "";
  const created = root.requested_at || root.created_at;
  const updated = root.updated_at;

  return {
    id: root.id,
    status: getMrfStatusLabel(root.status),
    // Concern 12: HR can cancel a received MRF; the status stays RECEIVED.
    isCancelled: root.lifecycle_status === "CANCELLED",
    referenceNumber:
      root.reference_number || submittable?.reference_number || "",
    positionTitle: position.title?.name || position.title || "",
    positionLabel: position.title_with_unit || position.title?.name || "",
    department:
      position.department ||
      position.charging?.department_name ||
      position.department_name ||
      root.charging?.department_name ||
      "",
    requestedBy:
      root.requested_by?.full_name || root.submitted_by?.full_name || "",
    submittedOn: formatDate(created),
    updatedOn:
      updated && formatDate(updated) !== formatDate(created)
        ? `Updated ${formatDate(updated)}`
        : "",
    requisitionType,
    isAdditional: requisitionType.toUpperCase() === ADDITIONAL,
    isMovement: requisitionType.toUpperCase() === MOVEMENT,
    employee: replacement?.employee?.full_name || "",
    employeeCaption: [
      replacement?.employee?.employee_code,
      replacement?.employee?.employment_status,
    ]
      .filter(Boolean)
      .join(" · "),
    newPosition: replacement?.to_position?.title_with_unit || "",
    // Old MRFs have a typed reason instead of a movement type.
    reasonForChange:
      replacement?.movement_type?.name || replacement?.reason_for_change || "",
    daPeriod: formatDateRange(
      replacement?.da_start_date,
      replacement?.da_end_date,
    ),
    jobLevel:
      (request || submittable)?.job_level?.label ||
      (request || submittable)?.job_level?.name ||
      "",
    expectedSalary: formatPeso((request || submittable)?.expected_salary),
    employmentType: (request || submittable)?.employment_type || "",
    justification: (request || submittable)?.justification || "",
    remarks: (request || submittable)?.remarks || "",
    attachments: (request || submittable)?.attachments || [],
    jobProfile: root.job_profile || null,
  };
};

// The MRF's supporting document in a window of its own.
export const MrfAttachmentViewer = ({ submissionId, attachment, onClose }) => {
  const { data, isFetching, error } = useGetMrfAttachmentByIdQuery(
    { submissionId, attachmentId: attachment?.id },
    { skip: !submissionId || !attachment?.id },
  );
  return (
    <BlobViewerDialog
      open={Boolean(attachment)}
      title={attachment?.filename}
      blob={data}
      isFetching={isFetching}
      error={error}
      onClose={onClose}
    />
  );
};

// Facts, files and KPIs of one MRF, top to bottom (style B).
const MrfReadView = ({ mrf }) => {
  const [viewing, setViewing] = useState(null);
  if (!mrf) return null;

  const facts = [
    { label: "REQUISITION TYPE", value: mrf.requisitionType },
    mrf.isAdditional && { label: "POSITION", value: mrf.positionLabel },
    !mrf.isAdditional && {
      label: mrf.isMovement ? "EMPLOYEE" : "EMPLOYEE TO BE REPLACED",
      value: mrf.employee,
      caption: mrf.employeeCaption,
    },
    mrf.isMovement && { label: "NEW POSITION", value: mrf.newPosition },
    mrf.isMovement && {
      label: "REASON FOR CHANGE",
      value: mrf.reasonForChange,
    },
    mrf.isMovement &&
      mrf.daPeriod && { label: "DA PERIOD", value: mrf.daPeriod },
    { label: "JOB LEVEL", value: mrf.jobLevel },
    { label: "EXPECTED SALARY", value: mrf.expectedSalary },
    { label: "EMPLOYMENT TYPE", value: mrf.employmentType },
  ].filter(Boolean);
  const columns = getFactColumns(facts.length);
  const kpiCount = mrf.jobProfile?.kpis?.length || 0;

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: columns },
          columnGap: 3,
          rowGap: 2.5,
        }}>
        {facts.map((fact) => (
          <Fact key={fact.label} {...fact} />
        ))}
        {/* Replacement MRFs no longer ask for one, but old ones keep theirs. */}
        {(mrf.isAdditional || mrf.justification) && (
          <Fact
            label="JUSTIFICATION"
            value={mrf.justification}
            sx={{ gridColumn: { xs: "1 / -1", md: "1 / 2" } }}
          />
        )}
        <Fact
          label="REMARKS"
          value={mrf.remarks}
          sx={{
            gridColumn: {
              xs: "1 / -1",
              md: mrf.isAdditional || mrf.justification ? "2 / -1" : "1 / -1",
            },
          }}
        />
      </Box>

      <Divider sx={{ my: 2.5 }} />
      <SectionLabel>Files</SectionLabel>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
          columnGap: 2,
          rowGap: 0.25,
        }}>
        {mrf.attachments.length > 0 ? (
          mrf.attachments.map((attachment) => (
            <CompactFileRow
              key={attachment.id}
              plain
              caption="Supporting document"
              fileName={attachment.filename}
              onView={() => setViewing(attachment)}
            />
          ))
        ) : (
          <CompactFileRow
            plain
            caption="Supporting document"
            emptyText="No supporting documents attached"
          />
        )}
        <MrfJobProfile
          jobProfile={mrf.jobProfile}
          show="files"
          bare
          plainFiles
          inlineFiles
        />
      </Box>

      {mrf.jobProfile && (
        <>
          <Divider sx={{ my: 2.5 }} />
          <SectionLabel>{`KPIs${kpiCount ? ` (${kpiCount})` : ""}`}</SectionLabel>
          <MrfJobProfile jobProfile={mrf.jobProfile} show="kpis" bare />
        </>
      )}

      <MrfAttachmentViewer
        submissionId={mrf.id}
        attachment={viewing}
        onClose={() => setViewing(null)}
      />
    </>
  );
};

MrfAttachmentViewer.propTypes = {
  submissionId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  attachment: PropTypes.object,
  onClose: PropTypes.func,
};
MrfReadView.propTypes = { mrf: PropTypes.object };

export default MrfReadView;
