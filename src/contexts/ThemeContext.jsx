import { createContext, useState, useContext, useEffect } from "react";
import { generatePalette, applyThemePalette } from "../utils/themeUtils";

const ThemeContext = createContext(undefined);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("light");
  const [isInitialized, setIsInitialized] = useState(false);
  const [brandColor, setBrandColor] = useState(null); // Default to CSS-defined if null

  useEffect(() => {
    // This code will only run on the client side
    const savedTheme = localStorage.getItem("theme");
    const initialTheme = savedTheme || "light"; // Default to light theme

    // Check for saved brand color
    const savedBrandColor = localStorage.getItem("brandColor");
    if (savedBrandColor) {
      setBrandColor(savedBrandColor);
    }

    setTheme(initialTheme);
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("theme", theme);
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [theme, isInitialized]);

  // Apply Brand Color whenever it changes
  useEffect(() => {
    if (brandColor) {
      const palette = generatePalette(brandColor);
      applyThemePalette(palette);
      localStorage.setItem("brandColor", brandColor);
    } else {
      // If reset (null), we could theoretically clear style properties to revert to CSS defaults
      // but typically we just keep the last set or reload. 
      // For now, we assume once set, it persists until changed.
    }
  }, [brandColor]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  const updateBrandColor = (color) => {
    setBrandColor(color);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, brandColor, updateBrandColor }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
