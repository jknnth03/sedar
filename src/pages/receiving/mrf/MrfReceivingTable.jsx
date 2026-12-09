import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  Skeleton,
  useTheme,
} from "@mui/material";
import { getApiErrorMessage } from "../../../utils/apiError";
import dayjs from "dayjs";
import { styles } from "../../forms/manpowerform/FormSubmissionStyles";
import { getChipColors } from "../../../reusable-components/detail/DetailParts";
import NoDataFound from "../../../reusable-components/nodatafound/NoDataFound";

const MrfReceivingTable = ({
  submissionsList,
  isLoadingState,
  error,
  searchQuery,
  showArchived = false,
  onRowClick,
}) => {
  const theme = useTheme();

  const renderRequestedBy = (submission) => {
    const requestedBy = submission?.requested_by;

    if (!requestedBy) return "-";

    return requestedBy;
  };

  const renderStatusChip = (submission) => {
    const status = submission.status?.toUpperCase();

    const statusConfig = {
      "FOR RECEIVING": {
        color: "#f57c00",
        bgColor: "#fff4e6",
        label: "FOR RECEIVING",
      },
      RECEIVED: {
        color: "#2e7d32",
        bgColor: "#e8f5e9",
        label: "RECEIVED",
      },
      RETURNED: {
        color: "#d32f2f",
        bgColor: "#ffebee",
        label: "RETURNED",
      },
    };

    const found = statusConfig[status] || { label: status || "UNKNOWN" };
    // Colours from the shared chip map, so the row matches its window (F86).
    const config = { ...found, ...getChipColors(found.label) };

    return (
      <Chip label={config.label} size="small" sx={styles.statusChip(config)} />
    );
  };

  const handleRowClick = (submission) => {
    if (onRowClick) {
      onRowClick(submission);
    }
  };

  return (
    <>
      <TableContainer sx={styles.tableContainerStyles}>
        <Table
          stickyHeader
          sx={{
            minWidth: 1200,
            height: isLoadingState || submissionsList.length === 0 ? "100%" : "auto",
          }}>
          <TableHead>
            <TableRow>
              <TableCell sx={styles.columnStyles.referenceNumber}>
                REFERENCE NO.
              </TableCell>
              <TableCell sx={styles.columnStyles.position}>POSITION</TableCell>
              <TableCell sx={styles.columnStyles.position}>
                REQUISITION TYPE
              </TableCell>
              <TableCell sx={styles.columnStyles.position}>
                EMPLOYEE TO BE REPLACED
              </TableCell>
              <TableCell sx={styles.columnStyles.status}>STATUS</TableCell>
              <TableCell sx={styles.columnStyles.position}>
                REQUESTED BY
              </TableCell>
              <TableCell sx={styles.columnStyles.dateCreated}>
                DATE SUBMITTED
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody
            sx={{ height: isLoadingState || submissionsList.length === 0 ? "100%" : "auto" }}>
            {isLoadingState ? (
              <>
                {[...Array(5)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                    <TableCell>
                      <Skeleton
                        animation="wave"
                        height={24}
                        width={120}
                        sx={{ borderRadius: "12px" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={styles.errorCell}>
                  <Typography color="error">
                    {getApiErrorMessage(error, "Couldn't load the list. Please try again.")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : submissionsList.length > 0 ? (
              submissionsList.map((submission) => (
                <TableRow
                  key={submission.id}
                  onClick={() => handleRowClick(submission)}
                  sx={{
                    ...styles.tableRowHover(theme),
                    cursor: "pointer",
                    "&:hover": {
                      backgroundColor: theme.palette.action.hover,
                    },
                  }}>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.referenceNumber,
                      ...styles.cellContentStyles,
                      ...styles.referenceNumberCell,
                    }}>
                    {submission.reference_number || "-"}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.position,
                      ...styles.cellContentStyles,
                    }}>
                    {submission.position_title ? (
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontSize: "16px" }}>
                        {submission.position_title}
                      </Typography>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.position,
                      ...styles.cellContentStyles,
                    }}>
                    {submission.requisition_type || "-"}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.position,
                      ...styles.cellContentStyles,
                    }}>
                    {submission.employee_to_be_replaced?.full_name || (
                      <span style={{ color: "#9ca3af" }}>—</span>
                    )}
                  </TableCell>
                  <TableCell sx={styles.columnStyles.status}>
                    {renderStatusChip(submission)}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.position,
                      ...styles.cellContentStyles,
                    }}>
                    {renderRequestedBy(submission)}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.columnStyles.dateCreated,
                      ...styles.cellContentStyles,
                    }}>
                    {submission.created_at
                      ? dayjs(submission.created_at).format("MMM D, YYYY")
                      : "-"}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow
                sx={{
                  "&:hover": {
                    backgroundColor: "transparent !important",
                    cursor: "default !important",
                  },
                }}>
                <TableCell
                  colSpan={999}
                  rowSpan={999}
                  align="center"
                  sx={{
                    borderBottom: "none",
                    height: "400px",
                    verticalAlign: "middle",
                    "&:hover": {
                      backgroundColor: "transparent !important",
                      cursor: "default !important",
                    },
                  }}>
                  <NoDataFound message="" subMessage="" />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default MrfReceivingTable;
