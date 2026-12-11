"use client";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { NUMERALS } from "./numerals";
import { introReady } from "@/lib/intro";
import { ARRIVED } from "./SmoothScroll";

// The section numbers, as one fat blue shape that never sits still. In the hero it is a "1"
// (Modak's melty numerals); as the next section comes in it melts into a thick worm that wriggles
// across the screen on a random path and sets again as a "2" somewhere else, at its own size and
// tilt, and so on down the page. One path, morphed by MorphSVG and led by the scroll.

type Spot = { x: number; y: number; h: number; r: number }; // centre (viewport fractions), height (of the viewport), tilt (deg)

// each section's number has its own place, size and tilt, on purpose a little absurd
const SPOTS: Record<"wide" | "narrow", Spot[]> = {
  wide: [
    { x: 0.86, y: 0.84, h: 0.3, r: -12 }, // 1: leaning in the hero's empty corner
    { x: 0.9, y: 0.8, h: 0.26, r: 14 }, // 2: low on the right, by the speaker, tipped the other way
    { x: 0.16, y: 0.8, h: 0.32, r: -14 }, // 3: under the liner-notes heading, leaning back
    { x: 0.88, y: 0.89, h: 0.15, r: 34 }, // 4: small and falling over, under the passing paintings
    { x: 0.86, y: 0.2, h: 0.26, r: 9 }, // 5: up in the night sky, right of the stage
    { x: 0.54, y: 0.19, h: 0.22, r: -8 }, // 6: in the gap between the footer's headline and the pass
  ],
  narrow: [
    { x: 0.16, y: 0.67, h: 0.17, r: -12 },
    { x: 0.82, y: 0.15, h: 0.15, r: 14 },
    { x: 0.9, y: 0.9, h: 0.1, r: -14 },
    { x: 0.84, y: 0.88, h: 0.1, r: 34 },
    { x: 0.84, y: 0.12, h: 0.085, r: 9 },
    { x: 0.63, y: 0.08, h: 0.07, r: -8 },
  ],
};

const SECTIONS = ["#top", "#studio", "#stack", "#exhibition", "#stage", "#contact"];

