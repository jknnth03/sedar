import PropTypes from "prop-types";
import { Box, Button } from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";

const NAVY = "rgb(33, 61, 112)";
const PAGE_MARGIN = "12mm";

// The page margin is 0 so the browser leaves out its own header and footer;
// the repeated table head and foot give every page its margin instead.
const PRINT_CSS = `
  @media print {
    @page { size: A4; margin: 0; }
    *:has(#print-content) > *:not(:has(#print-content)):not(#print-content) { display: none !important; }
    *:has(#print-content) {
      display: block !important;
      position: static !important;
      width: auto !important;
      max-width: none !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      transform: none !important;
      box-shadow: none !important;
      background: white !important;
    }
  }
`;

const pageSx = {
  width: "210mm",
  mx: "auto",
  backgroundColor: "white",
  color: "#000",
  fontFamily: "Roboto, Helvetica, Arial, sans-serif",
  fontSize: "11px",
  lineHeight: 1.3,
  boxShadow: "0 0 10px rgba(0,0,0,0.1)",
  "& *": { printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" },
  "& table": { width: "100%", borderCollapse: "collapse" },
  "& .page > thead td, & .page > tfoot td": { height: PAGE_MARGIN, p: 0 },
  "& .page > tbody > tr > td": { px: PAGE_MARGIN, py: 0 },
  "@media print": { width: "100%", boxShadow: "none" },
};

// An A4 form with its Print button. Only the form is printed. `sx` styles the form.
const PrintPage = ({ sx, children }) => (
  <Box sx={{ p: 2, backgroundColor: "#f5f5f5" }}>
    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
      <Button
        variant="contained"
        startIcon={<PrintIcon />}
        onClick={() => window.print()}
        sx={{
          backgroundColor: NAVY,
          "&:hover": { backgroundColor: "rgb(25, 45, 84)" },
        }}>
        Print
      </Button>
    </Box>
    <Box id="print-content" sx={{ ...pageSx, ...sx }}>
      <table className="page">
        <thead>
          <tr>
            <td />
          </tr>
        </thead>
        <tfoot>
          <tr>
            <td />
          </tr>
        </tfoot>
        <tbody>
          <tr>
            <td>{children}</td>
          </tr>
        </tbody>
      </table>
    </Box>
    <style>{PRINT_CSS}</style>
  </Box>
);

PrintPage.propTypes = { sx: PropTypes.object, children: PropTypes.node };

export default PrintPage;
