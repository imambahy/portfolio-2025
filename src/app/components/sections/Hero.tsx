"use client";
import { useEffect, useRef } from "react";
import { gsap, ScrollSmoother, SplitText } from "@/lib/gsap";
import FaceDoodle from "../FaceDoodle";
import { introReady } from "@/lib/intro";

// The hero says three things, in order: the name, the role, and the face. A dashed grid frames
// them like a printed sheet; the name drops in letter by letter, the role rides a blue band that
// wipes across, and the face draws itself line by line before the hair fills in. Then a plain
// "Let's hear" with an arrow rises in. On scroll (wide screens) the hero holds while the pieces drift apart, then lets go.

// the "!" (a tapered stem and a dot) and the arrow it turns into (a shaft and a head)
const BANG_STEM = "M8.5 3 C8.5 1.5 15.5 1.5 15.5 3 L14 26 C14 27.5 10 27.5 10 26 Z";
const BANG_DOT = "M12 30 C14.2 30 16 31.8 16 34 C16 36.2 14.2 38 12 38 C9.8 38 8 36.2 8 34 C8 31.8 9.8 30 12 30 Z";
const ARROW_STEM = "M10.6 1 L13.4 1 L13.4 24 L10.6 24 Z";
const ARROW_HEAD = "M3 22 L21 22 L12 37 L12 37 Z";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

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
          const name = SplitText.create(q(".hero__name")[0], { type: "chars, words", mask: "words", wordsClass: "word" });
          const role = SplitText.create(q(".hero__role-text")[0], { type: "chars", aria: "none" });

          // ── arrival: grid, name, role on its band, then the face draws itself ──
          // (paused: they play once the first-visit loader opens, see below)
          const intro = gsap.timeline({ defaults: { ease: "settle" }, delay: 0.15, paused: true });
          intro
            .from(q(".dash-x"), { scaleX: 0, duration: 1.1, stagger: 0.12 }, 0)
            .from(q(".dash-y"), { scaleY: 0, duration: 1.1, stagger: 0.12 }, 0.1)
            .from(name.chars, { yPercent: 120, rotation: () => gsap.utils.random(-18, 18), duration: 0.9, ease: "land", stagger: 0.035 }, 0.35)
            .from(q(".hero__band"), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.8 }, 0.75)
            .from(role.chars, { yPercent: -130, autoAlpha: 0, duration: 0.7, ease: "land", stagger: 0.03 }, 1.0)
            .from(q(".face .ln"), { drawSVG: "0%", duration: 0.7, ease: "power2.inOut", stagger: 0.05 }, 1.2)
            .from(q(".face .hair"), { scaleY: 0, transformOrigin: "50% 0%", duration: 0.7, ease: "back.out(1.6)" }, 2.0)
            .from(q(".hear__text > *"), { yPercent: 110, duration: 0.8, stagger: 0.08 }, 2.2)
            .from(q(".bang"), { yPercent: -120, autoAlpha: 0, duration: 0.7, ease: "bounce.out" }, 2.45);

          // ── idle: the arrow nudges down, the face nods along, the marker line boils ──
          // the "!" drops, squashes on landing, turns into an arrow pointing down, then hops back up
          const idle = gsap
            .timeline({ repeat: -1, repeatDelay: 1.4, delay: 3.4, paused: true, defaults: { transformOrigin: "50% 100%" } })
            .to(q(".bang"), { y: 9, duration: 0.32, ease: "power2.in" })
            .to(q(".bang"), { scaleY: 0.78, scaleX: 1.15, duration: 0.08, ease: "power1.out" })
            .to(q(".bang__stem"), { morphSVG: ARROW_STEM, duration: 0.35, ease: "back.out(2)" }, ">-0.02")
            .to(q(".bang__dot"), { morphSVG: ARROW_HEAD, duration: 0.35, ease: "back.out(2)" }, "<")
            .to(q(".bang"), { scaleY: 1, scaleX: 1, duration: 0.3, ease: "back.out(3)" }, "<")
            .to(q(".bang"), { y: 13, duration: 0.45, ease: "sine.inOut", yoyo: true, repeat: 3 })
            .to(q(".bang__stem"), { morphSVG: BANG_STEM, duration: 0.3, ease: "power2.inOut" })
            .to(q(".bang__dot"), { morphSVG: BANG_DOT, duration: 0.3, ease: "power2.inOut" }, "<")
            .to(q(".bang"), { y: 0, duration: 0.55, ease: "bounce.out" }, "<");
          const nod = gsap.to(q(".face"), { rotation: 3, transformOrigin: "50% 90%", duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 3, paused: true });
          introReady.then(() => [intro, idle, nod].forEach((a) => a.restart(true)));
          const noise = q(".boil-noise")[0];
          let seed = 1;
          const boil = gsap.to({}, { duration: 0.14, repeat: -1, onRepeat: () => noise?.setAttribute("seed", String((seed = (seed % 4) + 1))) });

          // ── scroll: hold, drift apart, let go ──
          if (wide) {
            gsap
              .timeline({
                scrollTrigger: { trigger: el, start: "top top", end: "+=100%", pin: true, scrub: 1, invalidateOnRefresh: true },
                defaults: { ease: "none" },
              })
              .to(q(".hero__name"), { x: () => el.clientWidth * 0.12, yPercent: -20 }, 0)
              .to(q(".hero__band"), { xPercent: -14, skewY: -3 }, 0)
              .to(q(".hero__role"), { x: () => -el.clientWidth * 0.18 }, 0)
              .to(q(".face"), { y: () => -el.clientHeight * 0.12, scale: 1.12, rotation: -6 }, 0)
              .to(q(".dash-y"), { x: (i) => (i ? 1 : -1) * el.clientWidth * 0.06 }, 0)
              .to(q(".hear"), { x: () => el.clientWidth * 0.04, autoAlpha: 0 }, 0);
          } else {
            gsap.to(q(".hero__band"), { xPercent: -10, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 1 } });
          }

          return () => {
            boil.kill();
            name.revert();
            role.revert();
          };
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const hear = () => {
    const target = document.querySelector<HTMLElement>("#studio");
    const smoother = ScrollSmoother.get();
    if (target && smoother) smoother.scrollTo(target, true, "top top");
    else target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={root} id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__grid" aria-hidden="true">
        <span className="dash-x" style={{ top: "14%", left: 0, right: 0 }} />
        <span className="dash-x" style={{ top: "88%", left: 0, right: 0 }} />
        <span className="dash-y" style={{ left: "33.3%", top: 0, bottom: 0 }} />
        <span className="dash-y" style={{ left: "66.6%", top: 0, bottom: 0 }} />
      </div>

      <h1 id="hero-name" className="hero__name display">
        Imam Bahy
        <br />
        Putra Susetyo
      </h1>

      <div className="hero__band">
        {/* the split letters are hidden from screen readers, which read the plain copy instead
            (an aria-label isn't allowed on a <p>) */}
        <p className="hero__role display">
          <span className="sr-only">Web Developer</span>
          <span className="hero__role-text" aria-hidden="true">
            Web Developer
          </span>
        </p>
      </div>

      <FaceDoodle className="face" />

      <button type="button" className="hear" onClick={hear} aria-label="Let's hear: go to the studio">
        <span className="hear__text">
          <span className="hear__title">
            Let&rsquo;s hear
            {/* the "!": its stem and dot morph into an arrow's shaft and head when it lands */}
            <svg className="bang" viewBox="0 0 24 40" aria-hidden="true">
              <path className="bang__stem" d={BANG_STEM} />
              <path className="bang__dot" d={BANG_DOT} />
            </svg>
          </span>
        </span>
      </button>
    </section>
  );
}
