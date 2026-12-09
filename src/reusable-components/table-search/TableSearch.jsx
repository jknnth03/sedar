import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Tooltip from "@mui/material/Tooltip";
import Badge from "@mui/material/Badge";
import CircularProgress from "@mui/material/CircularProgress";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import FilterListIcon from "@mui/icons-material/FilterList";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import "./TableSearch.scss";

/**
 * Search field for the page header (Aurora Store style). Always open by
 * default; with alwaysOpen={false} it collapses to an icon until clicked.
 */
export const TableSearchField = ({
  value,
  onChange,
  placeholder = "Search...",
  isLoading = false,
  disabled = false,
  alwaysOpen = true,
}) => {
  const [open, setOpen] = useState(alwaysOpen || !!value);
  const inputRef = useRef(null);
  const expanded = alwaysOpen || open || !!value;

  useEffect(() => {
    if (value) setOpen(true);
  }, [value]);

  const handleOpen = () => {
    if (disabled) return;
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <div
      className={`tsearch${expanded ? " tsearch--open" : ""}${disabled ? " tsearch--disabled" : ""}`}
      onClick={expanded ? undefined : handleOpen}>
      <span className="tsearch__icon">
        {isLoading ? (
          <CircularProgress size={14} thickness={5} color="inherit" />
        ) : (
          <SearchIcon />
        )}
      </span>
      <input
        ref={inputRef}
        className="tsearch__input"
        value={value ?? ""}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => !value && !alwaysOpen && setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onChange("");
            if (!alwaysOpen) setOpen(false);
            e.currentTarget.blur();
          }
        }}
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          className="tsearch__clear"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
          aria-label="Clear search">
          <CloseIcon />
        </button>
      )}
    </div>
  );
};

TableSearchField.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  isLoading: PropTypes.bool,
  disabled: PropTypes.bool,
  alwaysOpen: PropTypes.bool,
};

/** Archived toggle: translucent on the header, red while active. */
export const ArchivedButton = ({
  active,
  onToggle,
  disabled = false,
  label = "Archived",
}) => (
  <Tooltip title={active ? "Showing archived" : "Show archived"}>
    <span>
      <button
        type="button"
        className={`thbtn${active ? " thbtn--danger" : ""}`}
        onClick={() => onToggle(!active)}
        disabled={disabled}>
        <ArchiveOutlinedIcon />
        <span className="thbtn__label">{label}</span>
      </button>
    </span>
  </Tooltip>
);

ArchivedButton.propTypes = {
  active: PropTypes.bool,
  onToggle: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  label: PropTypes.string,
};

/** Filter button; turns green with a count badge when filters are applied. */
export const TableFilterButton = ({
  onClick,
  count = 0,
  active = false,
  disabled = false,
  label = "Filter",
  icon = <FilterListIcon />,
  tooltip,
}) => (
  <Tooltip
    title={
      tooltip ||
      (count ? `${count} filter${count > 1 ? "s" : ""} applied` : "Filter")
    }>
    <span>
      <button
        type="button"
        className={`thbtn${count || active ? " thbtn--active" : ""}`}
        onClick={onClick}
        disabled={disabled}>
        <Badge
          badgeContent={count}
          color="secondary"
          invisible={!count}
          sx={{
            "& .MuiBadge-badge": { fontSize: 9, height: 15, minWidth: 15 },
          }}>
          {icon}
        </Badge>
        <span className="thbtn__label">{label}</span>
      </button>
    </span>
  </Tooltip>
);

TableFilterButton.propTypes = {
  onClick: PropTypes.func,
  count: PropTypes.number,
  active: PropTypes.bool,
  disabled: PropTypes.bool,
  label: PropTypes.node,
  icon: PropTypes.node,
  tooltip: PropTypes.node,
};

/** Small select that matches the header controls. */
export const TableDropdownField = ({
  value,
  onChange,
  options,
  disabled = false,
  ariaLabel,
}) => (
  <select
    className="tselect"
    value={value}
    disabled={disabled}
    aria-label={ariaLabel}
    onChange={(e) => onChange(e.target.value)}>
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);

TableDropdownField.propTypes = {
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.node,
    }),
  ).isRequired,
  disabled: PropTypes.bool,
  ariaLabel: PropTypes.string,
};

const fmtDate = (value, withYear) => {
  if (!value) return "";
  const d = new Date(value?.toDate ? value.toDate() : value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    ...(withYear && { year: "numeric" }),
  });
};

/** "Jan 05 - Feb 10", "From Jan 05, 2026", "Until ..." or "" */
export const dateRangeLabel = (dateFilters) => {
  if (!dateFilters) return "";
  const start = dateFilters.startDate ?? dateFilters.start_date;
  const end = dateFilters.endDate ?? dateFilters.end_date;
  if (start && end) return `${fmtDate(start)} - ${fmtDate(end)}`;
  if (start) return `From ${fmtDate(start, true)}`;
  if (end) return `Until ${fmtDate(end, true)}`;
  return "";
};

/**
 * The page search bar: replaces the CustomSearchBar copy that each page had.
 * Takes the same props those copies took:
 *   - showArchived + setShowArchived → Archived toggle (red when on)
 *   - dateFilters + onFilterClick    → date filter button showing the range
 *   - onFilterClick/onOpenFilter + activeFilterCount → filter button + badge
 * Colors follow where it sits (navy header or a light card).
 */
export const SearchBar = ({
  searchQuery,
  setSearchQuery,
  showArchived,
  setShowArchived,
  isLoading = false,
  dateFilters,
  onFilterClick,
  onOpenFilter,
  activeFilterCount,
  placeholder = "Search...",
  children,
}) => {
  const openFilter = onFilterClick || onOpenFilter;
  const rangeLabel = dateRangeLabel(dateFilters);

  return (
    <div className="tsearchbar">
      {children}
      {setShowArchived && (
        <ArchivedButton
          active={!!showArchived}
          onToggle={setShowArchived}
          disabled={isLoading}
        />
      )}
      {openFilter &&
        (dateFilters ? (
          <TableFilterButton
            onClick={openFilter}
            disabled={isLoading}
            icon={<CalendarTodayIcon />}
            label={rangeLabel || "Filter"}
            active={!!rangeLabel}
            tooltip="Filter by date range"
          />
        ) : (
          <TableFilterButton
            onClick={openFilter}
            disabled={isLoading}
            count={activeFilterCount || 0}
          />
        ))}
      <TableSearchField
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder={placeholder}
        isLoading={isLoading}
      />
    </div>
  );
};

SearchBar.propTypes = {
  searchQuery: PropTypes.string,
  setSearchQuery: PropTypes.func.isRequired,
  showArchived: PropTypes.bool,
  setShowArchived: PropTypes.func,
  isLoading: PropTypes.bool,
  dateFilters: PropTypes.object,
  onFilterClick: PropTypes.func,
  onOpenFilter: PropTypes.func,
  activeFilterCount: PropTypes.number,
  placeholder: PropTypes.string,
  children: PropTypes.node,
};

export default SearchBar;
