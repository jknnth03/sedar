import React, { useState } from "react";
import { Box, Button, Dialog, Typography } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { useGetSingleDaSubmissionQuery } from "../../../../features/api/forms/mdaDaApi";
import { useGetKpiAttachmentQuery } from "../../../../features/api/evaluation/kpiApi";
import { CompactFileRow } from "../../../../reusable-components/detail/MrfJobProfile";
import {
  BlobViewerDialog,
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DataTable,
  DetailHeader,
  DetailLoading,
  FactGrid,
  FileGrid,
  NAVY,
  Section,
  formatDateRange,
} from "../../../../reusable-components/detail/DetailParts";
import MDADAModal from "./MDADAModal";

const KPI_COLUMNS = [
  { key: "objective_name", label: "Objective", isKey: true },
  { key: "deliverable", label: "Deliverable" },
  ...[1, 2, 3].map((column) => ({
    key: `column_${column}`,
    label: String(column),
  })),
  { key: "distribution_percentage", label: "Distribution %", align: "right" },
  { key: "target_percentage", label: "Target %", align: "right" },
  { key: "actual_performance", label: "Actual", align: "right" },
  { key: "remarks", label: "Remarks" },
];

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

// View DA Form (MDA (DA) > For MDA processing): the DA's read layout, same as
// the requester's DA window and the DA approval window, with Create MDA.
const DAChangeModal = ({ open = false, onClose, submissionId = null }) => {
  const [isMDAModalOpen, setIsMDAModalOpen] = useState(false);
  const [fileViewerOpen, setFileViewerOpen] = useState(false);

  const { data, isFetching } = useGetSingleDaSubmissionQuery(submissionId, {
    skip: !open || !submissionId,
    refetchOnMountOrArgChange: true,
  });

  const submission = data?.result || {};
  const da = submission.submittable || {};
  const fromPosition = da.from_position || {};
  const toPosition = da.to_position || {};
  const objectives = da.objectives || [];
  const toPositionId = da.to_position_id || toPosition.id || null;
  const attachmentFilename =
    da.kpis_attachment?.filename ||
    toPosition.kpi_attachment_file_name ||
    "KPI attachment";

  const {
    data: attachmentBlob,
    isFetching: attachmentFetching,
    error: attachmentError,
  } = useGetKpiAttachmentQuery(toPositionId, {
    skip: !fileViewerOpen || !toPositionId,
  });

  const isLoading = isFetching || !data;
  const totalDistribution = objectives.reduce(
    (sum, kpi) => sum + (Number(kpi.distribution_percentage) || 0),
    0,
  );

  const handleClose = () => {
    setFileViewerOpen(false);
    onClose();
  };

  const handleMDAModalClose = () => {
    setIsMDAModalOpen(false);
    handleClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="DA Form"
          title={
            isLoading
              ? "DA Form"
              : [da.reference_number, da.employee?.full_name]
                  .filter(Boolean)
                  .join(" · ")
          }
          status={isLoading ? "" : submission.status}
          requestedBy={isLoading ? "" : submission.submitted_by?.full_name}
          meta={
            isLoading
              ? []
              : [
                  fromPosition.charging?.department_name,
                  formatDate(submission.created_at),
                ]
          }
          onClose={handleClose}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoading ? (
            <DetailLoading />
          ) : (
            <>
              <FactGrid
                facts={[
                  {
                    label: "MRF",
                    value: submission.mrf_details?.reference_number,
                  },
                  { label: "EMPLOYEE", value: da.employee?.full_name },
                  {
                    label: "DA PERIOD",
                    value: formatDateRange(da.start_date, da.end_date),
                  },
                ]}
              />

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
                      from: fromPosition.charging?.department_name,
                      to: toPosition.charging?.department_name,
                    },
                  ]}
                />
              </Section>

              <Section title="Files">
                <FileGrid>
                  <CompactFileRow
                    plain
                    caption="KPI attachment"
                    fileName={toPositionId ? attachmentFilename : ""}
                    emptyText="No KPI attachment"
                    onView={() => setFileViewerOpen(true)}
                  />
                </FileGrid>
              </Section>

              {objectives.length > 0 && (
                <Section title={`KPIs (${objectives.length})`}>
                  <DataTable rows={objectives} columns={KPI_COLUMNS} />
                  <Typography
                    sx={{
                      mt: 1,
                      fontSize: "13px",
                      textAlign: "right",
                      color: "#6b7280",
                    }}>
                    Total distribution: {totalDistribution}%
                  </Typography>
                </Section>
              )}
            </>
          )}
        </Box>

        {!isLoading && (
          <Box sx={DETAIL_FOOTER_SX}>
            <Button
              onClick={() => setIsMDAModalOpen(true)}
              variant="contained"
              startIcon={<AddIcon />}
              sx={{
                height: "40px",
                px: 2.5,
                fontSize: "14px",
                fontWeight: 600,
                borderRadius: 1,
                boxShadow: "none",
                backgroundColor: NAVY,
                "&:hover": { backgroundColor: "rgb(25, 45, 84)" },
              }}>
              Create MDA
            </Button>
          </Box>
        )}
      </Dialog>

      <BlobViewerDialog
        open={fileViewerOpen}
        title={attachmentFilename}
        blob={attachmentBlob}
        isFetching={attachmentFetching}
        error={attachmentError}
        onClose={() => setFileViewerOpen(false)}
      />

      <MDADAModal
        open={isMDAModalOpen}
        onClose={handleMDAModalClose}
        daSubmissionId={da.id || null}
        onSave={handleMDAModalClose}
      />
    </>
  );
};

export default DAChangeModal;
