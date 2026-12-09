import { Collapse, Tooltip } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import PropTypes from "prop-types";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import Overdue from "../../../assets/clock-alert.svg";

// One sidebar row (Aurora Store style): icon, label, badges and an arrow
// for groups. Level 0 rows show a tooltip when the sidebar is collapsed.
const NavRow = ({
  name,
  icon,
  active,
  onClick,
  sidebarOpen,
  notificationCount,
  showDotOnly,
  level,
  hasChildren,
  isExpanded,
  hasOverdue,
}) => {
  const paddingLeft = level === 0 ? 14 : 14 + level * 16;
  const isChild = level > 0;

  // Show the full name in a tooltip only when the label is cut off.
  const labelRef = useRef(null);
  const [showFullName, setShowFullName] = useState(false);
  const handleMouseEnter = () => {
    const el = labelRef.current;
    setShowFullName(!!el && el.scrollWidth > el.clientWidth);
  };
  const handleMouseLeave = () => setShowFullName(false);

  const row = (
    <div
      className={[
        "nav-item",
        active ? "nav-item--active" : "",
        hasChildren ? "nav-item--parent" : "",
        isChild ? "nav-item--child" : "",
        level >= 2 ? "nav-item--deep" : "",
      ].join(" ")}
      style={{ paddingLeft: sidebarOpen ? paddingLeft : undefined }}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}>
      <span className="nav-item__icon">
        {level >= 2 ? <span className="nav-item__bullet" /> : icon}
        {!sidebarOpen && notificationCount > 0 && (
          <span className="nav-item__badge-dot nav-item__badge-dot--collapsed" />
        )}
      </span>

      {sidebarOpen && (
        <>
          <Tooltip
            title={name}
            open={showFullName}
            placement="right"
            disableInteractive>
            <span ref={labelRef} className="nav-item__label">
              {name}
            </span>
          </Tooltip>

          <span className="nav-item__extras">
            {hasOverdue && (
              <img src={Overdue} alt="Overdue" className="nav-item__overdue" />
            )}
            {notificationCount > 0 &&
              (showDotOnly ? (
                <span className="nav-item__badge-dot" />
              ) : (
                <span
                  className={`nav-item__badge${isChild ? " nav-item__badge--small" : ""}`}>
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              ))}
            {hasChildren && (
              <span
                className="nav-item__arrow"
                style={{
                  transform: isExpanded ? "rotate(0deg)" : "rotate(-90deg)",
                }}>
                <ArrowDropDownIcon fontSize="small" />
              </span>
            )}
          </span>
        </>
      )}
    </div>
  );

  return !sidebarOpen && level === 0 ? (
    <Tooltip title={name} placement="right">
      {row}
    </Tooltip>
  ) : (
    row
  );
};

NavRow.propTypes = {
  name: PropTypes.string,
  icon: PropTypes.node,
  active: PropTypes.bool,
  onClick: PropTypes.func,
  sidebarOpen: PropTypes.bool,
  notificationCount: PropTypes.number,
  showDotOnly: PropTypes.bool,
  level: PropTypes.number,
  hasChildren: PropTypes.bool,
  isExpanded: PropTypes.bool,
  hasOverdue: PropTypes.bool,
};

// A menu group without a path (e.g. "201 Data Change") adds no URL segment,
// so its pages keep their URLs (concern 13).
const joinPath = (base, segment) => (segment ? `${base}/${segment}` : base);

const isPathActive = (pathname, path) =>
  pathname === path || pathname.startsWith(`${path}/`);

export const MainItem = ({
  name = "",
  subItem = null,
  path = "",
  icon = null,
  sidebarOpen = false,
  notificationCount = 0,
  onParentClick = () => {},
  onNavigate = () => {},
  level = 0,
  hasOverdue = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const checkChildrenActive = (children, basePath) => {
    if (!children) return false;
    return Object.values(children).some((item) => {
      const fullChildPath = joinPath(basePath, item.path);
      return (
        isPathActive(location.pathname, fullChildPath) ||
        (item.children && checkChildrenActive(item.children, fullChildPath))
      );
    });
  };

  const checkNestedNotifications = (children) => {
    if (!children) return false;
    return Object.values(children).some(
      (item) =>
        (item.notificationCount || 0) > 0 ||
        (item.children ? checkNestedNotifications(item.children) : false),
    );
  };

  const isActive = subItem
    ? checkChildrenActive(subItem, path)
    : isPathActive(location.pathname, path);
  const [openChildren, setOpenChildren] = useState(isActive);

  // Open the group that holds the current page when the route changes.
  useEffect(() => {
    if (subItem && checkChildrenActive(subItem, path)) setOpenChildren(true);
  }, [location.pathname]);

  // A group also counts its own number (e.g. "201 Data Change" holds the
  // Pending MRFs, which belong to neither page; concern 15).
  const hasChildNotifications = subItem
    ? notificationCount > 0 || checkNestedNotifications(subItem)
    : false;
  const displayNotificationCount = subItem
    ? hasChildNotifications
      ? 1
      : 0
    : notificationCount;

  const goTo = (targetPath) => {
    navigate(targetPath);
    onNavigate();
  };

  const handleClick = () => {
    if (subItem) {
      onParentClick();
      setOpenChildren((prev) => (sidebarOpen ? !prev : true));
    } else {
      goTo(path);
    }
  };

  return (
    <div className="nav-item-wrap">
      <NavRow
        name={name}
        icon={icon}
        active={isActive}
        onClick={handleClick}
        sidebarOpen={sidebarOpen}
        notificationCount={displayNotificationCount}
        showDotOnly={!!subItem && hasChildNotifications}
        level={level}
        hasChildren={!!subItem}
        isExpanded={openChildren}
        hasOverdue={hasOverdue}
      />

      {subItem && (
        <Collapse in={openChildren && sidebarOpen}>
          <div>
            {Object.values(subItem).map((item, subIndex) => {
              const fullChildPath = joinPath(path, item.path);

              if (item.children) {
                return (
                  <MainItem
                    key={subIndex}
                    name={item.name}
                    subItem={item.children}
                    path={fullChildPath}
                    icon={item.icon}
                    sidebarOpen={sidebarOpen}
                    notificationCount={item.notificationCount || 0}
                    onParentClick={onParentClick}
                    onNavigate={onNavigate}
                    level={level + 1}
                    hasOverdue={item.hasOverdue || false}
                  />
                );
              }

              return (
                <div className="nav-item-wrap" key={subIndex}>
                  <NavRow
                    name={item.name}
                    icon={item.icon}
                    active={isPathActive(location.pathname, fullChildPath)}
                    onClick={() => goTo(fullChildPath)}
                    sidebarOpen={sidebarOpen}
                    notificationCount={item.notificationCount || 0}
                    showDotOnly={false}
                    level={level + 1}
                    hasChildren={false}
                    isExpanded={false}
                    hasOverdue={item.hasOverdue || false}
                  />
                </div>
              );
            })}
          </div>
        </Collapse>
      )}
    </div>
  );
};

MainItem.propTypes = {
  name: PropTypes.string,
  subItem: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  path: PropTypes.string,
  icon: PropTypes.node,
  sidebarOpen: PropTypes.bool,
  notificationCount: PropTypes.number,
  onParentClick: PropTypes.func,
  onNavigate: PropTypes.func,
  level: PropTypes.number,
  hasOverdue: PropTypes.bool,
};
