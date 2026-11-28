"use client";
import { useEffect, useRef, useState } from "react";

// The game's dialog box: Imam's portrait (his photo, with a cut-out chin that flaps while he talks)
// beside the line being typed out. E, Enter or Space finishes the line, then moves to the next;
// Escape closes. The last line can offer an action (the cashier's invitation).

type Props = {
  kicker: string;
  lines: string[];
  onClose: () => void;
  action?: { label: string; onClick: () => void };
  closeLabel?: string;
};

const CPS = 55; // characters per second

export default function Dialog({ kicker, lines, onClose, action, closeLabel = "Tutup" }: Props) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const line = lines[i];
  const typing = shown < line.length;
  const last = i === lines.length - 1;

  // type the line out (all at once under reduced motion)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(line.length);
      return;
    }
    setShown(0);
    // functional updates, so finishing the line early (E) sticks instead of being typed over
    const id = window.setInterval(() => setShown((v) => Math.min(line.length, v + 1)), 1000 / CPS);
    return () => window.clearInterval(id);
  }, [line]);

  const next = () => {
    if (typing) setShown(line.length);
    else if (!last) setI((v) => v + 1);
    else if (action) action.onClick();
    else onClose();
  };
  const nextRef = useRef(next);
  nextRef.current = next;

  useEffect(() => {
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      // Enter and Space on a focused button press that button instead
      const onButton = (e.target as HTMLElement | null)?.tagName === "BUTTON";
      if (e.code === "KeyE" || (!onButton && (e.key === "Enter" || e.key === " "))) {
        e.preventDefault();
        nextRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div ref={boxRef} className="city-dialog" role="dialog" aria-label={kicker} tabIndex={-1}>
      <div className={`city-portrait${typing ? " is-talking" : ""}`} aria-hidden="true">
        <span className="city-portrait__face" />
        <span className="city-portrait__mouth" />
        <span className="city-portrait__jaw" />
      </div>
      <div className="city-dialog__body">
        <p className="city-dialog__kicker">{kicker}</p>
        <p className="city-dialog__text" aria-hidden="true">
          {line.slice(0, shown)}
          {typing && <span className="city-dialog__caret" />}
        </p>
        {/* screen readers get each line whole, once it's typed */}
        <p className="sr-only" aria-live="polite">
          {typing ? "" : line}
        </p>
        <div className="city-dialog__actions">
          <span className="city-dialog__count">
            {i + 1}/{lines.length}
          </span>
          {!typing && !last && (
            <button type="button" className="city-btn" onClick={next}>
              Lanjut ▸
            </button>
          )}
          {!typing && last && action && (
            <button type="button" className="city-btn" onClick={action.onClick}>
              {action.label}
            </button>
          )}
          <button type="button" className="city-btn city-btn--ghost" onClick={onClose}>
            {closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
