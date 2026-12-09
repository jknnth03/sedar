import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { getPdpLists } from "./pdpFormUtils";
import { getStatusLabel } from "./PdpModalStyles";

const BORDER = "1px solid #d5dae3";

const tableSx = {
  minWidth: 720,
  tableLayout: "fixed",
  backgroundColor: "white",
  "& .MuiTableCell-root": {
    fontSize: "14px",
    verticalAlign: "top",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    borderBottom: BORDER,
    "&:not(:last-child)": { borderRight: BORDER },
  },
  "& .MuiTableHead-root .MuiTableCell-root": {
    fontSize: "12.5px",
    fontWeight: 600,
    color: "white",
    backgroundColor: "var(--palette-primary)",
  },
  "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root": {
    borderBottom: 0,
  },
};

const labelSx = {
  fontWeight: 600,
  color: "#4b5563",
  backgroundColor: "#f3f6fa",
};

const formatDate = (date) =>
  date ? dayjs(date).format("MMM D, YYYY") : undefined;

const GOAL_NUMBER = {
  label: "Goal #",
  field: "number",
  width: "80px",
  align: "center",
};

const PARTS = [
  {
    title: "Part I. Specific Goals",
    list: "goals",
    emptyText: "No goals",
    columns: [
      GOAL_NUMBER,
      { label: "Goal Description", field: "description" },
      { label: "Target", field: "target_date", width: "150px", isDate: true },
    ],
  },
  {
    title: "Part II. Action Plan",
    list: "actions",
    emptyText: "No actions",
    columns: [
      GOAL_NUMBER,
      { label: "Activity", field: "activity" },
      { label: "Due Date", field: "due_date", width: "130px", isDate: true },
      {
        label: "Date Accomplished",
        field: "date_accomplished",
        width: "150px",
        isDate: true,
      },
      { label: "Expected Progress", field: "expected_progress", width: "28%" },
    ],
  },
  {
    title: "Part III. Resources",
    list: "resources",
    emptyText: "No resources",
    columns: [
      { label: "Resource Item", field: "resource_item", width: "22%" },
      { label: "Description of Resources", field: "description" },
      {
        label: "Person/Dept. In-Charge",
        field: "person_in_charge",
        width: "24%",
      },
      { label: "Due Date", field: "due_date", width: "130px", isDate: true },
    ],
  },
  {
    title: "Part IV. Schedule of Performance Coaching",
    list: "sessions",
    emptyText: "No coaching sessions",
    columns: [
      { label: "Month", field: "month_label", width: "150px" },
      { label: "Date", field: "session_date", width: "150px", isDate: true },
      { label: "Commitment", field: "commitment" },
    ],
  },
];

const PartTable = ({ title, columns, rows, emptyText }) => (
  <Box sx={{ mt: 2.5 }}>
    <Typography
      component="h3"
      sx={{ mb: 1, fontSize: "15px", fontWeight: 700, color: "var(--accent-on-bg)" }}>
      {title}
    </Typography>
    <TableContainer sx={{ border: BORDER }}>
      <Table size="small" sx={tableSx}>
        <TableHead>
          <TableRow>
            {columns.map(({ label, width, align }) => (
              <TableCell key={label} align={align} sx={{ width }}>
                {label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length}>{emptyText}</TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow key={row.key}>
              {columns.map(({ label, field, align, isDate }) => (
                <TableCell key={label} align={align}>
                  {(isDate ? formatDate(row[field]) : row[field]) || "-"}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Box>
);

// The PDP in the same parts and columns as the paper form. Used by View and by the approval window.
const PdpView = ({ task }) => {
  const lists = useMemo(() => getPdpLists(task), [task]);

  const assignment = task.developmental_assignment;
  const movement = [
    ["Position", task.from_position_title, task.to_position_title],
    ["Department", task.from_department, task.to_department],
    [
      "Inclusive Dates",
      formatDate(assignment?.start_date),
      formatDate(assignment?.end_date),
    ],
  ];

  return (
    <>
      <Typography
        component="h3"
        sx={{
          mb: 2,
          fontSize: "18px",
          fontWeight: 700,
          textAlign: "center",
          color: "var(--accent-on-bg)",
        }}>
        PERFORMANCE DEVELOPMENTAL PLAN FORM
      </Typography>
      <TableContainer sx={{ border: BORDER }}>
        <Table size="small" sx={tableSx}>
          <TableBody>
            <TableRow>
              <TableCell sx={{ ...labelSx, width: "240px" }}>
                Employee Name
              </TableCell>
              <TableCell colSpan={2}>{task.employee_name || "-"}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={labelSx} />
              <TableCell sx={labelSx}>From</TableCell>
              <TableCell sx={labelSx}>To</TableCell>
            </TableRow>
            {movement.map(([label, from, to]) => (
              <TableRow key={label}>
                <TableCell sx={labelSx}>{label}</TableCell>
                <TableCell>{from || "-"}</TableCell>
                <TableCell>{to || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TableContainer sx={{ mt: 2.5, border: BORDER }}>
        <Table size="small" sx={tableSx}>
          <TableBody>
            <TableRow>
              <TableCell sx={{ ...labelSx, width: "240px" }}>
                Development Plan Objective
              </TableCell>
              <TableCell>{task.development_plan_objective || "-"}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
      {PARTS.map(({ title, list, columns, emptyText }) => (
        <PartTable
          key={title}
          title={title}
          columns={columns}
          rows={lists[list]}
          emptyText={emptyText}
        />
      ))}
    </>
  );
};

const tabsSx = {
  minHeight: 40,
  borderBottom: "1px solid #e0e0e0",
  mb: 2,
  "& .MuiTabs-indicator": { backgroundColor: "var(--palette-primary)" },
  "& .MuiTab-root": {
    minHeight: 40,
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.5px",
    color: "text.secondary",
  },
  "& .Mui-selected": { color: "var(--accent-on-bg) !important" },
};

// Concern 18 (B38): a PDP 2 carries its DA's PDP 1 as `pdp1`. It shows
// read-only in a second tab, with the employee and movement of the PDP 2.
// Without `pdp1` only the children show.
export const PdpOneTabs = ({ task, children }) => {
  const [tab, setTab] = useState(0);
  if (!task?.pdp1) return children;

  const pdpOne = { ...task, ...task.pdp1 };
  return (
    <>
      <Tabs value={tab} onChange={(event, value) => setTab(value)} sx={tabsSx}>
        <Tab label="PDP 2" />
        <Tab label="PDP 1" />
      </Tabs>
      {tab === 0 ? (
        children
      ) : (
        <>
          <Typography sx={{ mb: 1.5, fontSize: "13px", color: "#5b6472" }}>
            PDP 1 � {getStatusLabel(task.pdp1.status)}
          </Typography>
          <PdpView task={pdpOne} />
        </>
      )}
    </>
  );
};

PdpOneTabs.propTypes = { task: PropTypes.object, children: PropTypes.node };

PartTable.propTypes = {
  title: PropTypes.string,
  columns: PropTypes.array,
  rows: PropTypes.array,
  emptyText: PropTypes.string,
};
PdpView.propTypes = { task: PropTypes.object };

export default PdpView;
