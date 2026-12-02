"use client";

import { Icon } from "./icons";

export const themeStorageKey = "gluey-theme";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = theme;
    try { localStorage.setItem(themeStorageKey, theme); } catch {}
  }

  return <button type="button" className="icon-button theme-toggle" onClick={toggleTheme}>
    <span className="theme-dark"><Icon name="sun" /><span className="sr-only">Switch to light mode</span></span>
    <span className="theme-light"><Icon name="moon" /><span className="sr-only">Switch to dark mode</span></span>
  </button>;
}
