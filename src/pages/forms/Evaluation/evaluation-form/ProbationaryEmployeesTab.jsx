import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import {
  Box,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useGetEmployeesProbationaryQuery } from "../../../../features/api/forms/evaluationFormApi";
import { styles } from "../../manpowerform/FormSubmissionStyles";
import NoDataFound from "../../../../reusable-components/nodatafound/NoDataFound";
import CustomTablePagination from "../../../../reusable-components/table-pagination/CustomTablePagination";

const DASH = "—";
const COLUMNS = 4;
const NAVY = "rgb(33, 61, 112)";

// "Apr 1"; the year is added when it isn't this year ("Jul 17, 2025").
const formatShortDate = (value) => {
  if (!value) return DASH;
  const date = dayjs(value);
  if (!date.isValid()) return DASH;
  return date.year() === dayjs().year()
    ? date.format("MMM D")
    : date.format("MMM D, YYYY");
};

const formatLongDate = (value) => {
  if (!value) return DASH;
  const date = dayjs(value);
  return date.isValid() ? date.format("MMM D, YYYY") : DASH;
};

// Concern 16: one chip per evaluation (months 1, 2, 3 and 5). The state is
// derived by the backend (B36); no new statuses here.
const getChipText = (item) => {
  switch (item.state) {
    case "done":
      return `done ${formatShortDate(item.approved_at)}`;
    case "in_progress":
      return "in progress";
    case "open":
      return "open";
    case "late":
      return `late · opened ${formatShortDate(item.opens_on)}`;
    default:
      return `opens ${formatShortDate(item.opens_on)}`;
  }
};

const CHIP_SX = {
  done: { bgcolor: "#e8f5e9", color: "#2e7d32", borderColor: "#e8f5e9" },
  in_progress: {
    bgcolor: "rgba(33, 61, 112, 0.08)",
    color: "var(--accent-on-bg)",
    borderColor: "rgba(33, 61, 112, 0.08)",
  },
  open: { bgcolor: "white", color: "var(--accent-on-bg)", borderColor: NAVY },
  late: {
    bgcolor: "#fff3e0",
    color: "#e65100",
    borderColor: "#fff3e0",
    fontWeight: 700,
  },
  not_yet: { bgcolor: "var(--bg-subtle)", color: "#9e9e9e", borderColor: "var(--bg-subtle)" },
};

const MonthChip = ({ item }) => {
  const isFinal = item.month === 5;
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1,
        py: 0.25,
        borderRadius: "12px",
        border: "1px solid",
        fontSize: "0.75rem",
        fontWeight: 500,
        whiteSpace: "nowrap",
        ...(CHIP_SX[item.state] || CHIP_SX.not_yet),
      }}>
      <span>
        <strong>Month {item.month}</strong> · {getChipText(item)}
      </span>
      {isFinal && (
        <Box
          component="span"
          sx={{
            fontSize: "0.625rem",
            fontWeight: 700,
            letterSpacing: "0.04em",
            px: 0.5,
            borderRadius: "4px",
            border: "1px solid currentColor",
          }}>
          FINAL
        </Box>
      )}
    </Box>
  );
};

MonthChip.propTypes = {
  item: PropTypes.shape({
    month: PropTypes.number,
    state: PropTypes.string,
    opens_on: PropTypes.string,
    approved_at: PropTypes.string,
  }).isRequired,
};

const getCharging = (row) =>
  [row.department, row.sub_unit].filter(Boolean).join(" · ") || DASH;

const cellSx = { ...styles.cellContentStyles };

const COL = {
  employee: { width: 280, minWidth: 220 },
  start: { width: 150, minWidth: 140 },
  months: { width: 520, minWidth: 460 },
  charging: { width: 280, minWidth: 200 },
};

// The list has no search on the backend; it is small, so it loads whole
// (pagination=none) and is searched and paged here.
const ProbationaryEmployeesTab = ({ searchQuery = "" }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  const { data, isLoading, isFetching, error } =
    useGetEmployeesProbationaryQuery({
      include_active: 1,
      pagination: "none",
    });

  const allRows = useMemo(() => {
    const result = data?.result;
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    return [];
  }, [data]);

  const rows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allRows;
    return allRows.filter((row) =>
      [row.employee_name, row.code, row.position_title]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [allRows, searchQuery]);

  const pageRows = rows.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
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
          sx={{
            minWidth: 1000,
            height: pageRows.length === 0 ? "100%" : "auto",
          }}>
          <TableHead>
            <TableRow>
              <TableCell sx={COL.employee}>EMPLOYEE</TableCell>
              <TableCell sx={COL.start}>EMPLOYMENT START</TableCell>
              <TableCell sx={COL.months}>EVALUATIONS</TableCell>
              <TableCell sx={COL.charging}>CHARGING</TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ height: pageRows.length === 0 ? "100%" : "auto" }}>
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
            ) : pageRows.length > 0 ? (
              pageRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ ...COL.employee, ...cellSx }}>
                    <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                      {row.employee_name || DASH}
                    </Typography>
                    <Typography
                      sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
                      {row.code || DASH}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ ...COL.start, ...cellSx }}>
                    {formatLongDate(row.probation_start_date)}
                  </TableCell>
                  <TableCell sx={COL.months}>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, max-content)",
                        gap: 0.75,
                      }}>
                      {(row.probation_months || []).map((item) => (
                        <MonthChip key={item.month} item={item} />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ ...COL.charging, ...cellSx }}>
                    {getCharging(row)}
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
                        ? `No probationary employees found for "${searchQuery}"`
                        : "No probationary employees."
                    }
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <CustomTablePagination
        count={rows.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />
    </Box>
  );
};

ProbationaryEmployeesTab.propTypes = {
  searchQuery: PropTypes.string,
};

export default ProbationaryEmployeesTab;
