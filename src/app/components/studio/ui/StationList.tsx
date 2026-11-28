"use client";
import { useEffect, useRef } from "react";
import { STATIONS, stationLabel } from "../stations";

// Every record as a plain list: for anyone who'd rather not walk, and for screen readers. Picking
// one plays it and opens its sleeve notes.

type Props = { met: ReadonlySet<string>; onOpen: (i: number) => void; onClose: () => void };

export default function StationList({ met, onOpen, onClose }: Props) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="city-list" role="dialog" aria-modal="true" aria-labelledby="city-list-title">
      <div className="city-list__sheet">
        <div className="city-list__top">
          <p id="city-list-title" className="city-list__title">
            (Daftar) · {STATIONS.length} piringan
          </p>
          <button type="button" className="city-btn city-btn--ghost" onClick={onClose}>
            Tutup
          </button>
        </div>
        <ol className="city-list__items">
          {STATIONS.map((s, i) => (
            <li key={s.id}>
              <button ref={i === 0 ? firstRef : undefined} type="button" className="city-list__item" onClick={() => onOpen(i)}>
                <span className="city-list__no">{String(i + 1).padStart(2, "0")}</span>
                <span className="city-list__main">
                  <span className="city-list__tag">{s.kind === "study" ? "STUDY" : "PROJECT"}</span>
                  <span className="city-list__name">{stationLabel(s)}</span>
                  <span className="city-list__banner">“{s.banner}”</span>
                </span>
                <span className="city-list__meta">
                  {s.data.period}
                  {met.has(s.id) && <span className="city-list__met"> · diputar ✓</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
