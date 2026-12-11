"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { gsap, SplitText, contextSoon } from "@/lib/gsap";
import { STATIONS } from "@/data/records";
import { afterIntro } from "@/lib/intro";
import { warmStudioFiles } from "../studio/warm";

// three.js and the room (~10 MB of models and textures) load on the visitor's first scroll, tap or
// key press, not with the page, so the hero stays light
const PreviewScene = dynamic(() => import("../studio/PreviewScene"), { ssr: false });

// Section 02, the Vinyl Studio, seen from the home page: pinned while the camera glides through the
// room (door, the record ledges, along the top row, down to the turntable) and three captions take
// turns on the left. The last one opens the full first-person studio at /studio.
export default function StudioPreview() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const highlight = useRef(-1);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const WAKE = ["scroll", "wheel", "pointerdown", "keydown", "touchstart"] as const;
    const wake = () => {
      setNear(true);
      WAKE.forEach((t) => window.removeEventListener(t, wake));
    };
    WAKE.forEach((t) => window.addEventListener(t, wake, { passive: true }));
    // or after the intro, in idle time, so the room is loaded before the visitor scrolls to it
    const cancelWarm = afterIntro(wake);
    // its files download once the loader's panel is up (it's the section right under the hero), so an
    // early scroll only has to build the room. Not sooner: Lighthouse would count the download into
    // the loader's paint (LCP).
    const cancelFiles = afterIntro(warmStudioFiles, 1500);
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    seen.observe(el);

    const q = gsap.utils.selector(el);
    const undo = contextSoon(() => {
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, (c) => {
        if ((c.conditions as { still: boolean }).still) {
          progress.current = 0.35;
          return;
        }
        const caps = q(".studio-preview__cap");
        const splits = caps.map((cap) => SplitText.create(cap.querySelector(".studio-preview__title"), { type: "lines", mask: "lines", linesClass: "line", aria: "none" }));
        gsap.set(caps.slice(1), { autoAlpha: 0 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progress.current = self.progress;
              // the record the camera passes along the top row, then none
              const t = (self.progress - 0.45) / 0.3;
              highlight.current = t >= 0 && t < 1 ? Math.floor(t * 6) : -1;
            },
          },
          defaults: { ease: "none" },
        });
        // the first caption plays in as the section arrives (not scrubbed, so it's never caught halfway)
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top 65%", toggleActions: "play none none reverse" }, defaults: { ease: "settle" } })
          .from(q(".studio-preview__dash"), { scaleX: 0, duration: 1 }, 0)
          .from(caps[0].querySelector(".label"), { autoAlpha: 0, y: 12, duration: 0.6 }, 0.1)
          .from(splits[0].lines, { yPercent: 110, duration: 0.9, stagger: 0.08 }, 0.15)
          .from(caps[0].querySelector(".studio-preview__line"), { autoAlpha: 0, y: 16, duration: 0.7 }, 0.4);
        // the captions take turns: out goes one, in comes the next, lines rising from their masks
        const swap = (from: number, to: number, at: number) => {
          tl.to(caps[from], { autoAlpha: 0, y: -24, duration: 0.06 }, at);
          tl.set(caps[to], { autoAlpha: 1 }, at + 0.06);
          tl.from(splits[to].lines, { yPercent: 110, duration: 0.08, stagger: 0.015 }, at + 0.06);
          tl.from(caps[to].querySelectorAll(".label, .studio-preview__line, .studio-preview__cta"), { autoAlpha: 0, y: 16, duration: 0.06, stagger: 0.02 }, at + 0.08);
        };
        swap(0, 1, 0.32);
        swap(1, 2, 0.72);
        tl.to({}, { duration: 0.01 }, 0.99);
        return () => splits.forEach((s) => s.revert());
      });
    }, el);
    return () => {
      WAKE.forEach((t) => window.removeEventListener(t, wake));
      cancelWarm();
      cancelFiles();
      seen.disconnect();
      undo();
    };
  }, []);

  return (
    <section ref={root} id="studio" className="studio-preview" aria-labelledby="studio-title">
      {near && <PreviewScene progress={progress} highlight={highlight} active={active} />}
      <div className="studio-preview__shade" aria-hidden="true" />
      <span className="studio-preview__dash dash-x" aria-hidden="true" />
      <div className="studio-preview__caps">
        <div className="studio-preview__cap">
          <p className="label">Vinyl Studio</p>
          <h2 id="studio-title" className="studio-preview__title display">
            Every record
            <br />
            is a chapter.
          </h2>
          <p className="studio-preview__line">A room where my work lives as records, with the music I keep coming back to.</p>
        </div>
        <div className="studio-preview__cap" aria-hidden="true">
          <p className="label">{STATIONS.length} records · 2020 — now</p>
          <p className="studio-preview__title display">
            Oldest first,
            <br />
            newest last.
          </p>
          <p className="studio-preview__line">Studies and projects on the ledges. Pick one and it plays while its story opens.</p>
        </div>
        <div className="studio-preview__cap">
          <p className="label">Press play</p>
          <p className="studio-preview__title display">
            Drop the
            <br />
            needle.
          </p>
          <Link href="/studio" className="studio-preview__cta">
            Enter the studio <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
