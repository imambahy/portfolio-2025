"use client";
import { useState, type CSSProperties } from "react";
import { stack, projectsUsing } from "@/data/stack";

// Deterministic per-item scatter so server and client render the same layout.
const scatter = (i: number) =>
  ({
    "--rot": `${((i * 37) % 11) - 5}deg`,
    "--dy": `${((i * 53) % 17) - 8}px`,
    "--dur": `${3 + (i % 5) * 0.6}s`,
    "--delay": `${-(i * 0.37).toFixed(2)}s`,
  }) as CSSProperties;

export default function TechStackSection() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = stack.find((t) => t.id === activeId) ?? null;
  const used = active ? projectsUsing(active) : [];

  return (
    <>
      {/* the map's KRL line continues here at the same height, up to the bend down (IntroMapFlip) */}
      <div className="tech-rail" aria-hidden="true" />

      <div className="tech-section">
        <div className="tech-layout">
          <div>
            <p
              className="text-sm uppercase tracking-wider"
              style={{ color: "var(--muted)" }}
            >
              Tech stack &amp; software
            </p>
            <h2 className="font-display tech-title">Tools I build with</h2>
            <ul className="tech-cloud">
              {stack.map((tech, i) => (
                <li key={tech.id} style={scatter(i)}>
                  <button
                    type="button"
                    className="tech-sticker"
                    aria-pressed={activeId === tech.id}
                    aria-controls="tech-detail"
                    onClick={() => setActiveId(tech.id)}
                    onMouseEnter={() => setActiveId(tech.id)}
                    onFocus={() => setActiveId(tech.id)}
                  >
                    <span className="tech-sticker__badge">
                      <tech.Icon aria-hidden="true" />
                    </span>
                    <span className="tech-sticker__label">{tech.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <aside id="tech-detail" className="tech-detail" aria-live="polite">
            {active ? (
              <>
                <p className="tech-detail__group">{active.group}</p>
                <h3 className="font-display tech-detail__name">{active.name}</h3>
                {used.length > 0 && (
                  <>
                    <p className="tech-detail__label">Used in</p>
                    <ul className="tech-detail__projects">
                      {used.map(({ project, number }) => (
                        <li key={project.id}>
                          <span>{String(number).padStart(2, "0")}</span>{" "}
                          {project.title}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {active.note && (
                  <p className="tech-detail__note">{active.note}</p>
                )}
              </>
            ) : (
              <>
                <h3 className="font-display tech-detail__name">Pick a logo</h3>
                <p className="tech-detail__note">
                  Hover or tap any logo to see which projects it was used in.
                </p>
              </>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