/** A numeral moved to its spot: centred, scaled to the spot's height, tilted. */
function placeNumeral(i: number, s: Spot, W: number, H: number) {
  const { d, w, h } = NUMERALS[i];
  const k = (s.h * H) / h;
  const a = (s.r * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const out: string[] = [];
  let px: number | null = null;
  for (const tok of d.split(" ")) {
    if (/^[A-Z]$/.test(tok)) {
      out.push(tok);
      continue;
    }
    const v = Number(tok);
    if (px === null) {
      px = v;
      continue;
    }
    const x = (px - w / 2) * k;
    const y = (v - h / 2) * k;
    out.push((s.x * W + x * cos - y * sin).toFixed(1), (s.y * H + x * sin + y * cos).toFixed(1));
    px = null;
  }
  return out.join(" ");
}

/** A fat worm from a to b along a loose random curve, as one closed outline. */
function worm(a: [number, number], b: [number, number], W: number, H: number, thick: number, seed: number) {
  let t = seed * 9301 + 49297;
  const rnd = () => (t = (t * 9301 + 49297) % 233280) / 233280;
  const pts: [number, number][] = [a, [W * (0.12 + rnd() * 0.76), H * (0.15 + rnd() * 0.7)], [W * (0.12 + rnd() * 0.76), H * (0.15 + rnd() * 0.7)], b];
  // a smooth spine through the points (Catmull-Rom), sampled evenly
  const spine: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const [p1, p2] = [pts[i], pts[i + 1]];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 16; k++) {
      const u = k / 16;
      const f = (q0: number, q1: number, q2: number, q3: number) =>
        0.5 * (2 * q1 + (-q0 + q2) * u + (2 * q0 - 5 * q1 + 4 * q2 - q3) * u * u + (-q0 + 3 * q1 - 3 * q2 + q3) * u * u * u);
      spine.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  spine.push(b);
  const left: string[] = [];
  const right: string[] = [];
  spine.forEach((p, i) => {
    const q = spine[Math.min(spine.length - 1, i + 1)];
    const o = spine[Math.max(0, i - 1)];
    const [dx, dy] = [q[0] - o[0], q[1] - o[1]];
    const len = Math.hypot(dx, dy) || 1;
    const half = (thick / 2) * (0.75 + 0.25 * Math.sin(i * 0.5)); // a little lumpy, like a worm
    left.push(`${(p[0] - (dy / len) * half).toFixed(1)} ${(p[1] + (dx / len) * half).toFixed(1)}`);
    right.unshift(`${(p[0] + (dy / len) * half).toFixed(1)} ${(p[1] - (dx / len) * half).toFixed(1)}`);
  });
  return `M ${left.join(" L ")} L ${right.join(" L ")} Z`;
}

export default function SectionLine() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    const path = el?.querySelector("path");
    if (!el || !path) return;
    // opened at a section ("/#stack" from the studio's door): see `arrive` below
    const arrival = { pending: !!window.location.hash };
    const mm = gsap.matchMedia();
    mm.add(
      {
        wide: "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
        narrow: "(max-width: 760px) and (prefers-reduced-motion: no-preference)",
      },
      (c) => {
        const { wide } = c.conditions as { wide: boolean };
        const W = window.innerWidth;
        const H = window.innerHeight;
        el.setAttribute("viewBox", `0 0 ${W} ${H}`);
        const spots = SPOTS[wide ? "wide" : "narrow"];
        const shapes = spots.map((s, i) => placeNumeral(i, s, W, H));
        const centre = (s: Spot): [number, number] => [s.x * W, s.y * H];
        const thick = Math.min(W, H) * (wide ? 0.07 : 0.09);
        path.setAttribute("d", shapes[0]);

        // the whole journey on one paused timeline: number, worm, number… one unit per hand-over
        const tl = gsap.timeline({ paused: true });
        for (let i = 0; i < shapes.length - 1; i++) {
          tl.to(path, { morphSVG: worm(centre(spots[i]), centre(spots[i + 1]), W, H, thick, i + 5), duration: 0.5, ease: "sine.inOut" }, i).to(
            path,
            { morphSVG: shapes[i + 1], duration: 0.5, ease: "power3.out" },
            i + 0.5
          );
        }

        // the "1" pops in once the hero has settled (counted from when the first-visit loader opens)
        if (arrival.pending) gsap.set(el, { autoAlpha: 0 });
        else {
          const [x0, y0] = centre(spots[0]);
          const pop = gsap.from(path, { scale: 0, rotation: -40, svgOrigin: `${x0} ${y0}`, duration: 1.1, ease: "back.out(2)", delay: 2.6, paused: true });
          introReady.then(() => pop.restart(true));
        }

        // Where the journey should be: each section adds 0..1 as it comes up (top of the screen's
        // bottom to the top). The shape follows that target on its own clock, eased and with a
        // speed limit, so a quick scroll to the next section still melts through in order instead
        // of sticking and snapping.
        const triggers = SECTIONS.slice(1).map((sel) => ScrollTrigger.create({ trigger: sel, start: "top bottom", end: "top top" }));
        let now = triggers.reduce((sum, t) => sum + t.progress, 0);
        tl.time(now);
        const MAX_SPEED = 1.25; // hand-overs per second

        // More than a section away (back to top, a menu link, a hard flick): the number waits for
        // the page to settle, then melts straight to where it landed (6 to 1, not 6, 5, 4, 3, 2, 1).
        let hop: gsap.core.Timeline | undefined;
        let last = now;
        let still = 0;
        const jump = (target: number) => {
          const from = path.getAttribute("d")!;
          tl.time(target);
          const to = path.getAttribute("d")!;
          path.setAttribute("d", from);
          const [a, b] = [now, target].map((v) => Math.min(spots.length - 1, Math.max(0, Math.round(v))));
          hop = gsap
            .timeline({
              onComplete: () => {
                now = target;
                tl.time(now);
                hop = undefined;
              },
            })
            .to(path, { morphSVG: worm(centre(spots[a]), centre(spots[b]), W, H, thick, a * 7 + b), duration: 0.5, ease: "sine.inOut" })
            .to(path, { morphSVG: to, duration: 0.5, ease: "power3.out" });
        };

        // Opened at a section, the number stays hidden while the page lands there, then is simply
        // that section's number: no pop, and no melting over from the "1".
        const arrive = () => {
          arrival.pending = false;
          now = last = triggers.reduce((sum, t) => sum + t.progress, 0);
          tl.time(now);
          gsap.to(el, { autoAlpha: 1, duration: 0.45, ease: "power1.out" });
        };
        if (arrival.pending) window.addEventListener(ARRIVED, arrive, { once: true });

        const follow = (_: number, deltaMs: number) => {
          const target = triggers.reduce((sum, t) => sum + t.progress, 0);
          still = Math.abs(target - last) < 0.001 ? still + deltaMs : 0;
          last = target;
          if (hop || arrival.pending) return;
          const gap = target - now;
          if (Math.abs(gap) < 0.0005) return;
          if (Math.abs(gap) > 1.2) {
            if (still > 150) jump(target);
            return;
          }
          const dt = Math.min(deltaMs, 100) / 1000;
          const step = gap * (1 - Math.exp(-dt * 3.5));
          now += Math.sign(step) * Math.min(Math.abs(step), MAX_SPEED * dt);
          tl.time(now);
        };
        gsap.ticker.add(follow);

        // over the footer's inverted block, swap the number's colours
        const inverse = ScrollTrigger.create({ trigger: SECTIONS[SECTIONS.length - 1], start: "top 50%", toggleClass: { targets: el, className: "is-inverse" } });
        return () => {
          gsap.ticker.remove(follow);
          window.removeEventListener(ARRIVED, arrive);
          hop?.kill();
          triggers.forEach((t) => t.kill());
          inverse.kill();
          tl.kill();
        };
      }
    );
    return () => mm.revert();
  }, []);

  return (
    <svg ref={svg} className="section-line" aria-hidden="true">
      <path />
    </svg>
  );
}
