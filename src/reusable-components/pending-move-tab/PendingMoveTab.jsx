import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useGetPendingMoveMrfsQuery } from "../../features/api/forms/mrfApi";
import { styles } from "../../pages/forms/manpowerform/FormSubmissionStyles";
import NoDataFound from "../nodatafound/NoDataFound";
import CustomTablePagination from "../table-pagination/CustomTablePagination";

const DASH = "—";
const COLUMNS = 6;

// `submission_title` is "MRF-0008 | POSITION | ... | SUPERIOR"; the first
// part is the MRF number.
const getMrfNumber = (row) =>
  (row.submission_title || "").split(" | ")[0] || DASH;

const getRequestedBy = (row) => row.requested_by?.full_name || DASH;

// `received_at` is UTC; the date is the one in Manila (e.g. "Dec 6, 2026").
const getReceivedOn = (row) =>
  row.received_at
    ? new Date(row.received_at).toLocaleDateString("en-US", {
        timeZone: "Asia/Manila",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : DASH;

const cellSx = { ...styles.cellContentStyles };

// Every column has a width, so a wide screen spreads the extra space over
// all of them instead of one wide From → To column.
const COL = {
  mrf: { width: 130, minWidth: 130 },
  employee: { width: 240, minWidth: 200 },
  move: { width: 340, minWidth: 260 },
  requestedBy: { width: 240, minWidth: 200 },
  received: { width: 130, minWidth: 130 },
  actions: { width: 120, minWidth: 120 },
};

// Concern 14: MRFs HR filed that still wait for the employee move. One row
// opens the module's Create dialog with the MRF picked. The tab badge comes
// from the dashboard's requisition.pending_movement_mrfs (concern 15).

const PendingMoveTab = ({ formType, searchQuery = "", onCreate }) => {
  const theme = useTheme();
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  const { data, isLoading, isFetching, error } = useGetPendingMoveMrfsQuery({
    form_type: formType,
    page,
    per_page: rowsPerPage,
    search: searchQuery,
  });

  const rows = data?.result?.data || [];
  const total = data?.result?.total || 0;
  const loading = isLoading || isFetching;

  return (
    <Box
      sx={{
        flex: 1,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "white",
      }}>
      <TableContainer sx={styles.tableContainerStyles}>
        <Table
          stickyHeader
          sx={{ minWidth: 1000, height: rows.length === 0 ? "100%" : "auto" }}>
          <TableHead>
            <TableRow>
              <TableCell sx={COL.mrf}>MRF NO.</TableCell>
              <TableCell sx={COL.employee}>EMPLOYEE</TableCell>
              <TableCell sx={COL.move}>FROM POSITION → TO POSITION</TableCell>
              <TableCell sx={COL.requestedBy}>REQUESTED BY</TableCell>
              <TableCell sx={COL.received}>RECEIVED</TableCell>
              <TableCell align="center" sx={COL.actions}>
                ACTIONS
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ height: rows.length === 0 ? "100%" : "auto" }}>
            {loading ? (
              [...Array(5)].map((_, index) => (
                <TableRow key={index}>
                  {[...Array(COLUMNS)].map((__, cell) => (
                    <TableCell key={cell}>
                      <Skeleton animation="wave" height={30} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell
                  colSpan={COLUMNS}
                  align="center"
                  sx={styles.errorCell}>
                  <Typography color="error">
                    Error loading data:{" "}
                    {error.data?.message || error.message || "Unknown error"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => onCreate(row)}
                  sx={styles.tableRowHover(theme)}>
                  <TableCell
                    sx={{
                      ...COL.mrf,
                      ...cellSx,
                      ...styles.referenceNumberCell,
                    }}>
                    {getMrfNumber(row)}
                  </TableCell>
                  <TableCell sx={{ ...COL.employee, ...cellSx }}>
                    {row.employee_name || DASH}
                  </TableCell>
                  <TableCell sx={{ ...COL.move, ...cellSx }}>
                    {`${row.from_position?.title || DASH} → ${
                      row.to_position?.title || DASH
                    }`}
                  </TableCell>
                  <TableCell sx={{ ...COL.requestedBy, ...cellSx }}>
                    {getRequestedBy(row)}
                  </TableCell>
                  <TableCell sx={{ ...COL.received, ...cellSx }}>
                    {getReceivedOn(row)}
                  </TableCell>
                  <TableCell align="center" sx={COL.actions}>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={(event) => {
                        event.stopPropagation();
                        onCreate(row);
                      }}
                      sx={{
                        fontWeight: 600,
                        boxShadow: "none",
                        backgroundColor: "var(--palette-primary)",
                        "&:hover": { backgroundColor: "color-mix(in srgb, var(--palette-primary) 85%, black)" },
                      }}>
                      CREATE
                    </Button>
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
                  }}>
                  <NoDataFound
                    message=""
                    subMessage={
                      searchQuery
                        ? `No MRFs waiting for a move found for "${searchQuery}"`
                        : "No MRFs waiting for a move."
                    }
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <CustomTablePagination
        count={total}
        page={Math.max(0, page - 1)}
        rowsPerPage={rowsPerPage}
        onPageChange={(event, newPage) => setPage(newPage + 1)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(1);
        }}
      />
    </Box>
  );
};

PendingMoveTab.propTypes = {
  formType: PropTypes.oneOf(["data-change", "da"]).isRequired,
  searchQuery: PropTypes.string,
  onCreate: PropTypes.func.isRequired,
};

export default PendingMoveTab;
