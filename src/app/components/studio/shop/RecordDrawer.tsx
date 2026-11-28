"use client";
import { useEffect, useMemo, useRef } from "react";
import { STATIONS, stationLabel } from "../stations";
import { catalogue, coverTexture, shortName, yearOf } from "./covers";
import { SONGS } from "./songs";

// What opens when a record is on the turntable: the study or project as a record's sleeve notes.
// The record spins out of its sleeve beside the title; then the notes (side A), the facts, the
// line-up (the stack), the links, and the run-out groove with the next record. Spotify's player is
// docked along its bottom (see NowPlaying).

type Props = { i: number; onClose: () => void; onNext: (i: number) => void };

export default function RecordDrawer({ i, onClose, onNext }: Props) {
  const s = STATIONS[i];
  const next = (i + 1) % STATIONS.length;
  const song = SONGS[s.id];
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const cover = useMemo(() => {
    try {
      return (coverTexture(i).image as HTMLCanvasElement).toDataURL("image/png");
    } catch {
      return "";
    }
  }, [i]);

  useEffect(() => {
    closeRef.current?.focus();
    bodyRef.current?.scrollTo(0, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, onClose]);

  const facts: [string, string][] =
    s.kind === "study"
      ? [
          ["Katalog", `${catalogue(i)} · Studi`],
          ["Rilis", s.data.period],
          ["Label", s.data.name],
          ["Jalur", s.data.program],
        ]
      : [
          ["Katalog", `${catalogue(i)} · Proyek ${String(s.no).padStart(2, "0")}`],
          ["Rilis", s.data.period],
          ["Label", s.data.context],
          ["Peran", s.data.role],
          ["Genre", s.data.category],
        ];
  if (song) facts.push(["Lagu", `${song.artist} — ${song.title}`]);

  return (
    <div className="rec-drawer" role="dialog" aria-modal="true" aria-labelledby="rec-title">
      <div className="rec-drawer__bar">
        <p className="rec-drawer__now">
          <span className="rec-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="rec-drawer__now-label">Sedang diputar</span>
          <span>
            {catalogue(i)} · {shortName(s)}
          </span>
        </p>
        <button ref={closeRef} type="button" className="rec-drawer__close" onClick={onClose}>
          Balik ke rak ✕
        </button>
      </div>

      <div ref={bodyRef} className="rec-drawer__body">
        <section className="rec-hero">
          <div className="rec-hero__art" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- a canvas drawn in the page, not a file */}
            <span className="rec-hero__vinyl">{cover && <img src={cover} alt="" />}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover && <img className="rec-hero__sleeve" src={cover} alt="" />}
          </div>
          <div className="rec-hero__text">
            <p className="rec-kicker">
              ({s.kind === "study" ? "Studi" : "Proyek"} · {yearOf(s)})
            </p>
            <h2 id="rec-title" className="rec-hero__title">
              {stationLabel(s)}
            </h2>
            <p className="rec-hero__album">“{s.banner}”</p>
            <p className="rec-hero__sub">{s.kind === "study" ? s.data.program : `${s.data.role} · ${s.data.context}`}</p>
          </div>
        </section>

        <section className="rec-side">
          <p className="rec-side__label">Sisi A · Catatan sampul</p>
          {s.kind === "study" ? (
            <ol className="rec-tracks">
              {s.data.points.map((p, k) => (
                <li key={p}>
                  <span className="rec-tracks__no">A{k + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rec-notes">{s.data.summary}</p>
          )}
        </section>

        <dl className="rec-facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {s.kind === "work" && (
          <section className="rec-side">
            <p className="rec-side__label">Sisi B · Personel</p>
            <ul className="rec-chips">
              {s.data.stack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {s.data.links.length > 0 && (
              <ul className="rec-links">
                {s.data.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="rec-side rec-runout">
          <p className="rec-side__label">Alur keluar</p>
          <button type="button" className="rec-runout__next" onClick={() => onNext(next)}>
            <span className="rec-runout__hint">Putar berikutnya</span>
            <span className="rec-runout__title">{shortName(STATIONS[next])}</span>
            <span className="rec-runout__album">“{STATIONS[next].banner}” →</span>
          </button>
        </section>
      </div>
    </div>
  );
}
