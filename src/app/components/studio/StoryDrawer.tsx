"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { STATIONS } from "@/data/records";
import { SONGS } from "@/data/songs";

// The record's story, sliding in from the right while its song plays: the catalogue line, the name,
// what I did and what with, the links, and the song it plays.
export default function StoryDrawer({ i, onClose, onNext }: { i: number; onClose: () => void; onNext: (i: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const s = STATIONS[i];
  const year = s.data.period.match(/\d{4}/)?.[0] ?? "";
  const name = (s.kind === "work" ? s.data.title : s.data.name).split(" — ");
  const song = SONGS[s.id];

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(el, { xPercent: 100, duration: 0.7, ease: "settle" });
      gsap.from(el.querySelectorAll(".story__item"), { y: 24, autoAlpha: 0, duration: 0.6, ease: "settle", stagger: 0.05, delay: 0.2 });
    }, el);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
    };
  }, [i, onClose]);

  return (
    <aside ref={ref} className="story" aria-label={`${name[0]}, the story`}>
      <p className="story__item label">
        TR-{String(i + 1).padStart(2, "0")} · {year} · {s.kind === "work" ? `Track ${String(s.no).padStart(2, "0")}` : "Study"}
      </p>
      <h2 className="story__item story__title display">{name[0]}</h2>
      {name[1] && <p className="story__item story__sub">{name[1]}</p>}
      <p className="story__item story__meta">
        {s.data.period} · {s.kind === "work" ? s.data.role : s.data.program}
      </p>
      {s.kind === "work" ? (
        <>
          <p className="story__item story__text">{s.data.summary}</p>
          <ul className="story__item story__tags" aria-label="Stack">
            {s.data.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {s.data.links.length > 0 && (
            <p className="story__item story__links">
              {s.data.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} ↗
                </a>
              ))}
            </p>
          )}
        </>
      ) : (
        <ul className="story__item story__points">
          {s.data.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {song && (
        <p className="story__item story__song label">
          Playing: {song.artist} — {song.title}
        </p>
      )}
      <div className="story__item story__actions">
        <button type="button" className="story__back" onClick={onClose}>
          Back to the shelf
        </button>
        <button type="button" className="story__next" onClick={() => onNext((i + 1) % STATIONS.length)}>
          Next record →
        </button>
      </div>
    </aside>
  );
}
