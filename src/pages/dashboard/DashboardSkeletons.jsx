import PropTypes from "prop-types";
import { Box, Skeleton } from "@mui/material";
import { BORDER, CARD_GRID, TILE_GRID } from "./dashboardStyles";

const BOX = { backgroundColor: "var(--bg-paper)", border: BORDER, borderRadius: "8px" };

const times = (count, render) =>
  Array.from({ length: count }, (_, index) => render(index));

const CardSkeleton = ({ children }) => (
  <Box sx={BOX}>
    <Box sx={{ px: 2, py: 1.5, borderBottom: BORDER }}>
      <Skeleton width={160} sx={{ fontSize: "0.875rem" }} />
    </Box>
    {children}
  </Box>
);

export const ActionSkeleton = ({ tiles }) => (
  <>
    <Box sx={{ ...TILE_GRID, mb: 1.5 }}>
      {times(tiles, (index) => (
        <Box
          key={index}
          sx={{
            ...BOX,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            p: 1.5,
          }}>
          <Skeleton variant="rounded" width={32} height={32} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width={32} sx={{ fontSize: "1.5rem" }} />
            <Skeleton width="70%" sx={{ fontSize: "0.8125rem" }} />
          </Box>
        </Box>
      ))}
    </Box>
    <CardSkeleton>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        }}>
        {times(4, (index) => (
          <Box key={index} sx={{ px: 2, py: 1 }}>
            <Skeleton width="50%" sx={{ fontSize: "0.875rem" }} />
          </Box>
        ))}
      </Box>
    </CardSkeleton>
  </>
);

export const CompanySkeleton = () => (
  <>
    <Box sx={{ ...TILE_GRID, mb: 1.5 }}>
      {times(4, (index) => (
        <Box key={index} sx={{ ...BOX, px: 2, py: 1.5 }}>
          <Skeleton width="60%" sx={{ fontSize: "0.8125rem" }} />
          <Skeleton width={56} sx={{ fontSize: "1.75rem" }} />
          <Skeleton width="45%" sx={{ fontSize: "0.75rem" }} />
        </Box>
      ))}
    </Box>
    <Box sx={CARD_GRID}>
      {times(4, (index) => (
        <CardSkeleton key={index}>
          <Skeleton variant="rounded" height={210} sx={{ m: 2 }} />
        </CardSkeleton>
      ))}
    </Box>
  </>
);

CardSkeleton.propTypes = { children: PropTypes.node };
ActionSkeleton.propTypes = { tiles: PropTypes.number };
