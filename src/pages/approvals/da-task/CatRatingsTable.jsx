import { Fragment } from "react";
import { Box, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";

const LINE = "1px solid #eef0f3";

// By rating value: 3 Exceeds, 2 Meets, 1 Needs Improvement. Only Needs Improvement is red.
const MARK_COLORS = { 3: "#4c8c5a", 2: "#6b7f9e", 1: "#c0574f" };

// Concern 18 (B38): "2 � Meets Expectations", the same item's CAT 1 rating.
const getCatOneText = (rating) =>
  rating
    ? [rating.value, rating.label]
        .filter((value) => value != null && value !== "")
        .join(" � ")
    : "�";

// CAT answers, one column per rating; the headings stay visible while scrolling.
// `showCatOne` adds a read-only CAT 1 column (CAT 2 only).
const CatRatingsTable = ({ sections, ratingScale, showCatOne = false }) => {
  const columns = {
    display: "grid",
    gridTemplateColumns: `minmax(0, 1fr)${showCatOne ? " 120px" : ""} repeat(${ratingScale.length}, minmax(0, 94px))`,
  };

  const renderItem = (item, depth = 0) => (
    <Fragment key={item.id}>
      {item.is_rateable ? (
        <Box
          sx={{
            ...columns,
            borderBottom: LINE,
            "&:hover": { backgroundColor: "#f3f6fa" },
          }}>
          <Typography
            sx={{
              fontSize: "13.5px",
              lineHeight: 1.45,
              color: "#1f2937",
              py: 1,
              pr: 1,
              pl: 1 + depth * 2,
            }}>
            {item.text}
          </Typography>
          {showCatOne && (
            <Typography
              sx={{
                fontSize: "12px",
                lineHeight: 1.35,
                color: item.cat1_rating ? "#4b5563" : "#9ca3af",
                textAlign: "center",
                alignSelf: "center",
                px: 0.5,
              }}>
              {getCatOneText(item.cat1_rating)}
            </Typography>
          )}
          {ratingScale.map((rating) => (
            <Box
              key={rating.id}
              sx={{
                display: "grid",
                placeItems: "center",
                borderLeft: LINE,
                backgroundColor: "#fafbfc",
              }}>
              {rating.id === item.rating_id && (
                <CheckIcon
                  titleAccess={rating.label}
                  sx={{
                    fontSize: "20px",
                    p: "3px",
                    borderRadius: "50%",
                    color: "white",
                    backgroundColor: MARK_COLORS[rating.value] ?? "#6b7280",
                  }}
                />
              )}
            </Box>
          ))}
        </Box>
      ) : (
        <Typography
          sx={{
            fontSize: "13px",
            fontWeight: 700,
            pt: 1.5,
            pb: 0.5,
            pr: 1,
            pl: 1 + depth * 2,
          }}>
          {item.text}
        </Typography>
      )}
      {item.children?.map((child) => renderItem(child, depth + 1))}
    </Fragment>
  );

  return sections.map((section) => (
    <Box key={section.id} sx={{ mb: 3 }}>
      <Box
        sx={{
          ...columns,
          alignItems: "end",
          position: "sticky",
          top: 0,
          zIndex: 1,
          pt: 1,
          pb: 1,
          backgroundColor: "white",
          borderBottom: "2px solid #d5dae3",
        }}>
        <Typography
          sx={{ fontSize: "13px", fontWeight: 700, color: "var(--accent-on-bg)", px: 1 }}>
          {section.title}
        </Typography>
        {showCatOne && (
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#4b5563",
              textAlign: "center",
              px: 0.5,
            }}>
            CAT 1
          </Typography>
        )}
        {ratingScale.map((rating) => (
          <Typography
            key={rating.id}
            sx={{
              fontSize: "12px",
              fontWeight: 600,
              lineHeight: 1.25,
              color: "#4b5563",
              textAlign: "center",
              px: 0.5,
            }}>
            {rating.label}
          </Typography>
        ))}
      </Box>
      {section.items.map((item) => renderItem(item))}
    </Box>
  ));
};

export default CatRatingsTable;
