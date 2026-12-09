import { useState } from "react";
import { Box, Dialog } from "@mui/material";
import dayjs from "dayjs";
import { useGetDataChangeMonitoringByIdQuery } from "../../../features/api/monitoring/dataChangeMonitoringApi";
import { useGetDataChangeAttachmentQuery } from "../../../features/api/forms/datachangeApi";
import { CompactFileRow } from "../../../reusable-components/detail/MrfJobProfile";
import {
  BlobViewerDialog,
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  DetailLoading,
  Fact,
  FactGrid,
  FileGrid,
  Section,
} from "../../../reusable-components/detail/DetailParts";

const formatDate = (date) => (date ? dayjs(date).format("MMM D, YYYY") : "");

// Read-only, so no footer (STYLE.md, read-only dialogs).
const DataChangeMonitoringModal = ({
  open,
  onClose,
  submissionId,
  submissionData,
  isLoading: externalLoading,
}) => {
  const [viewing, setViewing] = useState(null);

  const {
    data: fetchedData,
    isLoading: isFetchingData,
    isFetching,
  } = useGetDataChangeMonitoringByIdQuery(submissionId, {
    skip: !open || !submissionId,
  });

  const result =
    (fetchedData || submissionData)?.result || fetchedData || submissionData;
  const submittable = result?.submittable || {};
  const fromPosition = submittable.from_position || {};
  const toPosition = submittable.to_position || {};
  const fromSchedule =
    submittable.from_schedule?.name || fromPosition.schedule?.name;
  const toSchedule = submittable.to_schedule?.name;
  const attachments = submittable.attachments || [];
  const isLoading = externalLoading || isFetchingData || isFetching;

  const attachment = useGetDataChangeAttachmentQuery(
    { submissionId: result?.id, attachmentId: viewing?.id },
    { skip: !viewing || !result?.id },
  );

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Data change request"
          title={
            [submittable.reference_number, submittable.employee?.full_name]
              .filter(Boolean)
              .join(" · ") || "Data change request"
          }
          status={isLoading ? "" : result?.status}
          requestedBy={isLoading ? "" : result?.submitted_by?.full_name}
          meta={
            isLoading
              ? []
              : [
                  submittable.batch_reference &&
                    `Batch ${submittable.batch_reference}`,
                  fromPosition.charging?.department_name,
                  formatDate(result?.created_at),
                ]
          }
          onClose={onClose}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoading || !result ? (
            <DetailLoading text={isLoading ? "" : "No data available."} />
          ) : (
            <>
              <FactGrid
                facts={[
                  {
                    label: "MOVEMENT TYPE",
                    value: submittable.movement_type?.name,
                  },
                  {
                    label: "EMPLOYEE CODE",
                    value: submittable.employee?.employee_code,
                  },
                  {
                    label: "EFFECTIVE DATE",
                    value: formatDate(submittable.effective_date),
                  },
                  {
                    label: "SUB UNIT",
                    value: fromPosition.charging?.sub_unit_name,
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
                    (fromSchedule || toSchedule) && {
                      label: "Schedule",
                      from: fromSchedule,
                      to: toSchedule || fromSchedule,
                    },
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
            </>
          )}
        </Box>
      </Dialog>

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

export default DataChangeMonitoringModal;
