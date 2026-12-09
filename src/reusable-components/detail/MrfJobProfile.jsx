import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  AttachFile as AttachFileIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
import { useGetPositionAttachmentQuery } from "../../features/api/masterlist/positionAttachmentApi";
import { useGetKpiAttachmentQuery } from "../../features/api/evaluation/kpiApi";

const NAVY = "rgb(33, 61, 112)";
const LABEL_SX = {
  color: "var(--accent-on-bg)",
  fontSize: "12px",
  fontWeight: 600,
  display: "block",
  mb: 0.75,
};
const PREVIEW_TYPES = /^(application\/pdf|image\/)/;
const MUTED = "#9ca3af";

// One compact file line: icon, small caption, file name, VIEW. Also used for
// the MRF supporting documents in the receiving window.
// plain: no border, just a hover shade (for use on a grey side panel).
export const CompactFileRow = ({
  caption,
  fileName,
  emptyText,
  onView,
  plain = false,
}) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 1.25,
      px: plain ? 1 : 1.5,
      py: 0.75,
      borderRadius: 1.5,
      ...(plain
        ? { "&:hover": { backgroundColor: fileName ? "#eceff4" : "transparent" } }
        : {
            border: "1px solid var(--border-color)",
            backgroundColor: fileName ? "#fff" : "var(--bg-subtle)",
          }),
    }}>
    <AttachFileIcon
      sx={{ color: fileName ? "#1976d2" : "#cbd5e1", fontSize: 18 }}
    />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      {caption && (
        <Typography
          sx={{
            fontSize: "11.5px",
            fontWeight: 600,
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
          }}>
          {caption}
        </Typography>
      )}
      <Typography
        noWrap
        title={fileName || undefined}
        sx={{
          fontSize: "14px",
          fontWeight: fileName ? 600 : 400,
          color: fileName ? "var(--accent-on-bg)" : MUTED,
        }}>
        {fileName || emptyText}
      </Typography>
    </Box>
    {fileName && (
      <Button
        size="small"
        onClick={onView}
        startIcon={<VisibilityIcon sx={{ fontSize: "16px !important" }} />}
        sx={{
          flex: "none",
          minWidth: 0,
          fontSize: "13px",
          fontWeight: 600,
          color: "#1976d2",
        }}>
        View
      </Button>
    )}
  </Box>
);

const EmptyBox = ({ text }) => (
  <Box
    sx={{
      border: "1px dashed #d1d5db",
      borderRadius: 1.5,
      py: 1.5,
      px: 2,
      textAlign: "center",
      backgroundColor: "var(--bg-subtle)",
    }}>
    <Typography sx={{ color: MUTED, fontSize: "14px", fontWeight: 500 }}>
      {text}
    </Typography>
  </Box>
);

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== "";

