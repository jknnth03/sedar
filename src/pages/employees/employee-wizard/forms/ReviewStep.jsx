import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { useFormContext } from "react-hook-form";
import { cleanRemarks, formatPeso, getJobLevelLabel } from "../EmployeeUtils";
import { useGetAttainmentAttachmentQuery } from "../../../../features/api/employee/attainmentsEmpApi";
import { useGetFileEmpAttachmentQuery } from "../../../../features/api/employee/filesempApi";
import {
  BlobViewerDialog,
  Fact,
  FactGrid,
  FileGrid,
  NAVY,
  SectionLabel,
} from "../../../../reusable-components/detail/DetailParts";
import { CompactFileRow } from "../../../../reusable-components/detail/MrfJobProfile";

// "2008-01-01" -> "January 01, 2008" (the format the API uses). Anything else is shown as it is.
const formatSummaryDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || "");
  if (!match) return value;
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  ).toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
};

// 22000 -> "₱22,000.00"; empty stays empty (a muted dash).
const formatSummaryAmount = (value) => {
  const amount = formatPeso(value);
  return amount ? `₱${amount}` : "";
};

// A value as text for a fact; empty comes back as "" so the fact shows a muted dash (STYLE.md).
const toText = (value) => {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return value.name || value.label || "";
  return String(value);
};

// Every section uses the same 4 columns so the facts line up from section to section.
const SUMMARY_COLUMNS = "repeat(4, minmax(0, 1fr))";

const toFacts = (fields) =>
  fields.map(({ label, value }) => ({ label, value: toText(value) }));

const hasAttachmentFile = (attainment) => {
  if (attainment?.attainment_attachment instanceof File) return true;

  const filename =
    attainment?.attainment_attachment_filename ||
    attainment?.attachment_filename ||
    attainment?.existing_attachment_filename;
  if (filename && typeof filename === "string") {
    const lower = filename.toLowerCase().trim();
    return (
      lower !== "no attachment attached" &&
      lower !== "no file attached" &&
      lower !== ""
    );
  }

  const attachmentUrl = attainment?.attainment_attachment;
  if (attachmentUrl && typeof attachmentUrl === "string") {
    return attachmentUrl.includes("/attachment");
  }

  return false;
};

const getAttainmentFileName = (attainment) =>
  attainment.attainment_attachment instanceof File
    ? attainment.attainment_attachment.name
    : attainment.attainment_attachment_filename ||
      attainment.attachment_filename ||
      attainment.existing_attachment_filename ||
      "Attachment";

const hasFile = (file) => {
  if (file?.file_attachment instanceof File) return true;
  const hasValidId = file?.original_file_id || file?.id || file?.file_id;
  const hasValidName =
    file?.existing_file_name || file?.file_name || file?.name || file?.filename;
  return hasValidId || hasValidName;
};

const getFileName = (file) =>
  file.file_attachment instanceof File
    ? file.file_attachment.name
    : file.existing_file_name || file.file_name || "Uploaded file";

// One section of the summary in its own bordered card (the summary's older look).
const SummarySection = ({ title, children }) => (
  <Box
    sx={{
      border: "1px solid #e0e0e0",
      borderRadius: "8px",
      p: 3,
      mb: 3,
      "&:last-of-type": { mb: 0 },
    }}>
    <SectionLabel>{title}</SectionLabel>
    {children}
  </Box>
);

SummarySection.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
};

