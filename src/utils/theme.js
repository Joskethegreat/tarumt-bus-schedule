// Theme is stored on <html data-theme>. index.html sets it before first paint:
// the saved choice if there is one, otherwise the system's light/dark setting.
export const THEME_KEY = "tarumt-bus-theme";

export function currentTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function hasSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" || saved === "light";
  } catch {
    return false;
  }
}

// Shows a theme without remembering it (used while following the system).
export function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

// An explicit choice from the toggle: shown and remembered.
export function applyTheme(theme) {
  showTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage unavailable: theme still applies for this visit
  }
}
