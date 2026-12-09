import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import dayjs from "dayjs";
import PrintPage from "./PrintPage";

const NAVY = "rgb(33, 61, 112)";
const LINE = "1px solid #000";

const formSx = {
  "& .heading": {
    border: LINE,
    p: "5px",
    textAlign: "center",
    fontWeight: 700,
  },
  "& .ratings": { tableLayout: "fixed" },
  "& .ratings td, & .ratings th": { border: LINE, p: "3px 6px" },
  "& .ratings th": {
    textAlign: "center",
    color: "white",
    backgroundColor: NAVY,
    "&:first-of-type": { textAlign: "left" },
  },
  "& .ratings tr": { breakInside: "avoid" },
  "& .ratings .keep": { breakAfter: "avoid" },
  "& .ratings .mark": { textAlign: "center" },
};

// The forms with a Part C are the ones for Band B and C.
const getBand = (sections) =>
  sections.some(({ title }) => /^part c\b/i.test(title?.trim() ?? ""))
    ? "BAND B & C"
    : "BAND A";

const getRows = (items, level = 0) =>
  items.flatMap((item) => [
    { item, level },
    ...getRows(item.children ?? [], level + 1),
  ]);

const Field = ({ label, value }) => (
  <Box sx={{ display: "flex", alignItems: "flex-end", gap: 1 }}>
    <Box sx={{ flex: "none", width: "98px", fontWeight: 700 }}>{label}</Box>
    <Box sx={{ flex: 1, minHeight: "15px", borderBottom: LINE }}>{value}</Box>
  </Box>
);

const Checkbox = ({ isChecked }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    stroke="#000"
    style={{ display: "block", margin: "0 auto" }}>
    <rect x="0.5" y="0.5" width="13" height="13" rx="1.5" />
    {isChecked && <path d="M3 7.2 6 10.2 11 3.8" strokeWidth="2" />}
  </svg>
);

const Signature = ({ name, role }) => (
  <Box sx={{ flex: 1, textAlign: "center" }}>
    <Box sx={{ minHeight: "16px" }}>{name}</Box>
    <Box sx={{ borderTop: LINE, pt: 0.5 }}>
      Signature over Printed Name/Date
    </Box>
    <Box sx={{ fontWeight: 700 }}>{role}</Box>
  </Box>
);

// The printed CAT 1 and CAT 2 form.
const CatPrintForm = ({ data, number }) => {
  if (!data) {
    return (
      <Typography sx={{ p: 3, textAlign: "center" }}>
        No data available for printing
      </Typography>
    );
  }

  const sections = data.template?.sections ?? [];
  const ratingScale = data.template?.rating_scale ?? [];

  return (
    <PrintPage sx={formSx}>
      <Box
        className="heading"
        sx={{
          fontSize: "14px",
          color: "white",
          backgroundColor: NAVY,
        }}>
        COMPETENCY ASSESSMENT TOOL - {number}
      </Box>
      <Box
        className="heading"
        sx={{
          borderTop: "0 !important",
          backgroundColor: "#f3f6fa",
        }}>
        {getBand(sections)}
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          columnGap: 3,
          rowGap: 0.75,
          p: "8px 6px",
          borderLeft: LINE,
          borderRight: LINE,
        }}>
        <Field label="NAME:" value={data.employee_name} />
        <Field label="POSITION TITLE:" value={data.to_position_title} />
        <Field label="DEPARTMENT:" value={data.department} />
        <Field
          label="DATE OF ASSESSMENT:"
          value={
            data.date_assessed &&
            dayjs(data.date_assessed).format("MMMM D, YYYY")
          }
        />
        <Box sx={{ gridColumn: "1 / -1", mt: 0.5, fontWeight: 700 }}>
          Instruction: Lagyan ng (/) ang kahon ayon sa tamang marka
        </Box>
      </Box>

      <table className="ratings">
        <colgroup>
          <col />
          {ratingScale.map(({ id }) => (
            <col key={id} style={{ width: "86px" }} />
          ))}
        </colgroup>
        {sections.map((section) => (
          <tbody key={section.id ?? section.title}>
            <tr className="keep">
              <th>{section.title}</th>
              {ratingScale.map(({ id, label }) => (
                <th key={id}>{label}</th>
              ))}
            </tr>
            {getRows(section.items).map(({ item, level }) => (
              <tr
                key={item.id}
                className={item.is_rateable ? undefined : "keep"}>
                <td
                  colSpan={item.is_rateable ? 1 : ratingScale.length + 1}
                  style={{
                    paddingLeft: 6 + level * 16,
                    fontWeight: item.is_rateable ? 400 : 700,
                  }}>
                  {item.text}
                </td>
                {item.is_rateable &&
                  ratingScale.map(({ id }) => (
                    <td key={id} className="mark">
                      <Checkbox isChecked={item.rating_id === id} />
                    </td>
                  ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>

      <Box sx={{ display: "flex", gap: 6, pt: 5, breakInside: "avoid" }}>
        <Signature role="Immediate Superior" />
        <Signature name={data.employee_name} role="Employee" />
      </Box>
    </PrintPage>
  );
};

Checkbox.propTypes = { isChecked: PropTypes.bool };
Field.propTypes = { label: PropTypes.string, value: PropTypes.string };
Signature.propTypes = { name: PropTypes.string, role: PropTypes.string };
CatPrintForm.propTypes = { data: PropTypes.object, number: PropTypes.number };

export default CatPrintForm;
