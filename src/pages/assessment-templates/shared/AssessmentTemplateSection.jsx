import { memo, useRef } from "react";
import {
  Box,
  Button,
  Collapse,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  countRows,
  hasNoWeight,
  isItemMissingText,
  isTitleMissing,
  moveRow,
  newChild,
  newItem,
} from "./assessmentTemplateUtils";

const NAVY = "rgb(33, 61, 112)";

// Reads like text; the border shows on hover, while typing, or when the text is missing.
const inputSx = (hasError) => ({
  flex: 1,
  minWidth: 0,
  px: 1,
  py: "5px",
  borderRadius: "4px",
  border: `1px solid ${hasError ? "#d32f2f" : "transparent"}`,
  "&:hover": { borderColor: hasError ? "#d32f2f" : "#c4c8d0" },
  "&.Mui-focused": { borderColor: hasError ? "#d32f2f" : NAVY },
});

const linkButtonSx = {
  color: "var(--accent-on-bg)",
  fontWeight: 600,
  fontSize: "0.7813rem",
  textTransform: "none",
  whiteSpace: "nowrap",
  flexShrink: 0,
};

const deleteButtonSx = {
  flexShrink: 0,
  color: "#9aa0aa",
  "&:hover": { color: "#d32f2f", backgroundColor: "#fdecea" },
};

const ReadOnlyItems = ({ items }) =>
  items.length === 0 ? (
    <Typography sx={{ fontSize: "0.8438rem", color: "#6b7280", py: 1 }}>
      No items
    </Typography>
  ) : (
    items.map((item) => (
      <Box
        key={item.key}
        sx={{
          py: 1,
          overflowWrap: "anywhere",
          "& + &": { borderTop: "1px solid #f0f1f4" },
        }}>
        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
          {item.text}
        </Typography>
        {item.children.map((child) => (
          <Typography
            key={child.key}
            sx={{ fontSize: "0.8438rem", color: "#374151", pl: 2.5, pt: 0.5 }}>
            {child.text}
          </Typography>
        ))}
      </Box>
    ))
  );

