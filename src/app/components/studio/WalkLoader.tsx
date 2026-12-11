"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useProgress } from "@react-three/drei";
import { gsap } from "@/lib/gsap";

// The studio runs on the client only (three.js needs the browser).
const load = () => import("./Walk");
const Walk = dynamic(load, { ssr: false });

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

export default function WalkLoader() {
  return (
    <>
      <Walk />
      <StudioLoader />
    </>
  );
}

// The same panel as the home page's first-visit loader, over the studio until its code, models and
// textures are in and the room has drawn its first frames, then it lifts away. The count follows
// three.js's loading manager; the heavy rigged person loads later and isn't waited for.
function StudioLoader() {
  const root = useRef<HTMLDivElement>(null);
  const n = useRef({ v: 0 });
  const leaving = useRef(false);
  const [code, setCode] = useState(false);
  const [gone, setGone] = useState(false);
  const { active, progress } = useProgress();

  useEffect(() => void load().then(() => setCode(true)), []);

  const draw = () => {
    const el = root.current;
    if (!el) return;
    el.querySelector(".loader__count")!.textContent = pad(n.current.v);
    el.querySelector<HTMLElement>(".loader__bar")!.style.transform = `scaleX(${n.current.v / 100})`;
  };

  // runs toward the loading manager's progress, short of 100 until everything is in
  useEffect(() => {
    if (leaving.current) return;
    const to = code ? Math.min(95, Math.max(10, progress)) : 5;
    const tween = gsap.to(n.current, { v: to, duration: 0.6, ease: "power2.out", onUpdate: draw });
    return () => void tween.kill();
  }, [code, progress]);

  // nothing loading for half a second (models load in waves) and the room has had time to draw
  // (once it starts lifting it finishes, even if something else starts loading meanwhile)
  const done = code && !active;
  useEffect(() => {
    const el = root.current;
    if (!done || !el) return;
    const t = window.setTimeout(() => {
      if (leaving.current) return;
      leaving.current = true;
      gsap.killTweensOf(n.current);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap
        .timeline({ onComplete: () => setGone(true) })
        .to(n.current, { v: 100, duration: 0.35, ease: "power2.out", onUpdate: draw })
        .to(el.querySelector(".loader__count"), { yPercent: -40, autoAlpha: 0, duration: 0.5, ease: "power3.in" })
        // wiped up with clip-path, not moved: a transform here is counted as a layout shift on this page
        .fromTo(el, { clipPath: "inset(0% 0% 0% 0%)" }, still ? { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 0, duration: 0.3 } : { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "power4.inOut" }, "<0.15");
    }, 500);
    return () => window.clearTimeout(t);
  }, [done]);

  if (gone) return null;
  return (
    <div ref={root} className="loader loader--on" aria-hidden="true">
      <div className="loader__row label">
        <span>Vinyl Studio</span>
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
