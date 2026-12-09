import PropTypes from "prop-types";
import { Box, Skeleton, TableCell, TableRow } from "@mui/material";

// Shared loading skeletons (Aurora Store style). The shimmer color follows
// the palette and dark mode through the MuiSkeleton override in
// styles/MuiTheme.jsx, so these need no colors of their own.

// Varied widths so rows don't look like a grid of identical bars.
const WIDTHS = ["72%", "58%", "84%", "64%", "76%", "52%", "68%"];

/** Placeholder rows for a table body. `columns` = number of columns. */
export const TableSkeletonRows = ({ columns = 4, rows = 6 }) => {
  const count = Math.max(1, Number(columns) || 1);
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <TableRow key={`sk-${r}`} className="skeleton-row">
          {Array.from({ length: count }).map((__, c) => {
            const isFirst = c === 0 && count > 2;
            const isLast = c === count - 1 && count > 2;
            return (
              <TableCell key={c}>
                {isFirst ? (
                  <Skeleton variant="text" width={36} height={22} />
                ) : isLast ? (
                  <Skeleton
                    variant="rounded"
                    width={72}
                    height={22}
                    sx={{ borderRadius: "999px" }}
                  />
                ) : (
                  <Skeleton
                    variant="text"
                    width={WIDTHS[(r + c) % WIDTHS.length]}
                    height={22}
                  />
                )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
};

TableSkeletonRows.propTypes = {
  columns: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  rows: PropTypes.number,
};

/** Placeholder for a dialog or form: section labels and field boxes. */
export const FormSkeleton = ({ fields = 4, sections = 1, footer = false }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      gap: 1.5,
      py: 0.5,
      width: "100%",
      alignSelf: "stretch",
    }}
    aria-busy="true"
    aria-label="Loading">
    {Array.from({ length: sections }).map((_, s) => (
      <Box
        key={s}
        sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 1 }}>
        <Skeleton variant="text" width={120} height={18} />
        {Array.from({ length: fields }).map((__, f) => (
          <Skeleton
            key={f}
            variant="rounded"
            height={44}
            sx={{ borderRadius: "8px" }}
          />
        ))}
      </Box>
    ))}
    {footer && (
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.25 }}>
        <Skeleton variant="rounded" width={90} height={36} />
        <Skeleton variant="rounded" width={100} height={36} />
      </Box>
    )}
  </Box>
);

FormSkeleton.propTypes = {
  fields: PropTypes.number,
  sections: PropTypes.number,
  footer: PropTypes.bool,
};

/** Placeholder for read-only details: label/value pairs in a grid. */
export const DetailsSkeleton = ({ items = 6, columns = 2 }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: { xs: "1fr", sm: `repeat(${columns}, 1fr)` },
      gap: 2,
      py: 1,
    }}
    aria-busy="true"
    aria-label="Loading">
    {Array.from({ length: items }).map((_, i) => (
      <Box key={i}>
        <Skeleton variant="text" width="40%" height={16} />
        <Skeleton
          variant="text"
          width={WIDTHS[i % WIDTHS.length]}
          height={24}
        />
      </Box>
    ))}
  </Box>
);

DetailsSkeleton.propTypes = {
  items: PropTypes.number,
  columns: PropTypes.number,
};

/** Placeholder for a file/image preview area. */
export const PreviewSkeleton = ({ height = 420 }) => (
  <Box sx={{ width: "100%", py: 1 }} aria-busy="true" aria-label="Loading">
    <Skeleton
      variant="rounded"
      width="100%"
      height={height}
      sx={{ borderRadius: "10px" }}
    />
  </Box>
);

PreviewSkeleton.propTypes = {
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

/** A few lines of text, for small inline sections. */
export const LinesSkeleton = ({ lines = 3 }) => (
  <Box sx={{ py: 1 }} aria-busy="true" aria-label="Loading">
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton
        key={i}
        variant="text"
        width={WIDTHS[i % WIDTHS.length]}
        height={22}
      />
    ))}
  </Box>
);

LinesSkeleton.propTypes = { lines: PropTypes.number };
