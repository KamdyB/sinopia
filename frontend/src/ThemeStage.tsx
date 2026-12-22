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
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = ".panel, .metric-block, .athlete-row, .dashboard > *, .section-title, .log-session, .header-row";
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.motion = "visible"; observer.unobserve(entry.target); }
    }), { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    const scan = (root: ParentNode) => root.querySelectorAll<HTMLElement>(targets).forEach((node) => { if (!node.dataset.motion) observer.observe(node); });
    scan(document);
    const mutation = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof HTMLElement) { if (node.matches(targets)) observer.observe(node); scan(node); }
    })));
    mutation.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutation.disconnect(); };
  }, []);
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
        <a className="sinopia-mark" href="/" aria-label="Sinopia home"><span>S</span><img src="/media/hex-ball.svg" alt="" /><span className="sinopia-mark__word">Sinopia</span></a>
        <button
          type="button"
          className="theme-control"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-pressed={theme === "dark"}
        >
          {theme === "light" ? "Dark" : "Light"}
        </button>
      </header>
      <div className="theme-page">{children}</div>
    </div>
  );
}