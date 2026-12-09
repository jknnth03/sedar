import { Box, CircularProgress, Dialog, Typography } from "@mui/material";
import { useGetMRFSubmissionByIdQuery } from "../../../features/api/monitoring/mrfMonitoringApi";
import {
  DETAIL_BODY_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
} from "../../../reusable-components/detail/DetailParts";
import MrfReadView, { toMrfView } from "../../../reusable-components/detail/MrfReadView";

// Read-only, so no footer (STYLE.md, read-only dialogs).
const MrfMonitoringModal = ({
  open,
  onClose,
  submissionId,
  submissionData,
  isLoading: externalLoading,
}) => {
  const {
    data: fetchedData,
    isLoading: isFetchingData,
    isFetching,
  } = useGetMRFSubmissionByIdQuery(submissionId, {
    skip: !open || !submissionId,
  });

  const isLoading = externalLoading || isFetchingData || isFetching;
  const mrf = toMrfView(fetchedData || submissionData);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{ sx: DETAIL_PAPER_SX }}>
      <DetailHeader
        formType="Manpower Requisition Form"
        title={
          [mrf?.referenceNumber, mrf?.positionTitle]
            .filter(Boolean)
            .join(" · ") || "Manpower Requisition"
        }
        status={isLoading ? "" : mrf?.status}
        extraStatus={!isLoading && mrf?.isCancelled ? "CANCELLED" : ""}
        requestedBy={isLoading ? "" : mrf?.requestedBy}
        meta={
          isLoading ? [] : [mrf?.department, mrf?.submittedOn, mrf?.updatedOn]
        }
        onClose={onClose}
      />

      <Box sx={DETAIL_BODY_SX}>
        {isLoading || !mrf ? (
          <Box
            sx={{
              minHeight: 300,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 2,
            }}>
            {isLoading ? (
              <CircularProgress size={40} />
            ) : (
              <Typography variant="body2" color="text.secondary">
                No data available.
              </Typography>
            )}
          </Box>
        ) : (
          <MrfReadView mrf={mrf} />
        )}
      </Box>
    </Dialog>
  );
};

export default MrfMonitoringModal;
