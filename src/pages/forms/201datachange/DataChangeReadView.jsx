import { useState } from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { useGetDataChangeAttachmentQuery } from "../../../features/api/forms/datachangeApi";
import { CompactFileRow } from "../../../reusable-components/detail/MrfJobProfile";
import {
  BlobViewerDialog,
  ChangesTable,
  Fact,
  FactGrid,
  FileGrid,
  Section,
} from "../../../reusable-components/detail/DetailParts";

const formatDate = (date) => (date ? dayjs(date).format("MMM D, YYYY") : "");

const scheduleLabel = (schedule) =>
  schedule?.label || schedule?.name || (typeof schedule === "string" ? schedule : "");

// Data change in view mode: read facts, the move as a From -> To table, and
// the files (STYLE.md 3; same parts as DataChangeMonitoringModal), instead of
// the form's greyed-out inputs.
const DataChangeReadView = ({ selectedEntry, mrfTitle }) => {
  const [viewing, setViewing] = useState(null);

  const result = selectedEntry?.result || {};
  const submittable = result.submittable || {};
  const fromPosition = submittable.from_position || {};
  const toPosition = submittable.to_position || {};
  const attachments = submittable.attachments || [];
  // "MRF-0008 | SENIOR DEVELOPER | ..." -> the reference only.
  const mrfReference = String(mrfTitle || "").split(" | ")[0];

  const attachment = useGetDataChangeAttachmentQuery(
    { submissionId: result.id, attachmentId: viewing?.id },
    { skip: !viewing || !result.id },
  );

  return (
    <>
      <FactGrid
        facts={[
          mrfReference && { label: "MRF", value: mrfReference },
          { label: "MOVEMENT TYPE", value: submittable.movement_type?.name },
          // Like the MRF window: the name, then "code · status" in grey.
          {
            label: "EMPLOYEE",
            value: submittable.employee?.full_name,
            caption: [
              submittable.employee?.employee_code ||
                submittable.employee?.code,
              submittable.employee?.employment_status_label,
            ]
              .filter(Boolean)
              .join(" · "),
          },
          {
            label: "EFFECTIVE DATE",
            value: formatDate(submittable.effective_date),
          },
        ]}>
        {submittable.justification && (
          <Fact
            label="JUSTIFICATION"
            value={submittable.justification}
            sx={{ gridColumn: "1 / -1" }}
          />
        )}
      </FactGrid>

      <Section title="Changes">
        <ChangesTable
          rows={[
            {
              label: "Position",
              from: fromPosition.title?.name,
              to: toPosition.title?.name,
            },
            {
              label: "Department",
              from: fromPosition.charging?.name,
              to: toPosition.charging?.name,
            },
            {
              label: "Schedule",
              from: scheduleLabel(submittable.from_schedule),
              to: scheduleLabel(submittable.to_schedule),
            },
            // Re-evaluation of existing job: the new job level.
            submittable.to_job_level && {
              label: "Job level",
              from: "",
              to: submittable.to_job_level.name,
            },
          ]}
        />
      </Section>

      <Section title="Files">
        <FileGrid>
          {attachments.length > 0 ? (
            attachments.map((file) => (
              <CompactFileRow
                key={file.id}
                plain
                caption="Supporting document"
                fileName={file.original_filename}
                onView={() => setViewing(file)}
              />
            ))
          ) : (
            <CompactFileRow
              plain
              caption="Supporting document"
              emptyText="No supporting documents attached"
            />
          )}
        </FileGrid>
      </Section>

      <BlobViewerDialog
        open={Boolean(viewing)}
        title={viewing?.original_filename}
        blob={attachment.data}
        isFetching={attachment.isFetching}
        error={attachment.error}
        onClose={() => setViewing(null)}
      />
    </>
  );
};

DataChangeReadView.propTypes = {
  selectedEntry: PropTypes.object,
  mrfTitle: PropTypes.string,
};

export default DataChangeReadView;
