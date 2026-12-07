import React from "react";
import { Box, TablePagination } from "@mui/material";

const CustomTablePagination = ({
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 25, 50, 100],
  sx,
  ...otherProps
}) => {
  return (
    <Box
      sx={{
        borderTop: "1px solid var(--border-color)",
        backgroundColor: "var(--bg-subtle)",
        flexShrink: 0,
        display: "flex",
        justifyContent: "flex-end",
        "& .MuiTablePagination-root": {
          color: "var(--accent-on-bg)",
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
            {
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "var(--accent-on-bg)",
            },
          "& .MuiTablePagination-select": {
            fontSize: "0.875rem",
            color: "var(--accent-on-bg)",
          },
          "& .MuiSelect-icon": {
            color: "var(--text-muted)",
          },
          "& .MuiIconButton-root": {
            color: "var(--accent-on-bg)",
            "&:hover": {
              backgroundColor: "color-mix(in srgb, var(--palette-primary) 4%, transparent)",
            },
            "&.Mui-disabled": {
              color: "#ccc",
            },
          },
        },
        ...sx,
      }}>
      <TablePagination
        rowsPerPageOptions={rowsPerPageOptions}
        component="div"
        count={count}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        {...otherProps}
      />
    </Box>
  );
};

export default CustomTablePagination;
