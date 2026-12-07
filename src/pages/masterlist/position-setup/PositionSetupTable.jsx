import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
  Chip,
  Box,
  Typography,
  useTheme,
} from "@mui/material";
import NoDataFound from "../../../pages/NoDataFound";
import { styles } from "../../forms/manpowerform/formSubmissionStyles";
import {
  formatDate,
  getErrorMessage,
  getPersonName,
  SETUP_STATUS_CHIP,
} from "./positionSetupUtils";

const columns = [
  { id: "year", label: "YEAR", width: styles.columnStyles.id },
  {
    id: "status",
    label: "STATUS",
    align: "center",
    width: styles.columnStyles.status,
  },
  {
    id: "positions",
    label: "POSITIONS",
    align: "right",
    width: styles.columnStyles.status,
  },
  {
    id: "headcount",
    label: "HEADCOUNT",
    align: "right",
    width: styles.columnStyles.status,
  },
  {
    id: "created_by",
    label: "CREATED BY",
    width: styles.columnStyles.formName,
  },
  {
    id: "finalized_by",
    label: "FINALIZED BY",
    width: styles.columnStyles.formName,
    hideOnMobile: true,
  },
  { id: "applied_by", label: "APPLIED BY", width: styles.columnStyles.formName },
];

const PositionSetupTable = ({
  setupList,
  isLoadingState,
  error,
  isMobile,
  handleRowClick,
}) => {
  const theme = useTheme();

  const visibleColumns = isMobile
    ? columns.filter((column) => !column.hideOnMobile)
    : columns;

  const renderStatusChip = (status) => {
    const key = String(status || "").toUpperCase();
    const colors = SETUP_STATUS_CHIP[key] || SETUP_STATUS_CHIP.DRAFT;
    return (
      <Chip
        label={key || "—"}
        size="small"
        sx={{
          ...colors,
          fontWeight: 700,
          fontSize: "0.6875rem",
          height: "22px",
          borderRadius: "11px",
          "& .MuiChip-label": { padding: "0 10px" },
        }}
      />
    );
  };

  const renderPerson = (person, date) => {
    const name = getPersonName(person);
    if (!name) return "—";
    return (
      <Box sx={{ display: "flex", flexDirection: "column" }}>
        <span style={styles.cellContentStyles}>{name}</span>
        {formatDate(date) && (
          <Typography
            sx={{ fontSize: "0.6875rem", color: "text.secondary", mt: 0.25 }}>
            {formatDate(date)}
          </Typography>
        )}
      </Box>
    );
  };

  const renderCell = (column, setup) => {
    switch (column.id) {
      case "year":
        return <span style={styles.cellContentStyles}>{setup.year}</span>;

      case "status":
        return renderStatusChip(setup.status);

      case "positions":
        return setup.items_count ?? setup.positions_count ?? 0;

      case "headcount":
        return setup.headcount_total ?? 0;

      case "created_by":
        return renderPerson(setup.created_by, setup.created_at);

      case "finalized_by":
        return renderPerson(setup.finalized_by, setup.finalized_at);

      case "applied_by":
        return renderPerson(setup.applied_by, setup.applied_at);

      default:
        return null;
    }
  };

  const emptyRowSx = {
    borderBottom: "none",
    "&:hover": {
      backgroundColor: "transparent !important",
      cursor: "default !important",
    },
  };

  const emptyCellSx = {
    ...styles.noDataContainer,
    borderBottom: "none",
    "&:hover": {
      backgroundColor: "transparent !important",
    },
  };

  return (
    <TableContainer
      sx={{
        ...styles.tableContainerStyles,
        backgroundColor: "var(--bg-paper)",
      }}>
      <Table stickyHeader sx={{ minWidth: isMobile ? 700 : 1000 }}>
        <TableHead>
          <TableRow>
            {visibleColumns.map((column) => (
              <TableCell
                key={column.id}
                align={column.align || "left"}
                sx={{
                  ...column.width,
                  borderBottom: "none",
                }}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {isLoadingState ? (
            [...Array(5)].map((_, index) => (
              <TableRow key={index}>
                {visibleColumns.map((column) => (
                  <TableCell key={column.id} align={column.align || "left"}>
                    {column.id === "status" ? (
                      <Skeleton
                        animation="wave"
                        variant="rounded"
                        width={70}
                        height={22}
                        sx={{ margin: "0 auto" }}
                      />
                    ) : (
                      <Skeleton animation="wave" height={30} />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : error ? (
            <TableRow sx={emptyRowSx}>
              <TableCell
                colSpan={visibleColumns.length}
                align="center"
                sx={emptyCellSx}>
                <NoDataFound
                  message="Error loading data"
                  subMessage={getErrorMessage(error, "Unknown error")}
                />
              </TableCell>
            </TableRow>
          ) : setupList.length > 0 ? (
            setupList.map((setup) => (
              <TableRow
                key={setup.id ?? setup.year}
                onClick={() => handleRowClick(setup)}
                sx={styles.tableRowHover(theme)}>
                {visibleColumns.map((column) => (
                  <TableCell
                    key={column.id}
                    align={column.align || "left"}
                    sx={{ fontWeight: 400 }}>
                    {renderCell(column, setup)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow sx={emptyRowSx}>
              <TableCell
                colSpan={visibleColumns.length}
                align="center"
                sx={emptyCellSx}>
                <NoDataFound message="" subMessage="No position setups yet" />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default PositionSetupTable;
