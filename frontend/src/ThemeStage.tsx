// frontend/src/ThemeStage.tsx
import { useEffect, useState, ReactNode } from "react";

type Theme = "light" | "dark";

function initialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem("sinopia-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Keep theme selection usable when storage is unavailable.
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeStage({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = initialTheme();
    document.documentElement.dataset.theme = initial;
    return initial;
  });
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { window.localStorage.setItem("sinopia-theme", next); } catch {
      // Theme still updates for this page when storage is unavailable.
    }
  }

  return (
    <div className="theme-stage">
      <header className="app-nav">
        <span className="app-nav__spacer" aria-hidden="true" />
        <button
          type="button"
          className="theme-control"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-pressed={theme === "dark"}
        >
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </header>
      <div className="theme-page">{children}</div>
    </div>
  );
}