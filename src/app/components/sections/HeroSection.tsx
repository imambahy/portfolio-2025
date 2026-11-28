"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { projects } from "@/data/projects";
import { stack } from "@/data/stack";
import { education } from "@/data/education";
import { MeltingRecord } from "../doodles/Absurd";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");
const YEARS = ["23", "24", "25", "26"];

/** The cover: the melting record as a sun over the sea, the catalogue print, and a sticker on the
 * shrink-wrap. The record itself sits behind it, peeking out of the sleeve. */
function Sleeve() {
  return (
    <div className="hero__sleeve-wrap" aria-hidden="true">
      <div className="hero__vinyl">
        <span className="hero__vinyl-label">RJ</span>
      </div>
      <div className="hero__sleeve">
        <p className="hero__sleeve-top">
          <span>RJ-01</span>
          <span>33⅓ RPM · Side A</span>
        </p>
        <MeltingRecord className="hero__sun" />
        <svg className="hero__sea doodle" viewBox="0 0 300 60" preserveAspectRatio="none">
          <g fill="none" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round">
            <path d="M6 14 C40 6 60 22 96 14 S150 6 186 14 S250 22 294 12" />
            <path d="M20 34 C54 26 76 42 110 34 S166 26 200 34 S256 42 284 32" />
            <path d="M40 52 C70 46 90 58 122 52 S176 46 206 52 S250 56 268 50" />
          </g>
        </svg>
        <p className="hero__sleeve-bottom">
          <span>Imam Bahy</span>
          <span>Rekam Jejak</span>
        </p>
        <p className="hero__sticker">
          Occasionally
          <br />
          vibe-coded
        </p>
      </div>
    </div>
  );
}

/** Lines that rise out of their masks on arrival. */
const Lines = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map((line) => (
      <span key={line} className="hero__mask">
        <span className="hero__line">{line}</span>
      </span>
    ))}
  </>
);

// Home: the record's sleeve (see docs/studio-concept-design.md). The back of the sleeve on the left,
// set as one tidy column (catalogue, title, role, then what's playing now and when it was recorded),
// the cover art on the right. No pin: as you scroll on, the column drifts up in layers and the record
// slides out of the sleeve, drops and rolls away down the page.
export default function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = gsap.utils.selector(root);

    const mm = gsap.matchMedia();
    mm.add(
      {
        wide: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
        narrow: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { wide } = context.conditions as { wide: boolean };
        // arrival: every line rises out of its mask, the cover drops in, the sticker slaps on
        gsap.from(q(".hero__line"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.05, delay: 0.1 });
        gsap.from(q(".hero__year"), { scale: 0, duration: 0.8, ease: "expo.out", stagger: 0.08, delay: 0.5 });
        gsap.from(q(".hero__sleeve"), { y: 60, rotation: -4, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.2 });
        gsap.from(q(".hero__vinyl"), { xPercent: -30, duration: 1.4, ease: "expo.out", delay: 0.5 });
        gsap.from(q(".hero__sticker"), { scale: 0, rotation: -40, duration: 0.9, ease: "back.out(2)", delay: 1.1 });

        // the record: out of the sleeve, then off it rolls (on a phone the sleeve comes after the
        // words, so the record follows the sleeve rather than the whole hero)
        const vinyl = gsap.timeline({
          scrollTrigger: { trigger: wide ? root : q(".hero__sleeve-wrap")[0], start: wide ? "top top" : "center 45%", end: "bottom top", scrub: 1, invalidateOnRefresh: true },
        });
        vinyl
          .to(q(".hero__vinyl"), { xPercent: 34, rotation: 220, ease: "power1.out", duration: 0.35 })
          .to(q(".hero__vinyl"), { y: () => window.innerHeight * 0.55, xPercent: -320, rotation: "-=900", ease: "power1.in", duration: 0.65 })
          .to(q(".hero__vinyl"), { opacity: 0, ease: "none", duration: 0.2 }, 0.8);

        if (!wide) return;
        // leaving: the column comes apart in layers, the cover lifts away
        const exit = gsap.timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 1, invalidateOnRefresh: true } });
        q("[data-depth]").forEach((el) => exit.to(el, { y: -Number((el as HTMLElement).dataset.depth) * 160, opacity: 0.3, ease: "none" }, 0));
        exit.to(q(".hero__sleeve"), { y: -110, rotation: -3, ease: "none" }, 0);
      }
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} className="hero" aria-label="Introduction">
      <h1 className="sr-only">Imam Bahy Putra Susetyo, fullstack software engineer</h1>
      <div className="hero__text">
        <p className="hero__meta" data-depth="0.3">
          <Lines lines={["LP · RJ-01 · 2023 — now", `${pad(projects.length)} tracks (projects) · ${pad(stack.length)} instruments (tools) · ${pad(education.length)} sessions (studies)`]} />
        </p>
        <p className="hero__title" data-depth="0.8" aria-hidden="true">
          <Lines lines={["Rekam", "Jejak"]} />
        </p>
        <p className="hero__role" data-depth="1">
          <Lines lines={["Fullstack software engineer,", "shipping to production", "(occasionally on vibes)"]} />
        </p>
        <div className="hero__foot" data-depth="0.6">
          <p className="hero__now">
            <Lines lines={["Currently at Notch,", "building UNICEF", "Indonesia's donations"]} />
          </p>
          <div className="hero__when">
            <ul className="hero__years" aria-label="Years active">
              {YEARS.map((y) => (
                <li key={y} className="hero__year">
                  &rsquo;{y}
                </li>
              ))}
            </ul>
            <p className="hero__small">
              <Lines lines={["Recorded '23 — '26", "NestJS & Go APIs · React & Next.js"]} />
            </p>
          </div>
        </div>
      </div>
      <Sleeve />
    </section>
  );
}
