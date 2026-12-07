import CloseIcon from "@mui/icons-material/Close";
import logo from "../../assets/sedar.png";
import icon from "../../assets/logo2.png";
import businessLogo from "../../assets/business.png";
import "../../components/sidebar/styles/Sidebar.scss";
import { useEnhancedModules } from "../../config/router/index";
import { MainItem } from "./components/MainItem";

const HIDDEN_PERMISSIONS = ["EMPLOYEES.ENABLEEDIT", "EMPLOYEES.STATUS"];

// Shimmer rows shown while the menu loads (Aurora Store style).
const NavSkeleton = ({ open }) => (
  <div className="sidebar__skeleton">
    {[70, 55, 80, 60, 75, 50, 65].map((w, i) => (
      <div key={i} className="sidebar__skeleton-row">
        <span className="sidebar__skeleton-icon" />
        {open && (
          <span className="sidebar__skeleton-text" style={{ width: `${w}%` }} />
        )}
      </div>
    ))}
  </div>
);

const SidebarInner = ({
  open,
  isMobile = false,
  onCloseMobile,
  onParentClick,
  modules,
  isLoading,
}) => {
  const expanded = open || isMobile;

  return (
    <div className={`sidebar ${expanded ? "sidebar--open" : "sidebar--closed"}`}>
      <div className="sidebar__brand">
        <img src={icon} alt="SEDAR" className="sidebar__logo-icon" />
        {expanded && <img src={logo} alt="SEDAR" className="sidebar__logo" />}
        {isMobile && (
          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onCloseMobile}
            aria-label="Close menu">
            <CloseIcon fontSize="small" />
          </button>
        )}
      </div>

      <nav className="sidebar__nav">
        {isLoading ? (
          <NavSkeleton open={expanded} />
        ) : (
          modules.map((item, index) => (
            <MainItem
              key={item.permissionId || index}
              name={item.name}
              subItem={item.children}
              path={item.path}
              icon={item.icon}
              sidebarOpen={expanded}
              notificationCount={item.notificationCount || 0}
              onParentClick={() => !isMobile && onParentClick(!!item.children)}
              onNavigate={isMobile ? onCloseMobile : undefined}
              level={0}
            />
          ))
        )}
      </nav>

      <div className="sidebar__footer">
        <img src={businessLogo} alt="Business" className="sidebar__footer-logo" />
        {expanded && (
          <div className="sidebar__footer-text">
            <span>Powered by MIS All rights reserved</span>
            <span>Copyright © {new Date().getFullYear()}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const Sidebar = ({
  open,
  mobileSidebarOpen = false,
  onCloseMobile = () => {},
  onToggleSidebar,
}) => {
  const userData = JSON.parse(localStorage.getItem("user")) || [];
  const accessUserPermission = userData?.role?.access_permissions;

  const { modules, isLoading } = useEnhancedModules();

  const isAllowed = (permissionId) =>
    accessUserPermission?.includes(permissionId) &&
    !HIDDEN_PERMISSIONS.includes(permissionId);

  const checkPermissions = (item) => {
    if (item.children) {
      const permittedChildren = Object.values(item.children)
        .map((child) => checkPermissions(child))
        .filter(Boolean);
      return permittedChildren.length > 0
        ? { ...item, children: permittedChildren }
        : null;
    }
    return isAllowed(item.permissionId) ? item : null;
  };

  const permittedModules = modules
    ? Object.values(modules).map(checkPermissions).filter(Boolean)
    : [];

  // Clicking a group while the sidebar is collapsed expands the sidebar.
  const handleParentClick = (hasChildren) => {
    if (!open && hasChildren && onToggleSidebar) onToggleSidebar();
  };

  const shared = {
    onCloseMobile,
    onParentClick: handleParentClick,
    modules: permittedModules,
    isLoading,
  };

  return (
    <>
      <div
        className={`sidebar-wrapper sidebar-wrapper--desktop ${
          open ? "sidebar-wrapper--open" : "sidebar-wrapper--closed"
        }`}>
        <SidebarInner open={open} {...shared} />
      </div>

      <div
        className={`sidebar-overlay${mobileSidebarOpen ? " sidebar-overlay--show" : ""}`}
        onClick={onCloseMobile}
      />
      <div
        className={`sidebar-wrapper sidebar-wrapper--mobile${
          mobileSidebarOpen ? " sidebar-wrapper--mobile-open" : ""
        }`}
        aria-hidden={!mobileSidebarOpen}>
        <SidebarInner open isMobile {...shared} />
      </div>
    </>
  );
};

export default Sidebar;
