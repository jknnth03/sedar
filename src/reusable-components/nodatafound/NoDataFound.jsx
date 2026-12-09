import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import "./NoDataFound.scss";

// Empty-state shown inside tables. Drawn with theme colors, so it fits
// light mode, dark mode and every palette. It stays centered in the
// visible part of a table that scrolls sideways.
const EmptyIllustration = () => (
  <svg
    className="no-data__art"
    viewBox="0 0 200 150"
    role="img"
    aria-hidden="true">
    {/* soft backdrop */}
    <ellipse className="no-data__shadow" cx="100" cy="132" rx="70" ry="8" />
    <circle className="no-data__glow" cx="100" cy="70" r="58" />

    {/* back sheet */}
    <rect
      className="no-data__sheet no-data__sheet--back"
      x="62"
      y="22"
      width="62"
      height="78"
      rx="8"
      transform="rotate(-8 93 61)"
    />

    {/* front sheet */}
    <rect
      className="no-data__sheet"
      x="72"
      y="26"
      width="62"
      height="80"
      rx="8"
    />
    <rect
      className="no-data__line no-data__line--accent"
      x="82"
      y="38"
      width="28"
      height="6"
      rx="3"
    />
    <rect
      className="no-data__line"
      x="82"
      y="52"
      width="42"
      height="5"
      rx="2.5"
    />
    <rect
      className="no-data__line"
      x="82"
      y="63"
      width="36"
      height="5"
      rx="2.5"
    />
    <rect
      className="no-data__line"
      x="82"
      y="74"
      width="40"
      height="5"
      rx="2.5"
    />
    <rect
      className="no-data__line"
      x="82"
      y="85"
      width="24"
      height="5"
      rx="2.5"
    />

    {/* magnifier */}
    <g className="no-data__lens">
      <circle className="no-data__lens-glass" cx="134" cy="92" r="17" />
      <circle className="no-data__lens-ring" cx="134" cy="92" r="17" />
      <line
        className="no-data__lens-handle"
        x1="146.5"
        y1="104.5"
        x2="160"
        y2="118"
      />
      <path className="no-data__lens-x" d="M127 85 L141 99 M141 85 L127 99" />
    </g>

    {/* sparkles */}
    <circle
      className="no-data__dot no-data__dot--orange"
      cx="52"
      cy="40"
      r="3"
    />
    <circle className="no-data__dot" cx="152" cy="34" r="2.5" />
    <circle className="no-data__dot" cx="44" cy="96" r="2" />
    <circle
      className="no-data__dot no-data__dot--orange"
      cx="166"
      cy="70"
      r="2"
    />
  </svg>
);

const NoDataFound = ({ message = "", subMessage = "" }) => (
  <Box className="no-data">
    <EmptyIllustration />
    <Typography component="p" className="no-data__title">
      {message || "No data found"}
    </Typography>
    <Typography component="p" className="no-data__text">
      {subMessage || "There's nothing to show here yet."}
    </Typography>
  </Box>
);

NoDataFound.propTypes = {
  message: PropTypes.string,
  subMessage: PropTypes.string,
  // Kept so existing callers still work; the illustration is always shown.
  useIcon: PropTypes.bool,
};

export default NoDataFound;