// The e-signature image: the one just picked (a File) or the saved one.
const SignatureFact = ({ picked, savedUrl }) => {
  const [pickedUrl, setPickedUrl] = useState(null);

  useEffect(() => {
    if (!(picked instanceof File)) {
      setPickedUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(picked);
    setPickedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [picked]);

  const imageUrl = pickedUrl || savedUrl;

  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="caption"
        sx={{
          color: "var(--accent-on-bg)",
          fontSize: "12px",
          fontWeight: 600,
          display: "block",
          mb: 0.5,
        }}>
        E-Signature
      </Typography>
      {imageUrl ? (
        <Box
          component="img"
          src={imageUrl}
          alt="E-signature"
          sx={{ height: "64px", maxWidth: "240px", objectFit: "contain" }}
        />
      ) : (
        <Typography sx={{ fontSize: "14px", color: "#9ca3af" }}>—</Typography>
      )}
    </Box>
  );
};

SignatureFact.propTypes = {
  picked: PropTypes.any,
  savedUrl: PropTypes.string,
};

const ReviewStep = ({ initialData, mode = "create" }) => {
  const { watch } = useFormContext();

  const formValues = watch();

  // The file open in the viewer: { type: "attainment" | "file", id?, file?, name }.
  const [viewer, setViewer] = useState(null);
  const isFetchingSaved = Boolean(viewer?.id) && !viewer?.file;

  const {
    data: attainmentBlob,
    isFetching: isFetchingAttainment,
    error: attainmentError,
  } = useGetAttainmentAttachmentQuery(viewer?.id, {
    skip: !isFetchingSaved || viewer?.type !== "attainment",
  });

  const {
    data: fileBlob,
    isFetching: isFetchingFile,
    error: fileError,
  } = useGetFileEmpAttachmentQuery(viewer?.id, {
    skip: !isFetchingSaved || viewer?.type !== "file",
  });

  const viewerBlob =
    viewer?.file ||
    (viewer?.type === "attainment" ? attainmentBlob : fileBlob);

  const openAttainment = (attainment) => {
    if (attainment?.attainment_attachment instanceof File) {
      setViewer({
        type: "attainment",
        file: attainment.attainment_attachment,
        name: attainment.attainment_attachment.name,
      });
    } else if (attainment?.id) {
      setViewer({
        type: "attainment",
        id: String(attainment.id),
        name: getAttainmentFileName(attainment),
      });
    }
  };

  const openFile = (file) => {
    if (file?.file_attachment instanceof File) {
      setViewer({
        type: "file",
        file: file.file_attachment,
        name: file.file_attachment.name,
      });
      return;
    }
    const fileId = file?.original_file_id || file?.id || file?.file_id;
    if (fileId && fileId !== "undefined" && fileId !== "null") {
      setViewer({ type: "file", id: String(fileId), name: getFileName(file) });
    }
  };

  const currentSubmissionTitle = formValues.submission_title;

  const mrfValue = (() => {
    if (typeof currentSubmissionTitle === "object" && currentSubmissionTitle) {
      return (
        currentSubmissionTitle.submission_title ||
        currentSubmissionTitle.linked_mrf_title ||
        currentSubmissionTitle.title ||
        currentSubmissionTitle.name ||
        ""
      );
    }
    return (
      currentSubmissionTitle ||
      initialData?.general_info?.linked_mrf_title ||
      initialData?.linked_mrf_title ||
      initialData?.submission_title ||
      ""
    );
  })();

  const isEditMode = mode === "edit";

  // While editing, the form is what will be saved (an emptied field included), so it wins over the
  // saved record. View mode keeps reading the saved record.
  const getValue = (initialPath, formKey) => {
    if (isEditMode && formValues[formKey] !== undefined) {
      return formValues[formKey];
    }

    if (initialData && initialPath) {
      const keys = initialPath.split(".");
      let value = initialData;

      for (const key of keys) {
        if (value && typeof value === "object") {
          value = value[key];
        } else {
          value = undefined;
          break;
        }
      }

      if (value !== undefined && value !== null) {
        return value;
      }
    }

    return formValues[formKey];
  };

  const generalFields = [
    {
      label: "First Name",
      value: getValue("general_info.first_name", "first_name"),
    },
    {
      label: "Middle Name",
      value: getValue("general_info.middle_name", "middle_name"),
    },
    {
      label: "Last Name",
      value: getValue("general_info.last_name", "last_name"),
    },
    { label: "Suffix", value: getValue("general_info.suffix", "suffix") },
    {
      label: "Prefix",
      value:
        getValue("general_info.prefix.name", "prefix") ||
        formValues.prefix?.name,
    },
    {
      label: "ID Number",
      value: getValue("general_info.id_number", "id_number"),
    },
    {
      label: "Birth Date",
      value: formatSummaryDate(
        getValue("general_info.birth_date", "birth_date"),
      ),
    },
    {
      label: "Birthplace",
      value: getValue("general_info.birth_place", "birth_place"),
    },
    {
      label: "Nationality",
      value: getValue("general_info.nationality", "nationality"),
    },
    { label: "Gender", value: getValue("general_info.gender", "gender") },
    {
      label: "Civil Status",
      value: getValue("general_info.civil_status", "civil_status"),
    },
    {
      label: "Religion",
      value:
        getValue("general_info.religion.name", "religion") ||
        formValues.religion?.name,
    },
    {
      label: "Referred By",
      value: formValues.referred_by?.full_name || formValues.referred_by?.name,
    },
  ];
  const generalRemarks = cleanRemarks(
    getValue("general_info.remarks", "remarks"),
  );

  const addressFields = [
    {
      label: "Region",
      value:
        getValue("address.region.name", "region_id") ||
        formValues.region_id?.name,
    },
    {
      label: "Province",
      value:
        getValue("address.province.name", "province_id") ||
        formValues.province_id?.name,
    },
    {
      label: "City/Municipality",
      value:
        getValue("address.city_municipality.name", "city_municipality_id") ||
        formValues.city_municipality_id?.name,
    },
    {
      label: "Barangay",
      value:
        getValue("address.barangay.name", "barangay_id") ||
        formValues.barangay_id?.name,
    },
    { label: "Street", value: getValue("address.street", "street") },
    { label: "ZIP Code", value: getValue("address.zip_code", "zip_code") },
  ];
  const addressRemarks = getValue("address.remarks", "address_remarks");

  const positionFields = [
    {
      label: "Position",
      value:
        getValue("position_details.position.name", "position_title") ||
        formValues.position?.title_with_unit ||
        formValues.position?.title ||
        formValues.position?.name ||
        formValues.position_title,
    },
    {
      label: "Schedule",
      value:
        getValue("position_details.schedule.name", "schedule_id") ||
        formValues.schedule_id?.name,
    },
    {
      label: "Job Level",
      value: getJobLevelLabel(
        formValues.job_level_id || initialData?.position_details?.job_level,
      ),
    },
    {
      label: "Job Rate",
      value: formatSummaryAmount(
        getValue("position_details.job_rate", "job_rate"),
      ),
    },
    {
      label: "Salary Rate",
      value: formatSummaryAmount(
        getValue("position_details.salary_rate", "salary_rate"),
      ),
    },
    {
      label: "Allowance",
      value: formatSummaryAmount(
        getValue("position_details.allowance", "allowance"),
      ),
    },
    {
      label: "DA Allowance",
      value: formatSummaryAmount(
        getValue("position_details.da_allowance", "da_allowance"),
      ),
    },
  ];
  const daAllowanceRemarks = getValue(
    "position_details.da_allowance_remarks",
    "da_allowance_remarks",
  );

  const firstEmployment = formValues.employment_types?.[0];
  const employmentFields = [
    {
      label: "Employment Type",
      value:
        firstEmployment?.employment_type_label ||
        firstEmployment?.employment_type?.name ||
        firstEmployment?.employment_type ||
        formValues.employment_type_label ||
        formValues.employment_type?.name ||
        formValues.employment_type,
    },
    {
      label: "Start Date",
      value: formatSummaryDate(
        firstEmployment?.employment_start_date ||
          firstEmployment?.start_date ||
          formValues.employment_start_date ||
          formValues.start_date,
      ),
    },
    {
      label: "End Date",
      value: formatSummaryDate(
        firstEmployment?.employment_end_date ||
          firstEmployment?.end_date ||
          formValues.employment_end_date ||
          formValues.end_date,
      ),
    },
  ];

  const contactFields = [
    {
      label: "Email Address",
      value: getValue("contacts.email_address", "email_address"),
    },
    {
      label: "Email Remarks",
      value:
        getValue("contacts.email_address_remarks", "email_address_remarks") ||
        formValues.email_remarks,
    },
    {
      label: "Mobile Number",
      value: getValue("contacts.mobile_number", "mobile_number"),
    },
    {
      label: "Mobile Remarks",
      value:
        getValue("contacts.mobile_number_remarks", "mobile_number_remarks") ||
        formValues.mobile_remarks,
    },
  ];

  const accountFields = [
    { label: "SSS Number", value: getValue("account.sss_number", "sss_number") },
    {
      label: "PhilHealth Number",
      value: getValue("account.philhealth_number", "philhealth_number"),
    },
    {
      label: "Pag-IBIG Number",
      value: getValue("account.pag_ibig_number", "pag_ibig_number"),
    },
    { label: "TIN Number", value: getValue("account.tin_number", "tin_number") },
    {
      label: "Bank",
      value:
        getValue("account.bank.name", "bank") ||
        formValues.bank_id?.name ||
        formValues.bank?.name,
    },
    {
      label: "Bank Account Number",
      value: getValue("account.bank_account_number", "bank_account_number"),
    },
  ];

  // While editing, the attainment is built from the form's own fields (formValues.attainments is only
  // refreshed when leaving the Attainment step). The id is the saved attainment's, used by the preview.
  const attainmentsData = isEditMode
    ? [
        {
          id: initialData?.attainments?.[0]?.id,
          program_id: formValues.program_id,
          degree_id: formValues.degree_id,
          honor_title_id: formValues.honor_title_id,
          attainment_id: formValues.attainment_id,
          academic_year_from: formValues.academic_year_from,
          academic_year_to: formValues.academic_year_to,
          gpa: formValues.gpa,
          institution: formValues.institution,
          attainment_remarks: formValues.attainment_remarks,
          attainment_attachment: formValues.attainment_attachment,
          attachment_filename:
            formValues.attachment_filename ||
            formValues.existing_attachment_filename,
        },
      ]
    : formValues.attainments || initialData?.attainments || [];

  // Attainment fields are all optional: only the filled ones are shown.
  const attainmentViews = attainmentsData
    .map((attainment) => {
      const facts = toFacts([
        {
          label: "Program",
          value: attainment.program_id?.name || attainment.program?.name,
        },
        {
          label: "Degree",
          value: attainment.degree_id?.name || attainment.degree?.name,
        },
        {
          label: "Honor Title",
          value:
            attainment.honor_title_id?.name || attainment.honor_title?.name,
        },
        {
          label: "Attainment",
          value: attainment.attainment_id?.name || attainment.attainment?.name,
        },
        { label: "Academic Year From", value: attainment.academic_year_from },
        { label: "Academic Year To", value: attainment.academic_year_to },
        { label: "GPA", value: attainment.gpa },
        { label: "Institution", value: attainment.institution },
      ]).filter((fact) => fact.value);
      return {
        attainment,
        facts,
        remarks: toText(attainment.attainment_remarks),
        hasAttachment: hasAttachmentFile(attainment),
      };
    })
    .filter(
      (view) => view.facts.length > 0 || view.remarks || view.hasAttachment,
    );

  const filesData = (
    isEditMode
      ? (formValues.files || []).filter(
          // skip a line that was added but not filled in yet
          (file) =>
            file?.file_type_id ||
            file?.file_type ||
            file?.file_attachment ||
            file?.existing_file_name,
        )
      : initialData?.files || formValues.files || []
  ).filter(hasFile);

  return (
    <Box className="review-summary" sx={{ p: 1 }}>
      <SummarySection title="General information">
      <Fact label="MRF" value={toText(mrfValue)} sx={{ mb: 2.5 }} />
      <FactGrid facts={toFacts(generalFields)} columns={SUMMARY_COLUMNS}>
        <SignatureFact
          picked={formValues.e_signature}
          savedUrl={initialData?.e_signature?.url}
        />
        {toText(generalRemarks) && (
          <Fact
            label="Remarks"
            value={toText(generalRemarks)}
            sx={{ gridColumn: "1 / -1" }}
          />
        )}
      </FactGrid>
      </SummarySection>

      <SummarySection title="Address">
        <FactGrid facts={toFacts(addressFields)} columns={SUMMARY_COLUMNS}>
          {toText(addressRemarks) && (
            <Fact
              label="Address Remarks"
              value={toText(addressRemarks)}
              sx={{ gridColumn: "1 / -1" }}
            />
          )}
        </FactGrid>
      </SummarySection>

      <SummarySection title="Position">
        <FactGrid facts={toFacts(positionFields)} columns={SUMMARY_COLUMNS}>
          {toText(daAllowanceRemarks) && (
            <Fact
              label="DA Allowance Remarks"
              value={toText(daAllowanceRemarks)}
              sx={{ gridColumn: "1 / -1" }}
            />
          )}
        </FactGrid>
      </SummarySection>

      <SummarySection title="Employment">
        <FactGrid
          facts={toFacts(employmentFields)}
          columns={SUMMARY_COLUMNS}
        />
      </SummarySection>

      {attainmentViews.length > 0 && (
        <SummarySection title="Educational attainment">
          {attainmentViews.map(
            ({ attainment, facts, remarks, hasAttachment }, index) => (
              <Box
                key={attainment.id ?? index}
                sx={{ mb: index < attainmentViews.length - 1 ? 2.5 : 0 }}>
                {facts.length > 0 && (
                  <FactGrid facts={facts} columns={SUMMARY_COLUMNS} />
                )}
                {remarks && (
                  <Fact
                    label="Attainment Remarks"
                    value={remarks}
                    sx={{ mt: facts.length > 0 ? 2.5 : 0 }}
                  />
                )}
                {hasAttachment && (
                  <Box sx={{ mt: 2 }}>
                    <FileGrid>
                      <CompactFileRow
                        caption="Attachment"
                        fileName={getAttainmentFileName(attainment)}
                        onView={() => openAttainment(attainment)}
                      />
                    </FileGrid>
                  </Box>
                )}
              </Box>
            ),
          )}
        </SummarySection>
      )}

      <SummarySection title="Contact">
        <FactGrid facts={toFacts(contactFields)} columns={SUMMARY_COLUMNS} />
      </SummarySection>

      <SummarySection title="Account">
        <FactGrid facts={toFacts(accountFields)} columns={SUMMARY_COLUMNS} />
      </SummarySection>

      {filesData.length > 0 && (
        <SummarySection title="Files">
          <FileGrid>
            {filesData.map((file, index) => {
              const description = toText(
                file.file_description || file.description,
              );
              return (
                <Box key={file.id ?? index} sx={{ minWidth: 0, mb: 1 }}>
                  <CompactFileRow
                    caption={[
                      toText(file.file_type_id || file.file_type),
                      toText(
                        file.file_cabinet_id ||
                          file.file_cabinet ||
                          file.cabinet,
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    fileName={getFileName(file)}
                    onView={() => openFile(file)}
                  />
                  {description && (
                    <Typography
                      sx={{
                        fontSize: "13px",
                        color: "#6b7280",
                        px: 1.5,
                        mt: 0.5,
                        wordBreak: "break-word",
                      }}>
                      {description}
                    </Typography>
                  )}
                </Box>
              );
            })}
          </FileGrid>
        </SummarySection>
      )}

      <BlobViewerDialog
        open={Boolean(viewer)}
        title={viewer?.name}
        blob={viewerBlob}
        isFetching={
          isFetchingSaved &&
          (viewer?.type === "attainment"
            ? isFetchingAttainment
            : isFetchingFile)
        }
        error={
          isFetchingSaved &&
          (viewer?.type === "attainment" ? attainmentError : fileError)
        }
        onClose={() => setViewer(null)}
      />
    </Box>
  );
};

ReviewStep.propTypes = {
  initialData: PropTypes.object,
  mode: PropTypes.string,
};

export default ReviewStep;
