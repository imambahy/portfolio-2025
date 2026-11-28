"use client";
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { EAR_CURL, EAR_PATH, MELT_PATH } from "./paths";

// The absurd doodles: the site's one hand for the studio concept (docs/studio-concept-design.md),
// drawn in the same naive marker style as HeroDoodle (ink outlines 5 wide, paper and tint fills,
// the scratchy marker for solid black, the wobble filter via .doodle). Each one is a plain SVG, so
// the home page uses them directly and the 3D studio can rasterise them into textures.
// Small idle motions live in globals.css (.ab-*) and stop under reduced motion.

const PAPER = "var(--background)";
const INK = "var(--scratch)";
const T1 = "var(--tint-1)";
const T2 = "var(--tint-2)";

type Props = { className?: string; title?: string };

/** Pauses a doodle's idle motion while it's off screen (it still costs style work otherwise). */
function useOffscreenPause(el: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = el.current;
    if (!svg) return;
    const io = new IntersectionObserver(([e]) => svg.classList.toggle("is-offscreen", !e.isIntersecting));
    io.observe(svg);
    return () => io.disconnect();
  }, [el]);
}

function Frame({ w, h, className, title, children, svgRef }: Props & { w: number; h: number; children: ReactNode; svgRef?: React.RefObject<SVGSVGElement | null> }) {
  const own = useRef<SVGSVGElement>(null);
  const ref = svgRef ?? own;
  useOffscreenPause(ref);
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${w} ${h}`}
      className={`doodle${className ? ` ${className}` : ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

/** A record drooping over a ledge like a soft clock; one drop falls now and then. */
export function MeltingRecord(p: Props) {
  return (
    <Frame w={220} h={210} {...p}>
      {/* the ledge it melts over */}
      <path fill="none" d="M6 131 C70 128 150 133 214 130" />
      <path fill="none" strokeWidth={3} d="M18 140 C60 139 90 141 120 140" opacity={0.5} />
      <path
        fill={INK}
        d={MELT_PATH}
      />
      {/* grooves, catching the light */}
      <g fill="none" stroke={PAPER} strokeWidth={2.5}>
        <path d="M60 82 A50 50 0 0 1 160 82" />
        <path d="M72 82 A38 38 0 0 1 148 82" />
        <path d="M150 50 A52 52 0 0 1 161 70" strokeWidth={4} />
      </g>
      <circle cx={110} cy={82} r={20} fill={T2} />
      <circle cx={110} cy={82} r={4} fill={PAPER} stroke="none" />
      <g className="ab-drip">
        <path fill={INK} d="M116 190 C113 196 112 200 116 202 C120 200 119 196 116 190 Z" strokeWidth={3} />
      </g>
    </Frame>
  );
}

/** A giant ear, listening: sound comes in in three waves. */
export function BigEar(p: Props) {
  return (
    <Frame w={210} h={220} {...p}>
      <g className="ab-waves" fill="none" strokeWidth={4}>
        <path d="M34 92 C26 104 26 124 34 136" />
        <path d="M20 82 C8 102 8 126 20 146" />
        <path d="M6 72 C-8 100 -8 128 6 156" />
      </g>
      <path
        fill={T1}
        d={EAR_PATH}
      />
      <path fill="none" d={EAR_CURL} />
      <path fill="none" strokeWidth={4} d="M140 60 C150 80 148 110 136 126" />
      <ellipse cx={104} cy={124} rx={8} ry={12} fill={INK} />
      <path fill="none" strokeWidth={4} d="M96 168 C104 176 116 174 120 166" />
    </Frame>
  );
}

/** A speaker cabinet out for a walk on two thin legs, cones thumping. */
export function LeggedSpeaker(p: Props) {
  return (
    <Frame w={180} h={240} {...p}>
      <g className="ab-leg ab-leg--a">
        <path fill="none" d="M66 160 C62 180 70 194 58 214" />
        <path fill={INK} d="M58 214 C44 212 34 218 36 224 C50 228 64 226 64 218 Z" />
      </g>
      <g className="ab-leg ab-leg--b">
        <path fill="none" d="M116 160 C122 182 112 196 124 214" />
        <path fill={INK} d="M124 214 C138 212 148 218 146 224 C132 228 118 226 118 218 Z" />
      </g>
      <path fill={PAPER} d="M44 32 C80 26 118 28 140 34 C144 76 146 120 140 162 C104 168 72 166 40 162 C36 120 38 74 44 32 Z" />
      <g className="ab-thump">
        <circle cx={92} cy={72} r={22} fill={T2} />
        <circle cx={92} cy={72} r={8} fill={INK} strokeWidth={3} />
        <circle cx={92} cy={126} r={28} fill={T2} />
        <circle cx={92} cy={126} r={11} fill={INK} strokeWidth={3} />
      </g>
      {/* a little face on the cabinet, pleased with itself */}
      <path fill="none" strokeWidth={4} d="M60 46 q5 -5 10 0 M112 46 q5 -5 10 0" />
    </Frame>
  );
}

/** A hand coming out of a record sleeve, throwing the horns. */
export function HandFromSleeve(p: Props) {
  return (
    <Frame w={220} h={230} {...p}>
      {/* the record peeking out of the sleeve's side */}
      <circle cx={150} cy={146} r={58} fill={INK} />
      <circle cx={150} cy={146} r={18} fill={T2} />
      <path fill={PAPER} d="M24 82 C70 76 120 78 154 84 C158 128 156 176 150 212 C108 216 64 214 22 210 C18 166 20 122 24 82 Z" />
      <path fill="none" strokeWidth={3} d="M40 192 C70 190 100 192 130 190" opacity={0.6} />
      <path fill="none" strokeWidth={3} d="M40 104 L76 104" opacity={0.6} />
      {/* the arm, out of the sleeve's mouth */}
      <path fill={T2} d="M74 88 C72 76 72 66 74 58 L108 58 C110 66 110 76 108 88 Z" />
      {/* index and little finger up (an ink stroke, then paper inside it) */}
      <path fill="none" strokeWidth={17} d="M80 40 C79 28 78 18 80 8 M108 40 C110 30 112 22 114 14" />
      <path fill="none" stroke={PAPER} strokeWidth={8} d="M80 40 C79 28 78 18 80 8 M108 40 C110 30 112 22 114 14" />
      {/* the fist */}
      <path fill={PAPER} d="M70 64 C66 50 70 36 82 34 L108 34 C118 36 120 50 116 64 Z" />
      <path fill="none" strokeWidth={4} d="M88 40 C90 33 96 33 97 40 M97 40 C99 33 105 33 106 40" />
      <path fill="none" strokeWidth={4} d="M72 52 C80 47 92 47 100 54" />
    </Frame>
  );
}

/** A potted cactus wearing headphones, nodding along; notes rise from it. */
export function HeadphoneCactus(p: Props) {
  return (
    <Frame w={170} h={230} {...p}>
      <g className="ab-notes" fill={INK} strokeWidth={3}>
        <path d="M128 52 v-22 l14 -4 v20" fill="none" />
        <ellipse cx={124} cy={52} rx={6} ry={4.5} />
        <ellipse cx={138} cy={47} rx={6} ry={4.5} />
      </g>
      <path fill={T2} d="M36 168 C70 164 104 164 136 168 L126 222 C98 226 70 226 46 222 Z" />
      <path fill={INK} d="M32 160 C68 154 108 154 140 160 L140 172 C106 168 66 168 32 172 Z" strokeWidth={4} />
      <g className="ab-nod">
        <path fill={T1} d="M60 160 C56 120 56 84 62 60 C68 40 104 40 110 60 C116 84 116 120 112 160 Z" />
        <path fill={T1} d="M60 120 C44 120 36 110 36 94 C36 84 46 82 48 92 C50 102 54 106 60 106" />
        <path fill={T1} d="M112 110 C126 110 134 100 134 86 C134 76 124 74 122 84 C120 94 116 98 112 98" />
        <path fill="none" strokeWidth={3} d="M72 130 l-6 -3 M100 140 l6 -3 M74 96 l-6 -2 M98 92 l6 -2 M86 150 l0 6" />
        {/* the face */}
        <path fill="none" strokeWidth={4} d="M72 78 q5 -5 10 0 M92 78 q5 -5 10 0" />
        <path fill="none" strokeWidth={4} d="M78 92 q9 8 18 0" />
        {/* headphones */}
        <path fill="none" strokeWidth={6} d="M54 74 C54 30 118 30 118 74" />
        <rect x={44} y={66} width={16} height={26} rx={7} fill={INK} />
        <rect x={112} y={66} width={16} height={26} rx={7} fill={INK} />
      </g>
    </Frame>
  );
}

/** A record whose label is an eye, which follows your pointer (or the page as it scrolls). */
export function EyeVinyl(p: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const iris = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = svg.current;
    const g = iris.current;
    if (!el || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const toX = gsap.quickTo(g, "x", { duration: 0.4, ease: "power3.out" });
    const toY = gsap.quickTo(g, "y", { duration: 0.4, ease: "power3.out" });
    const look = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 300) * 12; // viewBox units
      toX((dx / d) * k);
      toY((dy / d) * k);
    };
    window.addEventListener("pointermove", look);
    return () => window.removeEventListener("pointermove", look);
  }, []);
  return (
    <Frame w={200} h={200} svgRef={svg} {...p}>
      <circle cx={100} cy={100} r={84} fill={INK} />
      <g fill="none" stroke={PAPER} strokeWidth={2.5}>
        <circle cx={100} cy={100} r={66} />
        <circle cx={100} cy={100} r={52} />
        <path d="M150 52 A70 70 0 0 1 168 86" strokeWidth={5} />
      </g>
      {/* the label: an eye, lashes and all */}
      <path fill={PAPER} d="M62 100 C76 78 124 78 138 100 C124 122 76 122 62 100 Z" />
      <g ref={iris}>
        <circle cx={100} cy={100} r={13} fill={T2} />
        <circle cx={100} cy={100} r={6} fill={INK} strokeWidth={3} />
      </g>
      <path fill="none" stroke={PAPER} strokeWidth={4} d="M74 82 l-6 -8 M88 77 l-2 -9 M104 76 l1 -9 M118 79 l4 -8" />
    </Frame>
  );
}
