"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { stack, projectsUsing, type Tech, type TechGroup } from "@/data/stack";
import { EyeVinyl, LeggedSpeaker } from "../doodles/Absurd";

gsap.registerPlugin(ScrollTrigger);

const GROUPS: TechGroup[] = [
  "Language",
  "Frontend",
  "Backend",
  "Database",
  "Cloud",
  "Software",
];

/** Where a tool was played: the tracks (projects) whose stack lists it, or the CV note for work outside them. */
function usedIn(tech: Tech) {
  const used = projectsUsing(tech);
  if (used.length)
    return `Played on ${used.map(({ project, number }) => `${String(number).padStart(2, "0")} ${project.title.split(" — ")[0]}`).join(", ")}.`;
  return tech.note ?? "";
}

/** Each group's level on the desk: how many plays its instruments add up to, against the loudest group. */
const plays = (g: TechGroup) => stack.filter((t) => t.group === g).reduce((n, t) => n + projectsUsing(t).length, 0);
const LOUDEST = Math.max(...GROUPS.map(plays), 1);
const LEVELS = Object.fromEntries(GROUPS.map((g) => [g, Math.max(0.12, plays(g) / LOUDEST)])) as Record<TechGroup, number>;

// The stack as the record's liner credits, "gear & personnel": instruments (tools) in their groups,
// each with how many tracks (projects) it plays on. Hovering or focusing one spells out where on the
// caption line below. On scroll the rule draws across with a speaker walking along it, each group
// rises with its fader sliding up to its level, and the counts tick up like a meter.
export default function StackSection() {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<Tech | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll(".stack__head > *"), {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: root, start: "top 75%", once: true },
      });
      // with the scroll: the rule draws across, the groups rise one after another and each tool's
      // project count ticks up from zero (all of it plays back when scrolling up)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.querySelector(".stack__rule"),
          start: "top 85%",
          end: "top 30%",
          scrub: 1,
        },
      });
      const row = root.querySelector<HTMLElement>(".stack__rule-row");
      const walker = root.querySelector<HTMLElement>(".stack__walker");
      tl.fromTo(
        root.querySelector(".stack__rule"),
        { scaleX: 0 },
        { scaleX: 1, ease: "none", duration: 1 },
        0,
      ).from(
        root.querySelectorAll(".stack__group"),
        { y: 60, opacity: 0, ease: "power2.out", duration: 0.6, stagger: 0.12 },
        0.15,
      );
      // the speaker strolls along the rule as it draws
      if (row && walker) tl.fromTo(walker, { x: 0 }, { x: () => (row.clientWidth - walker.clientWidth) * 0.9, ease: "none", duration: 1 }, 0);
      // the faders slide up to each group's level
      root.querySelectorAll<HTMLElement>(".stack__fader").forEach((f, i) => {
        const knob = f.querySelector(".stack__knob");
        const level = Number(f.dataset.level);
        tl.fromTo(knob, { y: () => level * (f.clientHeight - 8) }, { y: 0, ease: "power2.out", duration: 0.5 }, 0.3 + i * 0.08);
      });
      const counts = [...root.querySelectorAll<HTMLElement>(".stack__count")];
      const finals = counts.map((el) => el.textContent ?? "");
      counts.forEach((el, i) => {
        const n = Number(finals[i]);
        const tick = { v: 0 };
        el.textContent = "0"; // ticks up as the timeline reaches it
        tl.to(
          tick,
          {
            v: n,
            ease: "none",
            duration: 0.6,
            onUpdate: () => {
              el.textContent = String(Math.round(tick.v));
            },
          },
          0.35,
        );
      });
      return () => counts.forEach((el, i) => (el.textContent = finals[i]));
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="stack"
      className="stack"
      aria-labelledby="stack-title"
    >
      <header className="stack__head">
        <p className="stack__kicker">(Stack) · Liner credits</p>
        <h2 id="stack-title" className="stack__title">
          Gear &amp; personnel
        </h2>
        <p className="stack__intro">
          {stack.length} instruments (tools), from the database to the last
          pixel. The small number is how many tracks (projects) each one plays
          on. Point at one to see which.
        </p>
      </header>
      <EyeVinyl className="stack__eye" />

      <div className="stack__rule-row" aria-hidden="true">
        <div className="stack__rule" />
        <LeggedSpeaker className="stack__walker" />
      </div>
      <div
        className="stack__groups"
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      >
        {GROUPS.map((group) => (
          <div key={group} className="stack__group">
            <div className="stack__fader" data-level={LEVELS[group]} style={{ "--level": LEVELS[group] } as React.CSSProperties} aria-hidden="true">
              <span className="stack__knob" />
            </div>
            <p className="stack__group-name">({group})</p>
            <ul>
              {stack
                .filter((t) => t.group === group)
                .map((tech) => {
                  const count = projectsUsing(tech).length;
                  return (
                    <li key={tech.id}>
                      <button
                        type="button"
                        className="stack__tool"
                        aria-pressed={active?.id === tech.id}
                        aria-describedby="stack-caption"
                        onMouseEnter={() => setActive(tech)}
                        onFocus={() => setActive(tech)}
                        onClick={() => setActive(tech)}
                      >
                        <tech.Icon aria-hidden="true" className="stack__icon" />
                        {tech.name}
                        {count > 0 && (
                          <>
                            {/* the visible number ticks up on scroll; screen readers get the real count */}
                            <sup className="stack__count" aria-hidden="true">
                              {count}
                            </sup>
                            <span className="sr-only">
                              {`, plays on ${count} track${count === 1 ? "" : "s"} (project${count === 1 ? "" : "s"})`}
                            </span>
                          </>
                        )}
                      </button>
                      {/* phones: the caption line is far below, so the tapped tool says it in place */}
                      {active?.id === tech.id && (
                        <p className="stack__inline" aria-hidden="true">
                          {usedIn(tech)}
                        </p>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>

      <p id="stack-caption" className="stack__caption" aria-live="polite">
        {active ? (
          <>
            <strong>{active.name}</strong> — {usedIn(active)}
          </>
        ) : (
          "Point at an instrument."
        )}
      </p>
    </section>
  );
}
