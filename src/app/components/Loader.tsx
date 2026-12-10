"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { INTRO_STORAGE_KEY, openIntro } from "@/lib/intro";

// The first-visit loader: a panel in the inverted colours with a big count. It counts to 90, waits
// there until the fonts and the page have loaded (4 s at most), runs on to 100, then lifts away
// while the hero's intro starts underneath. Shown once per session (see introInitScript).

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const pageLoaded = () => new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || html.dataset.intro !== "play") {
      openIntro();
      setGone(true);
      return;
    }
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {}
    const count = el.querySelector<HTMLElement>(".loader__count")!;
    const bar = el.querySelector<HTMLElement>(".loader__bar")!;
    const n = { v: 0 };
    const draw = () => {
      count.textContent = pad(n.v);
      bar.style.transform = `scaleX(${n.v / 100})`;
    };
    const fill = (to: number, duration: number) => new Promise<void>((r) => void gsap.to(n, { v: to, duration, ease: "power2.out", onUpdate: draw, onComplete: r }));
    const ready = Promise.race([Promise.all([document.fonts.ready, pageLoaded()]), sleep(4000)]);
    let cancelled = false;

    (async () => {
      await fill(90, 1.1);
      await ready;
      if (cancelled) return;
      await fill(100, 0.35);
      if (cancelled) return;
      // the hero starts as the panel lifts
      openIntro();
      gsap
        .timeline({
          onComplete: () => {
            // coming back to the home page without a reload doesn't play it again
            html.dataset.intro = "done";
            setGone(true);
          },
        })
        .to(count, { yPercent: -40, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 0)
        .to(el, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, 0.15);
    })();

    return () => {
      cancelled = true;
      gsap.killTweensOf([n, count, el]);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" aria-hidden="true">
      <div className="loader__row label">
        <span>Track Record</span>
        <span>Loading</span>
      </div>
      <div>
        <p className="loader__count display">00</p>
        <span className="loader__bar" />
        <div className="loader__row label">
          <span>Imam Bahy Putra Susetyo</span>
          <span>Portfolio {new Date().getFullYear()}</span>
        </div>
      </div>
    </div>
  );
}
