import * as React from "react";
import { useNavigate } from "react-router";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Switch from "@mui/material/Switch";
import LogoutIcon from "@mui/icons-material/Logout";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import PaletteIcon from "@mui/icons-material/Palette";
import TextFormatIcon from "@mui/icons-material/TextFormat";
import StyleIcon from "@mui/icons-material/Style";
import FormatSizeIcon from "@mui/icons-material/FormatSize";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useAppTheme } from "../../styles/Themecontext";
import PalettePickerDialog from "./PalettePickerDialog";
import { applyPalette, getPalette } from "../../utils/paletteUtils";
import TextColorPickerDialog from "./TextColorPickerDialog";
import ChipColorPickerDialog from "./ChipColorPickerDialog";
import DisplaySizeDialog from "./DisplaySizeDialog";
import "./Accountmenu.scss";

const getUserData = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) return { initials: "", displayName: "", roleName: "" };

    const firstName = user.first_name?.trim() || "";
    const lastName = user.last_name?.trim() || "";
    const displayName =
      firstName && lastName ? `${firstName} ${lastName}` : user.full_name || "";
    const initials =
      (firstName.charAt(0) || "") + (lastName.charAt(0) || "") ||
      displayName.slice(0, 2);

    return {
      initials: initials.toUpperCase(),
      displayName,
      roleName: user.role?.role_name || user.role?.name || "",
    };
  } catch {
    return { initials: "", displayName: "", roleName: "" };
  }
};

// Account button at the upper right of the app bar. The menu holds the
// display settings (Aurora Store style) and Logout.
export default function AccountMenu() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useAppTheme();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [dialog, setDialog] = React.useState(null);
  // The palette itself is applied by ThemeProvider; this only tracks which
  // card shows as selected.
  const [selectedPalette, setSelectedPalette] = React.useState(
    () => getPalette(localStorage.getItem("selectedPalette")).id,
  );
  const open = Boolean(anchorEl);

  const { initials, displayName, roleName } = getUserData();

  const handleClose = () => setAnchorEl(null);

  const openDialog = (name) => {
    handleClose();
    setDialog(name);
  };

  const handleLogout = () => {
    handleClose();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { state: { loggedOut: true } });
  };

  const handlePaletteSelect = (id) => {
    applyPalette(id);
    setSelectedPalette(id);
  };

  return (
    <>
      <button
        type="button"
        className={`account-trigger${open ? " account-trigger--open" : ""}`}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-controls={open ? "account-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}>
        <span className="account-trigger__info">
          <span className="account-trigger__name">{displayName || "User"}</span>
          {roleName && (
            <span className="account-trigger__role">{roleName}</span>
          )}
        </span>
        <span className="account-trigger__avatar">{initials}</span>
        <KeyboardArrowDownIcon className="account-trigger__arrow" />
      </button>

      <Menu
        id="account-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: { className: "account-menu__paper", elevation: 4 },
        }}>
        <MenuItem
          className="account-menu__item account-menu__item--toggle"
          onClick={toggleTheme}>
          <ListItemIcon>
            {isDark ? (
              <LightModeIcon fontSize="small" />
            ) : (
              <DarkModeIcon fontSize="small" />
            )}
          </ListItemIcon>
          {isDark ? "Light Mode" : "Dark Mode"}
          <Switch
            checked={isDark}
            size="small"
            className="account-menu__switch"
            tabIndex={-1}
            inputProps={{ "aria-label": "Dark mode" }}
          />
        </MenuItem>

        <MenuItem
          className="account-menu__item"
          onClick={() => openDialog("palette")}>
          <ListItemIcon>
            <PaletteIcon fontSize="small" />
          </ListItemIcon>
          Palette Picker
        </MenuItem>

        <MenuItem
          className="account-menu__item"
          onClick={() => openDialog("text")}>
          <ListItemIcon>
            <TextFormatIcon fontSize="small" />
          </ListItemIcon>
          Text Colors
        </MenuItem>

        <MenuItem
          className="account-menu__item"
          onClick={() => openDialog("chip")}>
          <ListItemIcon>
            <StyleIcon fontSize="small" />
          </ListItemIcon>
          Chip Colors
        </MenuItem>

        <MenuItem
          className="account-menu__item"
          onClick={() => openDialog("size")}>
          <ListItemIcon>
            <FormatSizeIcon fontSize="small" />
          </ListItemIcon>
          Text &amp; Icon Size
        </MenuItem>

        <MenuItem
          className="account-menu__item account-menu__item--logout"
          onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      <PalettePickerDialog
        open={dialog === "palette"}
        onClose={() => setDialog(null)}
        selectedPalette={selectedPalette}
        onSelect={handlePaletteSelect}
      />
      <TextColorPickerDialog
        open={dialog === "text"}
        onClose={() => setDialog(null)}
      />
      <ChipColorPickerDialog
        open={dialog === "chip"}
        onClose={() => setDialog(null)}
      />
      <DisplaySizeDialog
        open={dialog === "size"}
        onClose={() => setDialog(null)}
      />
    </>
  );
}