const KpiTable = ({ kpis }) => {
  // Columns 1 to 3 always show, "—" where empty (F160).
  const extraColumns = [1, 2, 3];
  const heads = [
    { label: "Objective", width: "16%" },
    { label: "Deliverable" },
    ...extraColumns.map((column) => ({ label: String(column), width: 90 })),
    { label: "Distribution %", align: "right", width: 110 },
    { label: "Target %", align: "right", width: 90 },
    { label: "Remarks", width: "14%" },
  ];
  const dash = <span style={{ color: MUTED }}>—</span>;

  return (
    <Table
      size="small"
      sx={{
        border: "1px solid var(--border-color)",
        "& td": { fontSize: "14px", verticalAlign: "top", py: 1 },
        "& tbody tr:nth-of-type(even)": { backgroundColor: "var(--bg-subtle)" },
      }}>
      <TableHead>
        <TableRow>
          {heads.map((head) => (
            <TableCell
              key={head.label}
              align={head.align || "left"}
              sx={{
                backgroundColor: "#f8f9fa",
                color: "var(--accent-on-bg)",
                fontSize: "13px",
                fontWeight: 600,
                whiteSpace: "nowrap",
                width: head.width,
              }}>
              {head.label}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {kpis.map((kpi) => (
          <TableRow key={kpi.id}>
            <TableCell sx={{ fontWeight: 600, color: "var(--accent-on-bg)" }}>
              {kpi.objective_name || dash}
            </TableCell>
            <TableCell>{kpi.deliverable || dash}</TableCell>
            {extraColumns.map((column) => (
              <TableCell key={column}>
                {hasValue(kpi[`column_${column}`])
                  ? kpi[`column_${column}`]
                  : dash}
              </TableCell>
            ))}
            <TableCell align="right">
              {kpi.distribution_percentage ?? dash}
            </TableCell>
            <TableCell align="right">{kpi.target_percentage ?? dash}</TableCell>
            <TableCell>{kpi.remarks || dash}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

// Job description and KPIs of the MRF's position. The API sends job_profile
// only while the MRF is FOR RECEIVING or RECEIVED; otherwise nothing is drawn.
// show: "all" | "files" | "kpis". bare: no card and no "Job Profile" title.
// inlineFiles: file rows become items of the parent's grid.
const MrfJobProfile = ({
  jobProfile,
  show = "all",
  bare = false,
  plainFiles = false,
  inlineFiles = false,
}) => {
  const [viewing, setViewing] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const positionId = jobProfile?.position_id;

  const jobDescription = useGetPositionAttachmentQuery(positionId, {
    skip: viewing?.kind !== "jd" || !positionId,
  });
  const kpiFile = useGetKpiAttachmentQuery(positionId, {
    skip: viewing?.kind !== "kpi" || !positionId,
  });
  const query = viewing?.kind === "kpi" ? kpiFile : jobDescription;
  const blob = viewing && query.data instanceof Blob ? query.data : null;
  const fileName = viewing?.file?.file_name;

  useEffect(() => {
    if (!blob) return undefined;
    if (!PREVIEW_TYPES.test(blob.type)) {
      // Excel and other files can't be shown in the window: download them.
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      setViewing(null);
      return undefined;
    }
    const url = URL.createObjectURL(blob);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob, fileName]);

  if (!jobProfile) return null;

  const kpis = jobProfile.kpis || [];
  const showFiles = show !== "kpis";
  const showKpis = show !== "files";
  const closeViewer = () => {
    setViewing(null);
    setFileUrl(null);
  };

  const content = (
    <>
      {showFiles && (
        <Box
          sx={{
            // inlineFiles: the rows join the parent's grid (style B files row).
            display: inlineFiles ? "contents" : "flex",
            flexDirection: "column",
            gap: plainFiles ? 0.25 : 1,
            mb: showKpis ? 2 : 0,
          }}>
          <CompactFileRow
            plain={plainFiles}
            caption="Job description"
            fileName={jobProfile.job_description?.file_name}
            emptyText="No job description attached"
            onView={() =>
              setViewing({ kind: "jd", file: jobProfile.job_description })
            }
          />
          <CompactFileRow
            plain={plainFiles}
            caption="KPI file"
            fileName={jobProfile.kpi_file?.file_name}
            emptyText="No KPI file attached"
            onView={() =>
              setViewing({ kind: "kpi", file: jobProfile.kpi_file })
            }
          />
        </Box>
      )}

      {showKpis && (
        <>
          {!bare && (
            <Typography variant="caption" sx={LABEL_SX}>
              KPIS
            </Typography>
          )}
          {kpis.length > 0 ? (
            <KpiTable kpis={kpis} />
          ) : (
            <EmptyBox text="No KPIs set for this position" />
          )}
        </>
      )}

      <Dialog
        open={Boolean(viewing)}
        onClose={closeViewer}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { height: "90vh" } }}>
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            py: 1.5,
            fontSize: "1rem",
            fontWeight: 600,
            backgroundColor: "#f8f9fa",
          }}>
          {viewing?.file?.file_name}
          <IconButton size="small" onClick={closeViewer}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, overflow: "hidden" }}>
          {query.isError ? (
            <Box sx={{ textAlign: "center", mt: 8 }}>
              <Typography variant="h6" color="error">
                Error loading the file
              </Typography>
            </Box>
          ) : fileUrl ? (
            <iframe
              src={fileUrl}
              width="100%"
              height="100%"
              style={{ border: "none" }}
              title={viewing?.file?.file_name}
            />
          ) : (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
              <CircularProgress />
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );

  if (bare) return content;

  return (
    <Box
      sx={{
        backgroundColor: "var(--bg-paper)",
        border: "1px solid #dee2e6",
        borderRadius: 2,
        p: 3,
        mb: 2,
      }}>
      <Typography
        variant="subtitle2"
        sx={{ fontWeight: 600, color: "var(--accent-on-bg)", mb: 1.5, fontSize: "14px" }}>
        Job Profile
      </Typography>
      {content}
    </Box>
  );
};

CompactFileRow.propTypes = {
  caption: PropTypes.string,
  fileName: PropTypes.string,
  emptyText: PropTypes.string,
  onView: PropTypes.func,
  plain: PropTypes.bool,
};
EmptyBox.propTypes = { text: PropTypes.string };
KpiTable.propTypes = { kpis: PropTypes.array };
MrfJobProfile.propTypes = {
  jobProfile: PropTypes.object,
  show: PropTypes.oneOf(["all", "files", "kpis"]),
  bare: PropTypes.bool,
  plainFiles: PropTypes.bool,
  inlineFiles: PropTypes.bool,
};

export default MrfJobProfile;
