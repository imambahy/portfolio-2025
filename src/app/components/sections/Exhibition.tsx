"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, SplitText, contextSoon } from "@/lib/gsap";
import { PAINTINGS } from "@/data/paintings";
import { afterIntro } from "@/lib/intro";

// Section 04, the exhibition: a wall that will hold the projects one day. For now abstract paintings
// keep the spots warm. The section holds while the wall slides past sideways; each painting rises in
// as it arrives, then floats gently above its own shadow. A counter keeps count at the bottom.

const pad = (n: number) => String(n).padStart(2, "0");

export default function Exhibition() {
  const root = useRef<HTMLElement>(null);
  // the paintings load lazily, or after the intro in idle time, whichever comes first
  const [eager, setEager] = useState(false);

  useEffect(() => afterIntro(() => setEager(true)), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    let seen: IntersectionObserver | undefined;
    const undo = contextSoon(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = q<HTMLElement>(".exhibit__track")[0];
        const pieces = q<HTMLElement>(".piece");
        const counter = q(".exhibit__count")[0];
        const title = SplitText.create(q(".exhibit__title")[0], { type: "chars, words", mask: "words", wordsClass: "word" });
        const distance = () => track.scrollWidth - el.clientWidth;

        // the heading arrives with the section
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top 70%", toggleActions: "play none none reverse" }, defaults: { ease: "settle" } })
          .from(q(".exhibit__intro .label"), { autoAlpha: 0, y: 12, duration: 0.6 }, 0)
          .from(title.chars, { yPercent: 120, rotation: () => gsap.utils.random(-14, 14), duration: 0.9, ease: "land", stagger: 0.03 }, 0.1)
          .from(q(".exhibit__lead, .exhibit__meta"), { autoAlpha: 0, y: 16, duration: 0.7, stagger: 0.1 }, 0.5);

        // hold the section and slide the wall past
        let shown = 0;
        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
          // runs as the wall moves (the scrub lags the scroll), counting the painting nearest the middle
          onUpdate: () => {
            const mid = window.innerWidth / 2;
            let best = 0;
            let gap = Infinity;
            pieces.forEach((p, i) => {
              const r = p.getBoundingClientRect();
              const d = Math.abs(r.left + r.width / 2 - mid);
              if (d < gap) [gap, best] = [d, i];
            });
            if (best === shown) return;
            shown = best;
            gsap.to(counter, { duration: 0.5, scrambleText: { text: pad(best + 1), chars: "0123456789", speed: 0.6 } });
          },
        });
        gsap.from(q(".exhibit__progress"), { scaleX: 0, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true } });

        const floats = pieces.map((p) => {
          // each painting rises in as it arrives, its placard a beat later
          gsap
            .timeline({ scrollTrigger: { trigger: p, containerAnimation: slide, start: "left 95%", end: "left 55%", scrub: true } })
            .from(p.querySelector(".piece__float"), { yPercent: 22, autoAlpha: 0, ease: "power2.out" }, 0)
            .from(p.querySelector("figcaption"), { autoAlpha: 0, y: 14, ease: "power2.out" }, 0.4);
          // then floats: up and a little tilted, while its shadow shrinks and fades below
          const lift = gsap.utils.random(12, 22);
          const time = gsap.utils.random(2.6, 3.8);
          return gsap
            .timeline({ repeat: -1, yoyo: true, paused: true, delay: gsap.utils.random(0, 1.5), defaults: { duration: time, ease: "sine.inOut" } })
            .to(p.querySelector(".piece__art"), { y: -lift, rotation: gsap.utils.random(-1.4, 1.4) }, 0)
            .to(p.querySelector(".piece__shadow"), { scaleX: 0.8, opacity: 0.45 }, 0);
        });
        // only float while the wall is on screen
        seen = new IntersectionObserver(([e]) => floats.forEach((f) => (e.isIntersecting ? f.play() : f.pause())));
        seen.observe(el);

        return () => {
          seen?.disconnect();
          title.revert();
        };
      });
    }, el);
    return undo;
  }, []);

  return (
    <section ref={root} id="exhibition" className="exhibit" aria-labelledby="exhibit-title">
      <span className="dash-x exhibit__dash" aria-hidden="true" />
      <div className="exhibit__track">
        <div className="exhibit__intro">
          <p className="label">Exhibition, opening soon</p>
          <h2 id="exhibit-title" className="exhibit__title display">
            Off the
            <br />
            record
          </h2>
          <p className="exhibit__lead">This wall is being prepared for an exhibition of my projects. Until the work arrives, a few paintings are keeping the spots warm.</p>
        </div>
        {PAINTINGS.map((p, i) => (
          <figure
            key={p.src}
            className="piece"
            style={{ "--h": p.layout.h, "--y": p.layout.y, "--r": `${p.layout.r}deg`, "--gap": p.layout.gap, "--ratio": p.w / p.h } as React.CSSProperties}
          >
            <div className="piece__float">
              <div className="piece__art">
                <Image src={`/assets/art/${p.src}`} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 760px) 70vw, 40vw" loading={eager ? "eager" : "lazy"} />
              </div>
              <span className="piece__shadow" aria-hidden="true" />
            </div>
            <figcaption>
              <span className="label">
                {pad(i + 1)} &nbsp;{p.title}
              </span>
              <span className="label piece__note">Holding the spot for a project</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="exhibit__meta label" aria-hidden="true">
        <span>
          Piece <span className="exhibit__count">01</span> / {pad(PAINTINGS.length)}
        </span>
        <span className="exhibit__bar">
          <span className="exhibit__progress" />
        </span>
      </div>
    </section>
  );
}
