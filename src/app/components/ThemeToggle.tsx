"use client";
import { useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "../theme";

// Positive (paper with blue ink) is the default; Negative (blue paper, white ink) is stored as
// data-theme="negative" on <html>. The initial theme is applied before paint by the inline script in layout.tsx.
export default function ThemeToggle() {
  const [negative, setNegative] = useState(false);

  useEffect(() => {
    setNegative(document.documentElement.dataset.theme === "negative");
  }, []);

  const toggle = () => {
    const next = !negative;
    const apply = () => {
      if (next) document.documentElement.dataset.theme = "negative";
      else delete document.documentElement.dataset.theme;
      setNegative(next);
    };
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "negative" : "positive");
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this visit.
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && document.startViewTransition) document.startViewTransition(apply);
    else apply();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="theme-toggle"
      aria-label="Negative mode"
      aria-pressed={negative}
      title={negative ? "Switch to positive mode" : "Switch to negative mode"}
    >
      {/* A half-filled disc; CSS turns it over from data-theme, so there is no flash before hydration. */}
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
      </svg>
    </button>
  );
}
