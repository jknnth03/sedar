import * as React from "react";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import MenuIcon from "@mui/icons-material/Menu";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import AccountMenu from "../accountmenu/Accountmenu";
import "../appbar/Appbar.scss";

export default function Appbar({
  open = false,
  setOpen = () => {},
  isMobileSidebarOpen = false,
  setMobileSidebarOpen = () => {},
}) {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile && isMobileSidebarOpen) {
        setMobileSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, [isMobileSidebarOpen, setMobileSidebarOpen]);

  const handleToggle = () => {
    if (isMobile) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setOpen((prev) => !prev);
    }
  };

  const showCollapseIcon = !isMobile && open;

  return (
    <header className="appbar">
      <Tooltip
        title={showCollapseIcon ? "Collapse menu" : "Expand menu"}
        placement="bottom">
        <IconButton
          size="small"
          aria-label="Toggle menu"
          onClick={handleToggle}
          className="appbar__toggle">
          {showCollapseIcon ? <KeyboardDoubleArrowLeftIcon /> : <MenuIcon />}
        </IconButton>
      </Tooltip>

      <div className="appbar__spacer" />

      <div className="appbar__right">
        <AccountMenu />
      </div>
    </header>
  );
}
