import { FormSkeleton } from "../../../reusable-components/skeletons/LoadingSkeletons";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  CircularProgress,
} from "@mui/material";
import { Close as CloseIcon, Print as PrintIcon } from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useLazyGetMDAMonitoringByIdQuery } from "../../../features/api/monitoring/mdaMonitoringApi";
import MDAFormPrinting from "../../forms/mda/mdaform/MDAFormPrinting";
import {
  ChangesTable,
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  DetailLoading,
  Fact,
  FactGrid,
  GroupLabel,
  NavyOutlinedButton,
  Section,
  getFactColumns,
} from "../../../reusable-components/detail/DetailParts";
import { getApiErrorMessage } from "../../../utils/apiError";

const MDAMonitoringModal = ({
  open = false,
  onClose,
  selectedEntry = null,
  isLoading = false,
  submissionId = null,
}) => {
  const { reset } = useFormContext();

  const [movementType, setMovementType] = useState("");
  const [formValues, setFormValues] = useState({});
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [printData, setPrintData] = useState(null);
  const [isPrintLoading, setIsPrintLoading] = useState(false);

  const [triggerGetSubmission] = useLazyGetMDAMonitoringByIdQuery();

  const shouldShowPrintButton = () => {
    const status = selectedEntry?.result?.status || selectedEntry?.status;
    return status === "APPROVED";
  };

  useEffect(() => {
    if (open && selectedEntry) {
      const dataSource = selectedEntry.submittable || selectedEntry;
      const fromDetails = dataSource.from_details || {};
      const toDetails = dataSource.to_details || {};

      setMovementType(dataSource.movement_type || "");

      const data = {
        form_id: selectedEntry.form?.id || 5,
        employee_movement_id: dataSource.id || null,
        employee_id: dataSource.employee_id || "",
        employee_name: dataSource.employee_name || "",
        employee_number: dataSource.employee_number || "",
        effective_date: dataSource.effective_date
          ? dayjs(dataSource.effective_date)
          : null,
        action_type: dataSource.movement_type || "",
        birth_date: dataSource.birth_date ? dayjs(dataSource.birth_date) : null,
        birth_place: dataSource.birth_place || "",
        gender: dataSource.gender || "",
        civil_status: dataSource.civil_status || "",
        nationality: dataSource.nationality || "",
        address: dataSource.address || "",
        tin_number: dataSource.tin_number || "",
        sss_number: dataSource.sss_number || "",
        pag_ibig_number: dataSource.pag_ibig_number || "",
        philhealth_number: dataSource.philhealth_number || "",
        from_position_id: fromDetails.position_id || null,
        from_position_title: fromDetails.position_title || "",
        from_department: fromDetails.department || "",
        from_sub_unit: fromDetails.sub_unit || "",
        from_job_level: fromDetails.job_level || "",
        from_schedule: fromDetails.schedule || "",
        from_job_rate: fromDetails.job_rate || "",
        from_allowance: fromDetails.allowance || "",
        to_position_id: toDetails.position_id || null,
        to_position_title: toDetails.position_title || "",
        to_department: toDetails.department || "",
        to_sub_unit: toDetails.sub_unit || "",
        to_job_level: toDetails.job_level || "",
        to_schedule: toDetails.schedule || "",
        to_job_rate: toDetails.job_rate || "",
        to_allowance: toDetails.allowance || "",
      };

      setFormValues(data);
      reset(data);
    }
  }, [open, selectedEntry, reset]);

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "";
    return `₱${parseFloat(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handlePrintClick = async () => {
    try {
      setIsPrintLoading(true);
      const submissionId = selectedEntry?.result?.id || selectedEntry?.id;

      if (!submissionId) {
        alert("Submission ID not found");
        setIsPrintLoading(false);
        return;
      }

      const response = await triggerGetSubmission(submissionId).unwrap();

      if (response) {
        setPrintData(response);
        setShowPrintDialog(true);
      }
    } catch (error) {
      alert(getApiErrorMessage(error, "Failed to fetch submission data. Please try again."));
    } finally {
      setIsPrintLoading(false);
    }
  };

  const handleClosePrintDialog = () => {
    setShowPrintDialog(false);
    setPrintData(null);
  };

  const handleClose = () => {
    reset();
    setMovementType("");
    setFormValues({});
    setShowPrintDialog(false);
    setPrintData(null);
    setIsPrintLoading(false);
    onClose();
  };

  const isProcessing = isLoading || isPrintLoading;

  const root = selectedEntry?.result || selectedEntry || {};
  const dataSource = root.submittable || root;
  const referenceNumber = dataSource.reference_number || root.reference_number;
  const requestedBy =
    root.submitted_by?.full_name ||
    root.requested_by?.full_name ||
    root.requested_by;
  const createdAt = root.created_at || root.requested_at;
  const shortDate = (date) => (date ? dayjs(date).format("MMM D, YYYY") : "");

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: DETAIL_PAPER_SX }}>
        <DetailHeader
          formType="Manpower data authority"
          title={
            [referenceNumber, formValues.employee_name]
              .filter(Boolean)
              .join(" · ") || "Manpower data authority"
          }
          status={isLoading ? "" : root.status}
          requestedBy={isLoading ? "" : requestedBy}
          meta={
            isLoading ? [] : [formValues.from_department, shortDate(createdAt)]
          }
          onClose={handleClose}
        />

        <Box sx={DETAIL_BODY_SX}>
          {isLoading ? (
            <DetailLoading />
          ) : (
            <>
              <GroupLabel first>Employee</GroupLabel>
              <FactGrid
                facts={[
                  { label: "MOVEMENT TYPE", value: movementType },
                  { label: "EMPLOYEE CODE", value: formValues.employee_number },
                  {
                    label: "EFFECTIVE DATE",
                    value: shortDate(formValues.effective_date),
                  },
                  {
                    label: "BIRTH DATE",
                    value: shortDate(formValues.birth_date),
                  },
                  { label: "GENDER", value: formValues.gender },
                  { label: "NATIONALITY", value: formValues.nationality },
                ]}>
                <Fact label="CIVIL STATUS" value={formValues.civil_status} />
                <Fact label="BIRTH PLACE" value={formValues.birth_place} />
                <Fact label="ADDRESS" value={formValues.address} />
              </FactGrid>

              <GroupLabel>Government IDs</GroupLabel>
              <FactGrid
                columns={getFactColumns(4)}
                facts={[
                  { label: "SSS NUMBER", value: formValues.sss_number },
                  {
                    label: "PHILHEALTH NUMBER",
                    value: formValues.philhealth_number,
                  },
                  {
                    label: "PAG-IBIG NUMBER",
                    value: formValues.pag_ibig_number,
                  },
                  { label: "TIN NUMBER", value: formValues.tin_number },
                ]}
              />

              <Section title="Changes">
                <ChangesTable
                  rows={[
                    {
                      label: "Position",
                      from: formValues.from_position_title,
                      to: formValues.to_position_title,
                    },
                    {
                      label: "Department",
                      from: formValues.from_department,
                      to: formValues.to_department,
                    },
                    {
                      label: "Sub unit",
                      from: formValues.from_sub_unit,
                      to: formValues.to_sub_unit,
                    },
                    {
                      label: "Job level",
                      from: formValues.from_job_level,
                      to: formValues.to_job_level,
                    },
                    (formValues.from_schedule || formValues.to_schedule) && {
                      label: "Schedule",
                      from: formValues.from_schedule,
                      to: formValues.to_schedule,
                    },
                    {
                      label: "Job rate",
                      from: formatCurrency(formValues.from_job_rate),
                      to: formatCurrency(formValues.to_job_rate),
                    },
                    {
                      label: "Allowance",
                      from: formatCurrency(formValues.from_allowance),
                      to: formatCurrency(formValues.to_allowance),
                    },
                  ]}
                />
              </Section>
            </>
          )}
        </Box>

        {/* Read-only with one action: just Print (STYLE.md, read-only dialogs). */}
        {!isLoading && shouldShowPrintButton() && (
          <Box sx={DETAIL_FOOTER_SX}>
            <NavyOutlinedButton
              onClick={handlePrintClick}
              disabled={isProcessing}
              startIcon={
                isPrintLoading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <PrintIcon />
                )
              }>
              Print
            </NavyOutlinedButton>
          </Box>
        )}
      </Dialog>

      <Dialog
        open={showPrintDialog}
        onClose={handleClosePrintDialog}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            width: "90vw",
            height: "90vh",
            maxWidth: "1200px",
            maxHeight: "900px",
          },
        }}>
        <DialogTitle>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
            <IconButton aria-label="Close" onClick={handleClosePrintDialog}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ padding: 0, overflow: "hidden" }}>
          {printData && <MDAFormPrinting data={printData} />}
        </DialogContent>
      </Dialog>
    </LocalizationProvider>
  );
};

export default MDAMonitoringModal;
