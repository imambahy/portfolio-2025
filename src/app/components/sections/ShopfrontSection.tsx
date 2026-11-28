"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { STATIONS } from "../studio/stations";
import { drawCover, shortName } from "../studio/shop/coverArt";
import { BigEar, HeadphoneCactus } from "../doodles/Absurd";

gsap.registerPlugin(ScrollTrigger);

// The shop front (the "etalase"): the outside of the same record shop you walk into at /studio,
// drawn flat in the doodle hand. The statement about Imam is the note taped inside the window;
// beside it, the twelve real covers (drawn by the studio's own coverArt) stand in the display; the
// big ear listens over the roof. Scrolling pushes in toward the window, the note inks in word by
// word, the covers slide into the display, and the door swings open on the way into the studio.

const NOTE =
  "Hi, I'm Imam. I build web apps end to end: NestJS and Go APIs, React and Next.js front ends. I studied computer science at Gunadarma, learned the cloud at Bangkit, and now ship UNICEF Indonesia's donation platform at Notch. I care about the details nobody notices until they're wrong. Sometimes I code on vibes; the tests get the final say.";

/** The awning's scalloped edge over the window, as one path. */
function scallops(x0: number, x1: number, y: number, n: number) {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y - 22} L${x1} ${y - 22} L${x1} ${y}`;
  for (let k = 0; k < n; k++) d += ` q${-w / 2} 24 ${-w} 0`;
  return `${d} Z`;
}

/** The facade's lines: wall, cornice, the sign board, awning, window and door frames, the step. */
function Facade() {
  return (
    <svg className="shopfront__facade doodle" viewBox="0 0 1200 720" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <path fill="var(--tint-1)" d="M48 160 C400 156 800 162 1152 158 L1152 716 L48 716 Z" />
        {/* a few bricks, here and there */}
        <path fill="none" strokeWidth={3} opacity={0.5} d="M64 690 h44 M120 700 h30 M820 300 h26 M812 420 h34 M1118 340 h22 M1112 600 h28 M830 560 h20" />
        {/* cornice and the sign board's hangers */}
        <path fill="var(--background)" d="M30 150 C400 144 800 150 1170 146 L1170 172 C800 176 400 170 30 176 Z" />
        <path fill="none" strokeWidth={4} d="M330 136 L322 150 M870 136 L878 148" />
        <path fill="var(--scratch)" d="M264 50 C500 46 700 48 936 52 L934 136 C700 140 500 138 266 134 Z" />
        {/* the awning */}
        <path fill="var(--tint-2)" d={scallops(96, 792, 206, 12)} />
        {/* the window: glass in a frame, with a transom bar */}
        <path fill="var(--background)" strokeWidth={6} d="M96 214 C320 210 560 214 792 212 L794 662 C560 666 320 664 94 664 Z" />
        <path fill="var(--tint-2)" d="M88 662 C320 658 560 662 802 660 L804 684 C560 688 320 686 86 686 Z" />
        {/* the door's opening: dark inside, where the door leaf swings */}
        <path fill="var(--scratch)" d="M864 214 C930 212 1040 214 1104 214 L1104 712 L864 712 Z" />
        <path fill="none" strokeWidth={6} d="M840 712 C940 708 1040 712 1132 710" />
      </g>
    </svg>
  );
}

export default function ShopfrontSection() {
  const rootRef = useRef<HTMLElement>(null);

  // the covers: drawn by the studio's own artwork once the site's fonts are in
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      root.querySelectorAll<HTMLCanvasElement>("canvas[data-cover]").forEach((c) => {
        const ctx = c.getContext("2d");
        if (!ctx) return;
        // the artwork is laid out for 512 px; draw it scaled into the smaller canvas
        ctx.scale(c.width / 512, c.width / 512);
        drawCover(ctx, Number(c.dataset.cover), 512);
      });
    });
    return () => {
      alive = false;
    };
  }, []);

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
        if (!wide) {
          // on a phone: no pin; the note inks in as it passes, the covers rise in
          gsap.fromTo(q(".shopfront__word"), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: q(".shopfront__note")[0], start: "top 80%", end: "bottom 50%", scrub: 1 } });
          gsap.from(q(".shopfront__cover"), { y: 30, opacity: 0, stagger: 0.05, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: q(".shopfront__covers")[0], start: "top 85%", once: true } });
          return;
        }
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top top", end: "+=150%", pin: true, scrub: 1, invalidateOnRefresh: true },
        });
        // walk up to the window
        tl.fromTo(q(".shopfront__scene"), { scale: 0.94 }, { scale: 1.04, ease: "power1.inOut", duration: 1 }, 0);
        // read the note
        tl.fromTo(q(".shopfront__word"), { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.55 / NOTE.split(" ").length, duration: 0.05 }, 0.02);
        // the covers go into the display, one by one
        tl.from(q(".shopfront__cover"), { y: 40, opacity: 0, rotation: -6, ease: "back.out(1.6)", stagger: 0.04, duration: 0.12 }, 0.25);
        // and the door swings open
        tl.to(q(".shopfront__door"), { rotationY: -62, ease: "power2.inOut", duration: 0.25 }, 0.72);
        tl.from(q(".shopfront__inside"), { opacity: 0, ease: "none", duration: 0.2 }, 0.75);
      }
    );
    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} id="shopfront" className="shopfront" aria-labelledby="shopfront-title">
      <div className="shopfront__stage">
        <p className="shopfront__kicker">(About) · The shop front</p>
        <h2 id="shopfront-title" className="sr-only">
          About Imam, from the shop front of his studio
        </h2>
        <div className="shopfront__scene">
          <Facade />
          <BigEar className="shopfront__ear" />
          <p className="shopfront__sign" aria-hidden="true">
            Rekam Jejak
            <span>Piringan hitam &amp; arsip karier</span>
          </p>

          <div className="shopfront__window">
            <div className="shopfront__note">
              <p className="shopfront__note-head">A note from the till</p>
              <p className="shopfront__note-text">
                {NOTE.split(" ").map((word, i) => (
                  <span key={i} className="shopfront__word">
                    {word}{" "}
                  </span>
                ))}
              </p>
              <p className="shopfront__note-sign">— Imam</p>
            </div>
            <ul className="shopfront__covers" aria-label={`${STATIONS.length} records in the window`}>
              {STATIONS.map((s, i) => (
                <li key={s.id} className="shopfront__cover">
                  <canvas data-cover={i} width={256} height={256} role="img" aria-label={`${shortName(s)}: “${s.banner}”`} />
                </li>
              ))}
            </ul>
          </div>
          <HeadphoneCactus className="shopfront__cactus" />

          <div className="shopfront__doorway">
            <div className="shopfront__inside" aria-hidden="true">
              <span>♪</span>
            </div>
            <div className="shopfront__door">
              <p className="shopfront__hours" aria-hidden="true">
                Buka
                <span>(kadang sampai subuh)</span>
              </p>
              <Link href="/studio" className="shopfront__enter">
                Masuk studio →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
