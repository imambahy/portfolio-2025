"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { education } from "@/data/education";
import { Train, TRAIN_BOX } from "../map/MapDoodles";

gsap.registerPlugin(ScrollTrigger);

/** The train's top rides at this fraction of the viewport height while the timeline scrolls. */
const TRAIN_RIDE_AT = 0.4;

// Education as a vertical KRL line: the train that left the tech stack comes down this rail,
// lighting each station as its nose passes and bringing the station's card in.
export default function TimelineSection() {
  const rootRef = useRef<HTMLElement>(null);
  const trainRef = useRef<SVGSVGElement>(null);
  const litRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const train = trainRef.current;
    const lit = litRef.current;
    if (!root || !train || !lit) return;
    const q = gsap.utils.selector(root);

    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      const { reduce } = context.conditions as { reduce: boolean };
      const rideTop = () => window.innerHeight * TRAIN_RIDE_AT;
      const noseAt = () => rideTop() + train.getBoundingClientRect().height;

      if (reduce) {
        // no travelling train: the whole line is lit and every station is shown
        gsap.set(train, { autoAlpha: 0 });
        gsap.set(lit, { scaleY: 1 });
        q(".timeline__stop").forEach((el) => el.classList.add("is-reached"));
        return;
      }

      // Light the line behind the train and every station its nose has passed. Driven by the train's
      // own animation updates, so it stays in step with the train even while the scrub catches up.
      // Geometry is measured once per refresh; each frame only does arithmetic (no layout reads).
      const rail = root.querySelector<HTMLElement>(".timeline__rail")!;
      const stops = (q(".timeline__marker") as HTMLElement[]).map((marker) => ({
        stop: marker.closest(".timeline__stop")!,
        marker,
        y: 0, // marker centre, px from the top of the rail
        reached: false,
      }));
      let railHeight = 1;
      let trainHeight = 0;
      const measure = () => {
        const top = rail.getBoundingClientRect().top;
        railHeight = rail.clientHeight || 1;
        trainHeight = train.getBoundingClientRect().height;
        stops.forEach((s) => {
          const b = s.marker.getBoundingClientRect();
          s.y = b.top + b.height / 2 - top;
        });
      };
      const wheels = train.querySelectorAll(".train-wheel");
      gsap.set(wheels, { transformOrigin: "50% 50%" });
      const sync = () => {
        const nose = Number(gsap.getProperty(train, "y")) + trainHeight; // px from the rail top
        gsap.set(lit, { scaleY: gsap.utils.clamp(0, 1, nose / railHeight) });
        gsap.set(wheels, { rotation: -nose * 1.2 }); // the wheels turn with the distance travelled
        stops.forEach((s) => {
          const reached = s.y <= nose;
          if (reached !== s.reached) s.stop.classList.toggle("is-reached", (s.reached = reached));
        });
      };

      // the train keeps its top at TRAIN_RIDE_AT of the viewport, i.e. it travels down the rail with the scroll
      gsap.to(train, {
        y: () => rail.clientHeight - train.getBoundingClientRect().height,
        ease: "none",
        onUpdate: sync,
        scrollTrigger: {
          trigger: root,
          start: () => `top ${rideTop()}px`,
          end: () => `bottom ${rideTop() + train.getBoundingClientRect().height}px`,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: () => {
            measure();
            sync();
          },
        },
      });
      // each station's card swings in as the train's nose reaches it
      q(".timeline__stop").forEach((stop) => {
        gsap.from(stop.querySelector(".timeline__card"), {
          x: 60,
          rotation: 3,
          opacity: 0,
          duration: 0.6,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: stop, start: () => `top ${noseAt()}px`, toggleActions: "play none none reverse" },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} id="education" className="timeline" aria-labelledby="timeline-title">
      <div className="timeline__rail" aria-hidden="true">
        <div ref={litRef} className="timeline__lit" />
      </div>
      <svg
        ref={trainRef}
        className="timeline__train"
        viewBox={`${TRAIN_BOX.y} ${-(TRAIN_BOX.x + TRAIN_BOX.w)} ${TRAIN_BOX.h} ${TRAIN_BOX.w}`}
        aria-hidden="true"
      >
        {/* the same KRL, turned nose-down */}
        <g transform="rotate(-90)" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
          <Train x={0} y={0} />
        </g>
      </svg>

      <header className="timeline__header">
        <p className="timeline__kicker">Line 2 · next stops</p>
        <h2 id="timeline-title" className="timeline__title font-display">
          Education
        </h2>
      </header>

      <ol className="timeline__stops">
        {education.map((stop) => (
          <li key={stop.id} className="timeline__stop">
            <span className="timeline__marker font-display" aria-hidden="true">
              {stop.code}
            </span>
            <article className="timeline__card">
              <p className="timeline__period">{stop.period}</p>
              <h3 className="timeline__name font-display">{stop.name}</h3>
              <p className="timeline__program">{stop.program}</p>
              <ul className="timeline__points">
                {stop.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
      <p className="timeline__terminus font-display">Last stop: the festival ↓</p>
    </section>
  );
}
