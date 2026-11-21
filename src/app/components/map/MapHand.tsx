"use client";
import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import HandShape, { HAND_TIP } from "../HandShape";

const HAND_SCALE = 2.4; // HandShape units -> px
// Arm pivot, off-screen past the section's bottom-right corner.
const PIVOT = { x: 80, y: 140 };

type MapHandProps = {
  sectionRef: RefObject<HTMLElement | null>;
  /** Landmark that was just selected (null when the card closes). */
  selectedEl: SVGGElement | null;
  /** Changes on every selection, so re-selecting the same landmark still pokes. */
  selectionTick: number;
};

// Big doodle hand reaching in from the bottom-right corner (like a hand holding the map).
// Desktop: its fingertip follows the mouse. Touch: it rests in the corner and reaches for tapped landmarks.
export default function MapHand({ sectionRef, selectedEl, selectionTick }: MapHandProps) {
  const handRef = useRef<HTMLDivElement>(null);
  const pokeRef = useRef<SVGGElement>(null);
  const aimRef = useRef<(x: number, y: number) => void>(() => {});
  const restRef = useRef<() => void>(() => {});

  useEffect(() => {
    const section = sectionRef.current;
    const hand = handRef.current;
    if (!section || !hand) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moveX = gsap.quickTo(hand, "x", { duration: reduce ? 0 : 0.15, ease: "power3.out" });
    const moveY = gsap.quickTo(hand, "y", { duration: reduce ? 0 : 0.15, ease: "power3.out" });
    const turn = gsap.quickTo(hand, "rotation", { duration: reduce ? 0 : 0.3, ease: "power3.out" });

    // Point the fingertip at (x, y) in section coordinates, with the arm pivoting from the corner.
    const aim = (x: number, y: number) => {
      const { width, height } = section.getBoundingClientRect();
      const angle = Math.atan2(y - (height + PIVOT.y), x - (width + PIVOT.x));
      moveX(x);
      moveY(y);
      turn((angle * 180) / Math.PI);
    };
    const rest = () => {
      const { width, height } = section.getBoundingClientRect();
      const small = width < 768;
      aim(width - (small ? 110 : 250), height - (small ? 80 : 160));
    };
    aimRef.current = aim;
    restRef.current = rest;

    gsap.set(hand, { scale: section.getBoundingClientRect().width < 768 ? 0.6 : 1 });
    rest();

    // Leaving the map for a moment (crossing the navbar or an overlay) must not snap the hand
    // to its corner and back; only rest once the pointer has really stayed away.
    let restTimer: number | undefined;
    const onLeave = () => {
      window.clearTimeout(restTimer);
      restTimer = window.setTimeout(rest, 250);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      window.clearTimeout(restTimer);
      const box = section.getBoundingClientRect();
      aim(e.clientX - box.left, e.clientY - box.top);
    };
    const onResize = () => {
      gsap.set(hand, { scale: section.getBoundingClientRect().width < 768 ? 0.6 : 1 });
      rest();
    };

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      window.clearTimeout(restTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [sectionRef]);

  // React to landmark selection: touch reaches for the landmark, then every selection pokes.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || selectionTick === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = !window.matchMedia("(pointer: fine)").matches;

    if (touch) {
      if (!selectedEl) return restRef.current();
      const box = section.getBoundingClientRect();
      const target = selectedEl.getBoundingClientRect();
      aimRef.current(target.left + target.width / 2 - box.left, target.top + target.height / 2 - box.top);
    }
    if (selectedEl && !reduce) {
      gsap.fromTo(
        pokeRef.current,
        { x: 0 },
        { x: 18, duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1, delay: touch ? 0.3 : 0 }
      );
    }
  }, [sectionRef, selectedEl, selectionTick]);

  return (
    <div ref={handRef} className="map-hand" aria-hidden="true">
      <svg width="1" height="1">
        {/* local frame: fingertip at (0, 0), pointing along +x; the sleeve trails off behind */}
        <g ref={pokeRef} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
          <path fill="var(--roof)" d="M-3000 -14 H-196 V102 H-3000 Z" />
          <path fill="none" strokeWidth={3} d="M-262 16 q-34 7 -68 0 M-286 74 q-34 7 -68 0 M-420 40 q-40 8 -80 0" />
          <path
            fill="var(--wall)"
            d="M-226 -20 Q-212 -8 -226 6 Q-212 20 -226 34 Q-212 48 -226 62 Q-212 76 -226 90 Q-212 100 -226 110 H-188 V-20 Z"
          />
          <g
            transform={`scale(${HAND_SCALE}) rotate(90) translate(${-HAND_TIP.x} ${-HAND_TIP.y})`}
            strokeWidth={4 / HAND_SCALE}
          >
            <HandShape />
          </g>
        </g>
      </svg>
    </div>
  );
}