const AssessmentTemplateSection = ({
  section,
  readOnly,
  disabled,
  showErrors,
  countBy,
  childLabel,
  titleSetsWeight,
  onChange,
  onRemove,
}) => {
  const dragged = useRef(null);

  const update = (getSection) => onChange(section.key, getSection);
  const updateItems = (getItems) =>
    update((prev) => ({ ...prev, items: getItems(prev.items) }));
  const updateChildren = (itemKey, getChildren) =>
    updateItems((items) =>
      items.map((item) =>
        item.key === itemKey
          ? { ...item, children: getChildren(item.children) }
          : item,
      ),
    );
  const toggle = () => update((prev) => ({ ...prev, isOpen: !prev.isOpen }));

  // `list` names the list the row is in (the section's items, or one item's sub-items): rows only move inside it.
  // `updateRows` changes that list.
  const renderRow = ({
    row,
    index,
    list,
    label,
    updateRows,
    createRow,
    isChild = false,
    hasError = false,
    action = null,
  }) => (
    <Box
      key={row.key}
      onDragOver={(event) => {
        if (dragged.current?.list === list) event.preventDefault();
      }}
      onDrop={(event) => {
        if (dragged.current?.list !== list) return;
        event.preventDefault();
        const from = dragged.current.index;
        dragged.current = null;
        updateRows((rows) => moveRow(rows, from, index));
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        ml: isChild ? 4 : 0,
      }}>
      <Box
        draggable={!disabled}
        title="Drag to reorder"
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", ""); // Firefox needs data to start a drag
          dragged.current = { list, index };
        }}
        onDragEnd={() => {
          dragged.current = null;
        }}
        sx={{ display: "flex", cursor: "grab", color: "#b4bac5" }}>
        <DragIndicatorIcon sx={{ fontSize: "1.125rem" }} />
      </Box>
      <InputBase
        multiline
        autoFocus={row.isNew}
        value={row.text}
        disabled={disabled}
        placeholder={label}
        inputProps={{ "aria-label": label }}
        onChange={(event) => {
          const text = event.target.value;
          updateRows((rows) =>
            rows.map((other) =>
              other.key === row.key ? { ...other, text } : other,
            ),
          );
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (!row.text.trim()) return;
          const added = createRow();
          updateRows((rows) => [
            ...rows.slice(0, index + 1),
            added,
            ...rows.slice(index + 1),
          ]);
        }}
        sx={{
          ...inputSx(hasError),
          fontSize: isChild ? "0.8438rem" : "0.875rem",
          fontWeight: isChild ? 400 : 600,
        }}
      />
      {action}
      <IconButton
        size="small"
        disabled={disabled}
        aria-label={`Remove ${label.toLowerCase()}`}
        onClick={() =>
          updateRows((rows) => rows.filter((other) => other.key !== row.key))
        }
        sx={deleteButtonSx}>
        <DeleteOutlineIcon sx={{ fontSize: "1.125rem" }} />
      </IconButton>
    </Box>
  );

  const renderItem = (item, index) => [
    renderRow({
      row: item,
      index,
      list: "items",
      label: "Item",
      updateRows: updateItems,
      createRow: newItem,
      hasError: showErrors && isItemMissingText(item),
      action: (
        <Button
          size="small"
          disabled={disabled}
          onClick={() => {
            const added = newChild();
            updateChildren(item.key, (children) => [...children, added]);
          }}
          sx={linkButtonSx}>
          + {childLabel}
        </Button>
      ),
    }),
    ...item.children.map((child, childIndex) =>
      renderRow({
        row: child,
        index: childIndex,
        list: item.key,
        label: childLabel,
        updateRows: (getRows) => updateChildren(item.key, getRows),
        createRow: newChild,
        isChild: true,
      }),
    ),
  ];

  return (
    <Box
      sx={{
        backgroundColor: "var(--bg-paper)",
        border: "1px solid #d9dde5",
        borderRadius: "8px",
        mt: 1.5,
      }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, p: 1 }}>
        <IconButton
          size="small"
          onClick={toggle}
          aria-label={section.isOpen ? "Close section" : "Open section"}
          aria-expanded={section.isOpen}>
          <ExpandMoreIcon
            sx={{
              transition: "transform 0.2s",
              transform: section.isOpen ? "none" : "rotate(-90deg)",
            }}
          />
        </IconButton>
        {readOnly ? (
          <Typography
            onClick={toggle}
            sx={{
              flex: 1,
              minWidth: 0,
              cursor: "pointer",
              color: "var(--accent-on-bg)",
              fontWeight: 700,
              fontSize: "0.9063rem",
              overflowWrap: "anywhere",
            }}>
            {section.title}
          </Typography>
        ) : (
          <InputBase
            autoFocus={section.isNew}
            value={section.title}
            disabled={disabled}
            placeholder="Section title"
            inputProps={{ "aria-label": "Section title" }}
            onChange={(event) => {
              const title = event.target.value;
              update((prev) => ({ ...prev, title }));
            }}
            sx={{
              ...inputSx(showErrors && isTitleMissing(section)),
              color: "var(--accent-on-bg)",
              fontWeight: 700,
              fontSize: "0.9063rem",
            }}
          />
        )}
        <Typography
          sx={{
            fontSize: "0.75rem",
            color: "#6b7280",
            whiteSpace: "nowrap",
            px: 1,
          }}>
          {countRows(section, countBy)} to rate
        </Typography>
        {!readOnly && (
          <IconButton
            size="small"
            disabled={disabled}
            aria-label="Remove section"
            onClick={() => onRemove(section.key)}
            sx={deleteButtonSx}>
            <DeleteOutlineIcon sx={{ fontSize: "1.125rem" }} />
          </IconButton>
        )}
      </Box>

      {titleSetsWeight && hasNoWeight(section) && (
        <Typography
          sx={{ fontSize: "0.7813rem", color: "#8a6100", px: 2, pb: 1, pl: 6.5 }}>
          This section will score 0%. Its title needs &quot;PART A&quot;,
          &quot;PART B&quot; or &quot;PART C&quot; in capital letters.
        </Typography>
      )}

      <Collapse in={section.isOpen}>
        <Box sx={{ borderTop: "1px solid #e5e7eb", px: 1.5, py: 1 }}>
          {readOnly ? (
            <ReadOnlyItems items={section.items} />
          ) : (
            <>
              {section.items.map(renderItem)}
              <Button
                size="small"
                startIcon={<AddIcon />}
                disabled={disabled}
                onClick={() => {
                  const added = newItem();
                  updateItems((items) => [...items, added]);
                }}
                sx={linkButtonSx}>
                Add item
              </Button>
            </>
          )}
        </Box>
      </Collapse>
    </Box>
  );
};

export default memo(AssessmentTemplateSection);
