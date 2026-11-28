import { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import { applyTheme, currentTheme, hasSavedTheme, showTheme } from "../utils/theme";
import { SunIcon, MoonIcon } from "./Icons";

// Toolbar button that flips light and dark mode (icon shows the current mode).
// Until someone taps it, the page follows the phone's own light/dark setting.
export default function ThemeToggle() {
  const { t } = useLanguage();
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = (e) => {
      if (hasSavedTheme()) return;
      const next = e.matches ? "dark" : "light";
      showTheme(next);
      setTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function flip() {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
  }

  const label = theme === "dark" ? t("themeToLight") : t("themeToDark");

  return (
    <button
      type="button"
      className="bar-btn theme-toggle"
      onClick={flip}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? <MoonIcon size={18} /> : <SunIcon size={18} />}
    </button>
  );
}
