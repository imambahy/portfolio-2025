"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { projectsUsing, stack, type Tech, type TechGroup } from "@/data/stack";

// Section 03, the tech stack, written as the liner notes on the back of a sleeve: one credit line
// per group ("Written in", "Engineered on"…). On wide screens the section holds while the credits
// roll up past a reading line, one at a time: the credit in focus is full ink, the rest fade back,
// and its names rise in. Pointing at a tool says where it shipped.

const CREDITS: { group: TechGroup; credit: string }[] = [
  { group: "Language", credit: "Written in" },
  { group: "Frontend", credit: "Arranged with" },
  { group: "Backend", credit: "Engineered on" },
  { group: "Database", credit: "Stored on" },
  { group: "Cloud", credit: "Pressed at" },
  { group: "Software", credit: "Also on the desk" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Where a tool shipped, in one line. */
function usedIn(t: Tech) {
  const names = projectsUsing(t).map(({ project }) => project.title.split(" — ")[0]);
  if (names.length) return `Used in ${names.join(", ")}.${t.note ? ` ${t.note}` : ""}`;
  return t.note ?? "";
}

export default function Stack() {
  const root = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<{ row: number; tech: Tech } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          wide: "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
          narrow: "(max-width: 760px) and (prefers-reduced-motion: no-preference)",
        },
        (c) => {
          const { wide } = c.conditions as { wide: boolean };
          const title = SplitText.create(q(".stack__title")[0], { type: "lines", mask: "lines", linesClass: "line" });
          const rows = q<HTMLElement>(".credit");
          const counter = q(".stack__count")[0];

          // the heading arrives with the section
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: "top 70%", toggleActions: "play none none reverse" }, defaults: { ease: "settle" } })
            .from(q(".stack__dash"), { scaleX: 0, duration: 1.1 }, 0)
            .from(q(".stack__head > .label:first-child"), { autoAlpha: 0, y: 12, duration: 0.6 }, 0.1)
            .from(title.lines, { yPercent: 110, duration: 0.9, stagger: 0.08 }, 0.15)
            .from(q(".stack__lead, .stack__caption, .stack__meta"), { autoAlpha: 0, y: 16, duration: 0.7, stagger: 0.08 }, 0.4)
            .from(rows[0].querySelectorAll(".credit__name"), { yPercent: 60, autoAlpha: 0, duration: 0.7, stagger: 0.04 }, 0.45);

          if (!wide) {
            // phones: no hold, each credit plays in as it scrolls up
            rows.slice(1).forEach((row) =>
              gsap
                .timeline({ scrollTrigger: { trigger: row, start: "top 85%", toggleActions: "play none none reverse" }, defaults: { ease: "settle" } })
                .from(row.querySelector(".dash-x"), { scaleX: 0, duration: 0.9 }, 0)
                .from(row.querySelectorAll(".credit__label > *"), { autoAlpha: 0, x: -12, duration: 0.6, stagger: 0.06 }, 0.1)
                .from(row.querySelectorAll(".credit__name"), { yPercent: 60, autoAlpha: 0, duration: 0.6, stagger: 0.03 }, 0.15)
            );
            return () => title.revert();
          }

          // wide: hold the section and roll the credits past the reading line
          const list = q<HTMLElement>(".stack__list")[0];
          const focus = (i: number) => el.clientHeight * 0.46 - (rows[i].offsetTop + rows[i].offsetHeight / 2);
          let shown = 0;
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => `+=${(rows.length - 1) * 60}%`,
              pin: true,
              scrub: 0.8,
              snap: { snapTo: 1 / (rows.length - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const i = Math.round(self.progress * (rows.length - 1));
                if (i === shown) return;
                shown = i;
                gsap.to(counter, { duration: 0.6, scrambleText: { text: pad(i + 1), chars: "0123456789", speed: 0.6 } });
              },
            },
          });
          gsap.set(rows.slice(1), { opacity: 0.18 });
          rows.forEach((row, i) => {
            if (!i) return;
            const at = i - 1;
            // explicit start and end, so a resize recomputes both; only the first one renders up front
            tl.fromTo(list, { y: () => focus(i - 1) }, { y: () => focus(i), duration: 1, ease: "power2.inOut", immediateRender: i === 1 }, at)
              .to(rows[i - 1], { opacity: 0.18, duration: 0.45, ease: "none" }, at + 0.2)
              .to(row, { opacity: 1, duration: 0.45, ease: "none" }, at + 0.35)
              .from(row.querySelector(".dash-x"), { scaleX: 0, duration: 0.6, ease: "power2.out" }, at + 0.2)
              .from(row.querySelectorAll(".credit__label > *"), { autoAlpha: 0, x: -14, duration: 0.4, stagger: 0.06, ease: "power2.out" }, at + 0.35)
              .from(row.querySelectorAll(".credit__name"), { yPercent: 60, autoAlpha: 0, duration: 0.45, stagger: 0.035, ease: "power3.out" }, at + 0.4);
          });
          return () => title.revert();
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="stack" className="stack" aria-labelledby="stack-title">
      <span className="dash-x stack__dash" aria-hidden="true" />
      <div className="stack__head">
        <p className="label">Tech stack</p>
        <h2 id="stack-title" className="stack__title display">
          Liner notes
        </h2>
        <p className="stack__lead">Every record in the studio was made with these. The small number counts the projects each one shipped in.</p>
        <p className="stack__caption" aria-live="polite">
          {picked ? (
            <>
              <strong>{picked.tech.name}</strong> {usedIn(picked.tech)}
            </>
          ) : (
            <span className="label">Point at a tool to see where it shipped</span>
          )}
        </p>
        <p className="stack__meta label" aria-hidden="true">
          Credit <span className="stack__count">01</span> / {pad(CREDITS.length)}
        </p>
      </div>

      <div className="stack__roll">
        <dl className="stack__list">
          {CREDITS.map(({ group, credit }, row) => (
            <div key={group} className="credit">
              <span className="dash-x" aria-hidden="true" />
              <dt className="credit__label">
                <span className="label">{credit}</span>
                <span className="label credit__group">{group}</span>
              </dt>
              <dd className="credit__names">
                {stack
                  .filter((t) => t.group === group)
                  .map((t) => {
                    const n = projectsUsing(t).length;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`credit__name${picked?.tech.id === t.id ? " is-picked" : ""}`}
                        onMouseEnter={() => setPicked({ row, tech: t })}
                        onMouseLeave={() => setPicked(null)}
                        onFocus={() => setPicked({ row, tech: t })}
                        onBlur={() => setPicked(null)}
                        onClick={() => setPicked({ row, tech: t })}
                        aria-label={`${t.name}. ${usedIn(t)}`}
                      >
                        <t.Icon className="credit__icon" aria-hidden="true" />
                        {t.name}
                        {n > 0 && <sup className="label">{n}</sup>}
                      </button>
                    );
                  })}
              </dd>
              {/* phones: the note opens under its own credit */}
              {picked?.row === row && (
                <p className="credit__note">
                  <strong>{picked.tech.name}</strong> {usedIn(picked.tech)}
                </p>
              )}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
