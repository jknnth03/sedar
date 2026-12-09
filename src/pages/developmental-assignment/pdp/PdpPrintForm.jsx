import PropTypes from "prop-types";
import { Box } from "@mui/material";
import dayjs from "dayjs";
import PrintPage from "../shared/PrintPage";
import { getPdpLists } from "./pdpFormUtils";

const NAVY = "rgb(33, 61, 112)";
const LINE = "1px solid #000";
const MIN_ROWS = 5;

const formSx = {
  "& .form": { tableLayout: "fixed" },
  "& .form td, & .form th": {
    height: "26px",
    border: LINE,
    p: "4px 6px",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  "& .form th": { color: "white", backgroundColor: NAVY },
  "& .form .label": { fontWeight: 700, backgroundColor: "#f3f6fa" },
  "& .form tr": { breakInside: "avoid" },
};

const GOAL_NUMBER = {
  label: "GOAL #",
  field: "number",
  width: "60px",
  align: "center",
};

// Page 1 has Part I and II, page 2 has Part III and IV, as on the paper form.
const PARTS = [
  {
    title: "Part I. SPECIFIC GOALS",
    text: "Provide specific goals as they relate to areas of responsibilities to be developed and/or improved during the period of employee movement.",
    list: "goals",
    columns: [
      GOAL_NUMBER,
      { label: "GOAL DESCRIPTION", field: "description" },
      { label: "TARGET", field: "target_date", width: "120px", isDate: true },
    ],
  },
  {
    title: "Part II. ACTION PLAN",
    text: "Provide specific action plans to achieve stated goals above.",
    list: "actions",
    columns: [
      GOAL_NUMBER,
      { label: "ACTIVITY", field: "activity" },
      { label: "DUE DATE", field: "due_date", width: "85px", isDate: true },
      {
        label: "DATE ACCOMPLISHED",
        field: "date_accomplished",
        width: "100px",
        isDate: true,
      },
      { label: "EXPECTED PROGRESS", field: "expected_progress", width: "24%" },
      { label: "SIGNATURE OF IMMEDIATE SUPERIOR", width: "105px" },
    ],
  },
  {
    title: "Part III. RESOURCES",
    text: "List resources needed and available resources to complete goal activities; for example, training activities, seminars, peer mentoring, management support, tool of trade, etc.",
    list: "resources",
    startsPage: true,
    columns: [
      { label: "RESOURCE ITEM", field: "resource_item", width: "22%" },
      { label: "DESCRIPTION OF RESOURCES", field: "description" },
      {
        label: "PERSON/DEPT. IN-CHARGE",
        field: "person_in_charge",
        width: "25%",
      },
      { label: "DUE DATE", field: "due_date", width: "85px", isDate: true },
    ],
  },
  {
    title: "Part IV. SCHEDULE OF PERFORMANCE COACHING",
    list: "sessions",
    columns: [
      { label: "MONTH", field: "month_label", width: "100px" },
      { label: "DATE", field: "session_date", width: "100px", isDate: true },
      { label: "COMMITMENT", field: "commitment" },
      { label: "EMPLOYEE SIGNATURE", width: "130px" },
    ],
  },
];

const formatDate = (date) => (date ? dayjs(date).format("MMM D, YYYY") : "");

// Short lists are filled up with empty rows to write on.
const withEmptyRows = (rows) => [
  ...rows,
  ...Array.from(
    { length: Math.max(MIN_ROWS - rows.length, 0) },
    (_, index) => ({
      key: `empty-${index}`,
    }),
  ),
];

const Part = ({ title, text, columns, rows, startsPage = false }) => (
  <Box sx={{ mt: 2, breakBefore: startsPage ? "page" : "auto" }}>
    <Box sx={{ mb: 0.75, breakAfter: "avoid" }}>
      <Box sx={{ fontSize: "13px", fontWeight: 700, color: NAVY }}>{title}</Box>
      {text}
    </Box>
    <table className="form">
      <thead>
        <tr>
          {columns.map(({ label, width }) => (
            <th key={label} style={{ width }}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {withEmptyRows(rows).map((row) => (
          <tr key={row.key}>
            {columns.map(({ label, field, align, isDate }) => (
              <td key={label} style={{ textAlign: align }}>
                {isDate ? formatDate(row[field]) : row[field]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </Box>
);

const Signature = ({ heading, role }) => (
  <Box sx={{ breakInside: "avoid" }}>
    <Box sx={{ minHeight: "15px" }}>{heading}</Box>
    <Box sx={{ mt: 5, borderTop: LINE, pt: 0.5, textAlign: "center" }}>
      {role}
      <br />
      (Name, Signature, Date)
    </Box>
  </Box>
);

// The printed PDP and PDP 2 form.
const PdpPrintForm = ({ task }) => {
  const lists = getPdpLists(task);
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
    <PrintPage sx={formSx}>
      <Box
        sx={{
          mb: 2,
          fontSize: "16px",
          fontWeight: 700,
          textAlign: "center",
          color: NAVY,
        }}>
        PERFORMANCE DEVELOPMENTAL PLAN FORM
      </Box>
      <table className="form">
        <tbody>
          <tr>
            <td className="label" style={{ width: "160px" }}>
              EMPLOYEE NAME
            </td>
            <td colSpan={2}>{task.employee_name}</td>
          </tr>
          <tr>
            <td className="label" />
            <th>From</th>
            <th>To</th>
          </tr>
          {movement.map(([label, from, to]) => (
            <tr key={label}>
              <td className="label">{label}</td>
              <td>{from}</td>
              <td>{to}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Box component="table" className="form" sx={{ mt: 2 }}>
        <tbody>
          <tr>
            <td className="label" style={{ width: "160px" }}>
              Development Plan Objective
            </td>
            <td>{task.development_plan_objective}</td>
          </tr>
        </tbody>
      </Box>

      {PARTS.map(({ list, ...part }) => (
        <Part key={list} rows={lists[list]} {...part} />
      ))}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          columnGap: 4,
          rowGap: 2.5,
          mt: 3,
        }}>
        <Signature heading="Assessed by:" role="Immediate Superior" />
        <Signature heading="Reviewed by:" role="Department Head" />
        <Signature role="Department Manager/Director" />
        <Box sx={{ gridColumn: 1 }}>
          <Signature heading="Conformed by:" role="Employee's Signature" />
        </Box>
        <Box sx={{ gridColumn: 1 }}>
          <Signature heading="Noted by:" role="HR Department" />
        </Box>
      </Box>
    </PrintPage>
  );
};

Part.propTypes = {
  title: PropTypes.string,
  text: PropTypes.string,
  columns: PropTypes.array,
  rows: PropTypes.array,
  startsPage: PropTypes.bool,
};
Signature.propTypes = { heading: PropTypes.string, role: PropTypes.string };
PdpPrintForm.propTypes = { task: PropTypes.object };

export default PdpPrintForm;
