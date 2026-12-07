import { createContext, useContext, useState, useEffect } from "react";
import { initPalette } from "../utils/paletteUtils";
import { initTextColors } from "../components/accountmenu/TextColorPickerDialog";
import { initChipColors } from "../components/accountmenu/ChipColorPickerDialog";
import { initDisplaySize } from "../utils/displaySize";

// Light / dark mode for the whole app (account menu → Dark Mode).
const ThemeContext = createContext({ isDark: false, toggleTheme: () => {} });

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );

  // On every theme toggle, re-apply the palette, text and chip colors, since
  // their defaults differ between light and dark.
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light",
    );
    localStorage.setItem("theme", isDark ? "dark" : "light");
    initPalette();
    initTextColors();
    initChipColors();
    window.dispatchEvent(new CustomEvent("chipColorsChanged"));
  }, [isDark]);

  // Text and icon sizes don't depend on the theme: apply them once.
  useEffect(() => {
    initDisplaySize();
  }, []);

  const toggleTheme = () => setIsDark((p) => !p);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => useContext(ThemeContext);
