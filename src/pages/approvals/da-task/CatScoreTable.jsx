import PropTypes from "prop-types";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

const NAVY = "rgb(33, 61, 112)";
const BORDER = "1px solid #d5dae3";

const COLUMNS = [
  "Exceeds Expectations (3)",
  "Meets Expectations (2)",
  "Needs Improvement (1)",
  "Employee's Score",
  "Items",
  "Total Score",
  "Subtotal Score",
  "Total Score (%)",
];

const toPercent = (value) => `${Number(value).toFixed(2)}%`;

// Same columns as the HR computation sheet for CAT 2.
const CatScoreTable = ({ score }) => (
  <TableContainer sx={{ mb: 1.5, border: BORDER, borderRadius: 1 }}>
    <Table
      size="small"
      sx={{
        minWidth: 720,
        "& .MuiTableCell-root": {
          px: 1,
          fontSize: "0.8125rem",
          textAlign: "center",
          borderBottom: BORDER,
          "&:not(:last-child)": { borderRight: BORDER },
        },
        "& .MuiTableHead-root .MuiTableCell-root": {
          fontSize: "0.75rem",
          fontWeight: 600,
          lineHeight: 1.25,
          color: "#4b5563",
          backgroundColor: "var(--bg-subtle)",
        },
        "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root, & .MuiTableCell-root[rowspan]":
          { borderBottom: 0 },
      }}>
      <TableHead>
        <TableRow>
          <TableCell />
          {COLUMNS.map((column) => (
            <TableCell key={column}>{column}</TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {score.sections.map((section, index) => (
          <TableRow key={section.title}>
            <TableCell
              component="th"
              scope="row"
              sx={{ fontWeight: 700, color: "var(--accent-on-bg)", whiteSpace: "nowrap" }}>
              {section.title.split(".")[0]}
            </TableCell>
            <TableCell>{section.rating_counts.exceeds_expectations}</TableCell>
            <TableCell>{section.rating_counts.meets_expectations}</TableCell>
            <TableCell>{section.rating_counts.needs_improvement}</TableCell>
            <TableCell>{section.employee_score}</TableCell>
            <TableCell>{section.total_items}</TableCell>
            <TableCell>{section.total_possible_score}</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>
              {toPercent(section.subtotal_score)}
            </TableCell>
            {index === 0 && (
              <TableCell
                rowSpan={score.sections.length}
                sx={{
                  "&.MuiTableCell-root": { fontSize: "1.125rem" },
                  fontWeight: 700,
                  color: "var(--accent-on-bg)",
                }}>
                {toPercent(score.total_score)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

CatScoreTable.propTypes = { score: PropTypes.object };

export default CatScoreTable;
