"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import HeroDoodle from "../HeroDoodle";
import { projects } from "@/data/projects";
import { stack } from "@/data/stack";
import { education } from "@/data/education";
import { BEAT, BEAT_REDUCED, STAGE_TRIGGER_ID } from "./stage";

type Target = { beat: "map" | "tech" } | { selector: string };

// The page's sections as a departure board: each row takes you there.
const DEPARTURES: { no: string; to: string; info: string; status: string; target: Target }[] = [
  { no: "01", to: "Project map", info: `${projects.length} projects`, status: "Boarding", target: { beat: "map" } },
  { no: "02", to: "Tech stack", info: `${stack.length} tools`, status: "On time", target: { beat: "tech" } },
  { no: "03", to: "Education", info: `${education.length} stops`, status: "On time", target: { selector: "#education" } },
  { no: "04", to: "Festival", info: "Writing", status: "On time", target: { selector: "#festival" } },
  { no: "05", to: "Contact", info: "Say hi", status: "Last stop", target: { selector: "#contact" } },
];

const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const wibTime = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).format(new Date());

function scrollToY(y: number) {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo(y, true);
  else window.scrollTo({ top: y, behavior: "smooth" });
}

function go(target: Target) {
  if ("selector" in target) {
    const el = document.querySelector<HTMLElement>(target.selector);
    const smoother = ScrollSmoother.get();
    if (el && smoother) smoother.scrollTo(el, true, "top top");
    else if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY);
    return;
  }
  // Inside the pinned stage: land where the flip (map) or the camera pan (tech stack) has finished.
  const st = ScrollTrigger.getById(STAGE_TRIGGER_ID);
  if (!st) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const at = reduce
    ? { map: BEAT_REDUCED.mapActive, tech: BEAT_REDUCED.techActive + 0.4, end: BEAT_REDUCED.end }
    : { map: BEAT.mapSettled, tech: BEAT.techSettled, end: BEAT.end };
  scrollToY(st.start + (st.end - st.start) * (at[target.beat] / at.end));
}

// Home: Platform 1, laid out like an editorial poster: one big statement, small facts scattered
// around it, the departure board (the page's contents) as a flat list, and the doodle on a bench.
export default function IntroSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState<string | null>(null);
  // Narrow screens have no room above the platform (the board spans the width), so the doodle
  // stands beside the "currently at" line instead of on the platform bench.
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // live Jakarta time on the board (client only, so server and browser markup match)
  useEffect(() => {
    setTime(wibTime());
    const id = window.setInterval(() => setTime(wibTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = gsap.utils.selector(root);
    const flaps: number[] = [];

    const ctx = gsap.context(() => {
      gsap.from(q(".home__line"), { yPercent: 110, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.15 });
      gsap.from(q(".home__fact, .home__ctas"), { y: 16, opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.45 });
      gsap.from(q(".home__count"), { scale: 0, duration: 0.5, ease: "back.out(2)", stagger: 0.1, delay: 0.7 });
      gsap.from(q(".board__row, .board__head"), { x: 30, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.06, delay: 0.35 });
      gsap.from(q(".home__bench"), { y: 40, opacity: 0, duration: 0.6, ease: "back.out(1.6)", delay: 0.8 });
    }, root);

    // split-flap: each board cell spins through letters before settling, row by row
    (q("[data-flap]") as HTMLElement[]).forEach((el, i) => {
      const text = el.dataset.flap ?? "";
      const start = performance.now() + 450 + i * 70;
      const settleMs = 650;
      const frame = (now: number) => {
        const t = now - start;
        if (t < 0) {
          flaps.push(requestAnimationFrame(frame));
          return;
        }
        const settled = Math.floor((t / settleMs) * text.length);
        el.textContent = [...text]
          .map((c, k) => (k < settled || c === " " ? c : FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)]))
          .join("");
        if (settled < text.length) flaps.push(requestAnimationFrame(frame));
        else el.textContent = text;
      };
      flaps.push(requestAnimationFrame(frame));
    });

    return () => {
      flaps.forEach(cancelAnimationFrame);
      (q("[data-flap]") as HTMLElement[]).forEach((el) => (el.textContent = el.dataset.flap ?? ""));
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="home">
      <div className="home__inner">
        <p className="home__fact home__kicker">Now boarding · Platform 1</p>
        <p className="home__fact home__who">
          Imam Bahy
          <span>Fullstack web developer</span>
        </p>

        <h1 className="home__title">
          <span className="home__mask">
            <span className="home__line">I build web apps</span>
          </span>
          <span className="home__mask">
            <span className="home__line">end to end.</span>
          </span>
        </h1>

        <p className="home__fact home__stack">Laravel · Express · Next.js</p>
        <p className="home__fact home__now">
          Currently at Notch, migrating UNICEF Indonesia&apos;s website.
        </p>

        <div className="home__fact home__counts">
          <ul>
            {[
              [projects.length, "projects"],
              [stack.length, "tools"],
              [education.length, "stops"],
            ].map(([n, label]) => (
              <li key={label} className="home__count">
                <span>{String(n).padStart(2, "0")}</span>
                <span className="sr-only"> {label}</span>
              </li>
            ))}
          </ul>
          <p aria-hidden="true">Projects · Tools · Stops</p>
        </div>

        <div className="home__ctas">
          <button type="button" className="home__cta home__cta--primary" onClick={() => go({ beat: "map" })}>
            View my projects ↓
          </button>
          <button type="button" className="home__cta" onClick={() => go({ selector: "#contact" })}>
            Get in touch
          </button>
        </div>

        {narrow && <HeroDoodle className="home__doodle-narrow" />}

        <section className="board" aria-label="Sections of this page">
          <header className="board__head">
            <span>Departures</span>
            <span className="board__clock" aria-label="Local time, WIB">
              WIB {time ?? "--:--"}
            </span>
          </header>
          <ul className="board__rows">
            {DEPARTURES.map((d, i) => (
              <li key={d.no}>
                <button type="button" className="board__row" onClick={() => go(d.target)}>
                  <span className="board__no">{d.no}</span>
                  <span className="board__to" data-flap={d.to.toUpperCase()}>
                    {d.to.toUpperCase()}
                  </span>
                  <span className="board__info">{d.info}</span>
                  <span className={`board__status${i === 0 ? " board__status--now" : ""}`}>{d.status}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* the platform: the doodle waits on a bench; the rail runs along the bottom */}
      <div className="home__platform" aria-hidden="true">
        <div className="home__bench">
          {!narrow && <HeroDoodle className="home__doodle" />}
          <svg className="home__bench-seat doodle" viewBox="0 0 220 70">
            <g stroke="var(--ink)" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
              <path fill="var(--scratch)" d="M6 9 C70 7 150 10 214 8 L213 22 C150 23 70 21 7 23 Z" />
              <path fill="none" d="M26 22 C27 36 25 50 26 64 M194 22 C193 36 195 50 194 64 M17 64 C22 65 29 63 35 64 M185 64 C191 65 197 63 203 64" />
            </g>
          </svg>
        </div>
        <p className="home__hint">Scroll to depart ↓</p>
      </div>
    </div>
  );
}
