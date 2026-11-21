"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import IntroSection from "./IntroSection";
import MapSection from "./MapSection";
import TechStackSection from "./TechStackSection";
import { BEAT, BEAT_REDUCED, STAGE_TRIGGER_ID } from "./stage";
import { MAP_RAIL, MAP_SIZE, MAP_TRAIN } from "../map/BekasiMap";
import { Train, TRAIN_BOX } from "../map/MapDoodles";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

/**
 * Where the map's artwork lands on screen. Mirrors the CSS: the map covers the stage
 * (`slice`), except on portrait/narrow screens where it keeps full height and pans sideways.
 */
function mapLayout(stage: HTMLElement) {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const pans = w / h <= 1.3; // matches @media (max-aspect-ratio: 13/10)
  const scale = pans ? h / MAP_SIZE.h : Math.max(w / MAP_SIZE.w, h / MAP_SIZE.h);
  const viewport = stage.querySelector<HTMLElement>(".map-viewport");
  return {
    scale,
    offsetX: pans ? -(viewport?.scrollLeft ?? 0) : (w - MAP_SIZE.w * scale) / 2,
    offsetY: pans ? 0 : (h - MAP_SIZE.h * scale) / 2,
  };
}

// Pinned home stage, played by scrolling: intro →(card flip)→ Bekasi map →(train ride, camera pan)→ tech stack;
// the train carries on round a bend down to the education line below.
export default function IntroMapFlip() {
  const stageRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const techRef = useRef<HTMLDivElement>(null);
  const trainRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    const front = frontRef.current;
    const back = backRef.current;
    const tech = techRef.current;
    const train = trainRef.current;
    const mapTrain = stage?.querySelector<SVGGElement>(".map-train");
    const bendRails = stage?.querySelector<SVGPathElement>(".tech-bend__rails");
    const bendTies = stage?.querySelector<SVGPathElement>(".tech-bend__ties");
    if (!stage || !card || !front || !back || !tech || !train || !mapTrain || !bendRails || !bendTies) return;

    // One train makes the whole trip: it takes over from the map's train at the exact same spot
    // and size, the tech panel's rail sits at the map rail's height, and the bend down from it lines
    // up with the education line below (sizes are shared through CSS variables on <html>).
    const ridePath: { x: number; y: number }[] = [];
    const layout = () => {
      const { scale, offsetX, offsetY } = mapLayout(stage);
      const root = document.documentElement.style;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const railTop = offsetY + MAP_RAIL.top * scale;
      const gap = (MAP_RAIL.bottom - MAP_RAIL.top) * scale;
      const railX = Math.max(28, w * 0.045); // x of the vertical (education) line
      const trainW = TRAIN_BOX.w * scale;
      const trainH = TRAIN_BOX.h * scale;
      const trainTop = offsetY + (MAP_TRAIN.y + TRAIN_BOX.y) * scale;
      root.setProperty("--rail-top", `${railTop}px`);
      root.setProperty("--rail-gap", `${gap}px`);
      root.setProperty("--tie-gap", `${MAP_RAIL.tieGap * scale}px`);
      root.setProperty("--rail-x", `${railX}px`);
      root.setProperty("--train-len", `${trainW}px`);
      root.setProperty("--train-thick", `${trainH}px`);
      train.style.width = `${trainW}px`;
      train.style.height = `${trainH}px`;
      train.style.top = `${trainTop}px`;
      const trainStartX = offsetX + (MAP_TRAIN.x + TRAIN_BOX.x) * scale;

      // the bend: from the tech panel's rail, a quarter turn down onto the education line
      const radius = Math.max(60, 120 * scale);
      const railY = railTop + gap / 2;
      const bend = { x: railX + radius, y: railY + radius }; // centre of the quarter circle
      const curve = (r: number) =>
        `M${bend.x} ${bend.y - r} A${r} ${r} 0 0 0 ${bend.x - r} ${bend.y} V${h + 10}`;
      bendRails.setAttribute("d", `${curve(radius + gap / 2)} ${curve(radius - gap / 2)}`);
      bendTies.setAttribute("d", curve(radius));
      root.setProperty("--bend-start", `${bend.x}px`);

      // the train's ride, as translate values: level from where it takes over from the map's train
      // (so autoRotate starts at exactly 0°), straight into the bend, round it, then down the line.
      // MotionPath starts an array path from the element's current x/y, so the train is placed at the
      // hand-over point and the path lists only the points after it.
      const midY = trainTop + trainH / 2; // train centre on the horizontal rail
      const at = (cx: number, cy: number) => ({ x: cx - trainW / 2, y: cy - midY });
      gsap.set(train, { x: trainStartX, y: 0, rotation: 0 });
      ridePath.length = 0;
      ridePath.push(at(bend.x, midY));
      for (let i = 1; i <= 8; i++) {
        const angle = Math.PI * 1.5 - (i / 8) * (Math.PI / 2); // 270° (top of the bend) → 180° (left side)
        ridePath.push(at(bend.x + radius * Math.cos(angle), midY + radius + radius * Math.sin(angle)));
      }
      ridePath.push(at(railX, h + trainW / 2));
    };
    layout();

    // The hand-over point only moves when the map itself is panned (narrow screens), so re-measure on
    // that rather than on every scroll frame (writing the CSS variables restyles the whole page).
    let rideTween: gsap.core.Tween | undefined;
    let beforeDeparture = true;
    const mapViewport = stage.querySelector(".map-viewport");
    const onMapPan = () => {
      if (!beforeDeparture) return;
      layout();
      rideTween?.invalidate();
    };
    mapViewport?.addEventListener("scroll", onMapPan, { passive: true });

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
        mobile: "(max-width: 768px)",
      },
      (context) => {
        const { reduce, mobile } = context.conditions as { reduce: boolean; mobile: boolean };
        const beats = reduce ? BEAT_REDUCED : BEAT;
        // The train's single run from the map down to the education line (not used with reduced motion).
        // curviness 0: straight segments (the bend is already finely sampled), so it starts exactly level.
        // It pulls away gently and eases round the bend rather than accelerating all the way, and its
        // wheels turn with the distance covered.
        const wheels = train.querySelectorAll(".train-wheel");
        gsap.set(wheels, { transformOrigin: "50% 50%" });
        const ride = reduce
          ? undefined
          : gsap.to(train, {
              motionPath: { path: ridePath, autoRotate: 180, curviness: 0 },
              ease: "sine.inOut",
              duration: BEAT.ride,
              onUpdate() {
                gsap.set(wheels, { rotation: this.progress() * -1440 });
              },
            });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: STAGE_TRIGGER_ID,
            trigger: stage,
            start: "top top",
            // a longer pin and a softer scrub: the flip, the ride and the pan play out unhurried
            end: () => `+=${window.innerHeight * beats.end * (mobile ? 0.8 : 1)}`,
            pin: true,
            scrub: reduce ? true : 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: layout,
            onUpdate: (self) => {
              // Uses scroll progress, not tl.time(), which lags behind while scrubbing.
              const t = self.progress * tl.duration();
              // Only the scene that is showing is interactive (pointer, keyboard, screen readers).
              front.inert = t >= beats.mapActive;
              back.inert = t < beats.mapActive || t >= beats.techActive;
              tech.inert = t < beats.techActive;
              beforeDeparture = t < BEAT.trainDeparts;
            },
          },
        });

        if (reduce) {
          gsap.set(back, { rotateY: 0, autoAlpha: 0 });
          gsap.set(tech, { xPercent: 100, autoAlpha: 0 });
          tl.to(front, { autoAlpha: 0, duration: 0.5 }, 0)
            .to(back, { autoAlpha: 1, duration: 0.5 }, 0.5)
            .to(back, { autoAlpha: 0, duration: 0.5 }, BEAT_REDUCED.techFade)
            .to(tech, { autoAlpha: 1, duration: 0.5 }, BEAT_REDUCED.techFade + 0.5)
            .to({}, { duration: 0.4 });
          return;
        }

        tl.to(card, { rotateY: 90, scale: 0.82, "--edge": 1, ease: "power1.in", duration: 1 }, BEAT.flip)
          .to(card, { rotateY: 180, scale: 1, "--edge": 0, ease: "power1.out", duration: 1 })
          // hand-over: the map's train is swapped for the identical travelling one, which sets off
          .set(mapTrain, { autoAlpha: 0 }, BEAT.trainDeparts)
          .set(train, { autoAlpha: 1 }, BEAT.trainDeparts)
          .add((rideTween = ride!), BEAT.trainDeparts)
          // the camera follows it west: the map slides out right, the tech stack slides in from the left
          .to(card, { xPercent: 100, ease: "power2.inOut", duration: 1.2 }, BEAT.pan)
          .fromTo(tech, { xPercent: 0 }, { xPercent: 100, ease: "power2.inOut", duration: 1.2 }, BEAT.pan)
          .to({}, { duration: BEAT.end - (BEAT.trainDeparts + BEAT.ride) });
      }
    );

    return () => {
      mapViewport?.removeEventListener("scroll", onMapPan);
      mm.revert();
    };
  }, []);

  return (
    <section ref={stageRef} className="flip-stage">
      <div ref={cardRef} className="flip-card">
        <div ref={frontRef} className="flip-face flip-face--front">
          <IntroSection />
        </div>
        <div ref={backRef} className="flip-face flip-face--back" inert>
          <MapSection />
        </div>
      </div>
      <div ref={techRef} className="tech-panel" inert>
        <TechStackSection />
        {/* the bend from the tech panel's rail down to the education line (paths set in layout()) */}
        <svg className="tech-bend" aria-hidden="true">
          <path className="tech-bend__ties" />
          <path className="tech-bend__rails" />
        </svg>
      </div>
      {/* the KRL that rides from the map's station, round the bend, down to the education line */}
      <svg
        ref={trainRef}
        className="stage-train"
        viewBox={`${TRAIN_BOX.x} ${TRAIN_BOX.y} ${TRAIN_BOX.w} ${TRAIN_BOX.h}`}
        aria-hidden="true"
      >
        <g stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
          <Train x={0} y={0} />
        </g>
      </svg>
    </section>
  );
}
