import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Box, Button, Dialog } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  DETAIL_BODY_SX,
  DETAIL_FOOTER_SX,
  DETAIL_PAPER_SX,
  DetailHeader,
  NAVY,
} from "../detail/DetailParts";

// Same input look as the other dialogs: small, 8px corners.
const DATE_FIELD_PROPS = {
  fullWidth: true,
  size: "small",
  sx: {
    "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root": {
      borderRadius: "8px",
    },
  },
};

/**
 * Date range filter for lists, in the shared dialog style (STYLE.md section 3):
 * the shared header with ✕, two date fields, and a footer bar with Clear dates on the
 * left, a plain Cancel and a filled navy Apply on the right.
 *
 * `styles` is still accepted so the pages that pass their own styles keep working, but
 * it is no longer used: every list shows the same dialog.
 */
const DateFilterDialog = ({
  open,
  onClose,
  dateFilters,
  onDateFiltersChange,
  title = "By date",
  maxDate = new Date(),
  minDate = null,
}) => {
  const [tempStartDate, setTempStartDate] = useState(dateFilters.startDate);
  const [tempEndDate, setTempEndDate] = useState(dateFilters.endDate);

  useEffect(() => {
    setTempStartDate(dateFilters.startDate);
    setTempEndDate(dateFilters.endDate);
  }, [dateFilters, open]);

  const handleApply = () => {
    onDateFiltersChange({
      startDate: tempStartDate,
      endDate: tempEndDate,
    });
    onClose();
  };

  const handleClear = () => {
    setTempStartDate(null);
    setTempEndDate(null);
  };

  const hasDates = Boolean(tempStartDate || tempEndDate);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      // DETAIL_PAPER_SX sets maxWidth 1200px (for detail windows); a filter stays narrow.
      PaperProps={{ sx: { ...DETAIL_PAPER_SX, maxWidth: "420px" } }}
    >
      <DetailHeader formType="Filter" title={title} onClose={onClose} />

      <Box sx={DETAIL_BODY_SX}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <DatePicker
            label="Start Date"
            value={tempStartDate}
            onChange={(newValue) => setTempStartDate(newValue)}
            maxDate={tempEndDate || maxDate}
            minDate={minDate || undefined}
            slotProps={{ textField: DATE_FIELD_PROPS }}
          />
          <DatePicker
            label="End Date"
            value={tempEndDate}
            onChange={(newValue) => setTempEndDate(newValue)}
            minDate={tempStartDate || minDate || undefined}
            maxDate={maxDate}
            slotProps={{ textField: DATE_FIELD_PROPS }}
          />
        </Box>
      </Box>

      <Box sx={DETAIL_FOOTER_SX}>
        <Button
          onClick={handleClear}
          disabled={!hasDates}
          sx={{
            color: "var(--accent-on-bg)",
            fontWeight: 600,
            height: "40px",
            px: 1,
            mr: "auto",
          }}
        >
          Clear dates
        </Button>
        <Button
          onClick={onClose}
          sx={{ color: "#4b5563", fontWeight: 600, height: "40px", px: 2 }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleApply}
          variant="contained"
          sx={{
            height: "40px",
            fontSize: "14px",
            fontWeight: 600,
            borderRadius: 1,
            px: 3,
            backgroundColor: NAVY,
            color: "white",
            boxShadow: "none",
            "&:hover": { backgroundColor: "rgb(25, 45, 84)" },
          }}
        >
          Apply
        </Button>
      </Box>
    </Dialog>
  );
};

DateFilterDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  dateFilters: PropTypes.shape({
    startDate: PropTypes.any,
    endDate: PropTypes.any,
  }).isRequired,
  onDateFiltersChange: PropTypes.func.isRequired,
  styles: PropTypes.object,
  title: PropTypes.string,
  maxDate: PropTypes.any,
  minDate: PropTypes.any,
};

export default DateFilterDialog;
