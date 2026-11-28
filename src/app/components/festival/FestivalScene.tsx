// Music festival in thin line art (the same hand as the map): a stage with curtains, a big screen
// showing an equalizer, light beams, footlights and haze, a drummer and Imam fronting the band,
// plus a crowd of grown-ups. Animated with CSS (.fest-* in globals.css);
// everything gets busier while the song plays. The crowd lives in Crowd.tsx.
import Crowd from "./Crowd";
import { MELT_PATH } from "../doodles/paths";

/** The big stage screen in scene units (1600x1000), showing the equalizer. */
const FEST_SCREEN = { x: 560, y: 250, w: 480, h: 300 };

// Small deterministic pseudo-random helper, so server and client draw the same crowd.
const rnd = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Line art: faces are paper; hair and dark clothes use the scratchy marker fill.
const INK = "var(--scratch)";
const SKIN = "var(--background)";
const ALT = [INK, "var(--background)", "var(--tint-2)"]; // alternating fills for flags, bulbs, bars
const BULBS = Array.from({ length: 23 }, (_, i) => {
  const x = 20 + i * 70;
  const t = x / 1600;
  return {
    x,
    y: 70 + Math.sin(t * Math.PI * 3) * 14 + 26 * 4 * t * (1 - t),
    fill: ALT[i % 3],
  };
});

function Tent({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0)${flip ? " scale(-1 1)" : ""}`}>
      <path fill="var(--background)" d="M-80 640 C-81 612 -79 586 -80 560 L80 561 C79 588 81 614 80 640 Z" />
      <path fill={INK} d="M-96 566 C-64 544 -32 522 0 500 C32 522 64 544 96 566 Z" />
      <path
        fill="none"
        d="M-48 533 L-48 566 M0 500 V566 M48 533 V566"
        strokeWidth={3}
      />
      <path fill="var(--tint-2)" d="M-60 600 C-20 599 20 601 60 600 L60 616 C20 617 -20 615 -60 616 Z" />
      <path fill="none" strokeWidth={3} d="M-40 640 V616 M40 640 V616" />
    </g>
  );
}

function Speaker({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} className="fest-speaker">

      {[430, 540].map((y) => (
        <g key={y}>
          <path fill="var(--background)" d={`M-55 ${y} C-20 ${y - 1} 20 ${y + 1} 55 ${y} L55 ${y + 105} C20 ${y + 106} -20 ${y + 104} -55 ${y + 105} Z`} />
          <circle cx={0} cy={y + 34} r={21} fill={INK} />
          <circle cx={0} cy={y + 34} r={7} fill="var(--background)" strokeWidth={3} />
          <circle cx={0} cy={y + 78} r={12} fill={INK} />
        </g>
      ))}
      {/* the top cabinet has a face: these speakers are enjoying the show */}
      <path fill="none" strokeWidth={3.5} d="M-36 446 q6 -6 12 0 M24 446 q6 -6 12 0 M-10 452 q10 8 20 0" />
    </g>
  );
}

// Side curtain with folds and a tie-back.
function Curtain({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0)${flip ? " scale(-1 1)" : ""}`}>
      <path
        fill={INK}
        d="M0 200 H78 Q70 330 40 420 Q72 500 64 600 H0 Z"
      />
      <path
        fill="none"
        stroke="var(--background)"
        strokeWidth={3}
        opacity={0.6}
        d="M18 206 Q16 320 12 416 M38 206 Q34 300 26 406 M58 206 Q52 290 42 400 M14 436 Q16 520 12 594 M34 438 Q38 520 34 594"
      />
      <path
        fill="var(--background)"
        d="M30 412 Q46 404 58 418 Q46 432 30 424 Z"
        strokeWidth={3}
      />
    </g>
  );
}

// The drummer: a doodle with sunglasses behind a little kit; sticks hit while the song plays.
function Drummer({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the drummer behind the kit: a grown-up in a light tee, sunglasses on */}
      <path fill="var(--tint-2)" d="M-24 -50 C-26 -76 -25 -96 -22 -102 Q0 -110 22 -102 C25 -96 26 -76 24 -50 Z" />
      <g className="drum-stick drum-stick--l">
        <path fill="none" strokeWidth={6} d="M-20 -100 Q-38 -84 -40 -64" />
        <path fill="none" strokeWidth={3} d="M-40 -64 L-66 -86" />
      </g>
      <g className="drum-stick drum-stick--r">
        <path fill="none" strokeWidth={6} d="M20 -100 Q38 -84 40 -64" />
        <path fill="none" strokeWidth={3} d="M40 -64 L66 -86" />
      </g>
      <g className="drum-head">
        <path fill={SKIN} d="M-5 -114 V-104 H5 V-114 Z" />
        <circle cx={0} cy={-124} r={13} fill={SKIN} />
        <path fill="var(--ink)" stroke="none" d="M-13.6 -125 C-15 -142 15 -142 13.6 -125 C10 -132 -10 -132 -13.6 -125 Z" />
        <path fill="var(--ink)" strokeWidth={1.5} d="M-10 -127 h8 v5 h-8 Z M2 -127 h8 v5 h-8 Z M-2 -125.5 h4" />
        <path fill="none" strokeWidth={1.8} d="M-4 -116 Q0 -113 4 -116" />
      </g>
      {/* kit */}
      <path fill="none" strokeWidth={3} d="M-62 0 V-58 M62 0 V-70" />
      <ellipse
        cx={-62}
        cy={-60}
        rx={26}
        ry={6}
        fill="var(--tint-2)"
        className="drum-cymbal"
      />
      <ellipse
        cx={62}
        cy={-72}
        rx={28}
        ry={6}
        fill="var(--tint-2)"
        className="drum-cymbal drum-cymbal--r"
      />
      <path fill="var(--background)" d="M-56 -30 C-44 -31 -32 -29 -20 -30 L-20 -8 C-32 -7 -44 -9 -56 -8 Z" />
      <circle cx={0} cy={-34} r={36} fill="var(--background)" className="drum-kick" />
      <circle cx={0} cy={-34} r={24} fill={INK} />
      <text
        x={0}
        y={-27}
        textAnchor="middle"
        fontSize={20}
        fill="var(--background)"
        stroke="none"
        style={{ fontFamily: "var(--font-shantell)", fontWeight: 700, letterSpacing: 1 }}
      >
        IB
      </text>
    </g>
  );
}

// The frontman: a doodle body in a black tee playing guitar; his head (Imam's photo) is drawn
// separately by FrontmanHead, outside the marker wobble so the face isn't distorted.
function Frontman({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* mic stand with a boom to his mouth */}
      <path fill="none" d="M-64 0 V-178 L-34 -196" />
      <path fill="var(--ink)" d="M-80 0 H-48" />
      <rect
        x={-40}
        y={-206}
        width={16}
        height={12}
        rx={5}
        fill={INK}
        transform="rotate(-25 -32 -200)"
      />

      {/* legs; the right foot taps */}
      <path fill="var(--tint-2)" d="M-22 -72 C-23 -50 -21 -26 -22 -4 L-4 -4 C-3 -26 -5 -50 -4 -72 Z" />
      <ellipse cx={-15} cy={0} rx={14} ry={7} fill={INK} />
      <g className="band-foot">
        <path fill="var(--tint-2)" d="M4 -72 C3 -50 5 -26 4 -4 L22 -4 C23 -26 21 -50 22 -72 Z" />
        <ellipse cx={15} cy={0} rx={14} ry={7} fill={INK} />
      </g>

      {/* black tee */}
      <path fill={INK} d="M-30 -66 C-34 -92 -36 -118 -36 -142 Q0 -160 36 -142 C36 -118 34 -92 30 -66 Z" />

      {/* fretting arm and the guitar */}
      <path
        fill="none"
        stroke="var(--ink)"
        strokeWidth={16}
        d="M30 -138 Q50 -128 62 -140"
      />
      <g transform="rotate(-28 0 -96)">
        <path fill="var(--background)" d="M14 -102 C50 -103 84 -101 118 -102 L118 -90 C84 -89 50 -91 14 -90 Z" />
        <path fill={INK} d="M112 -106 L134 -108 L136 -84 L112 -86 Z" />
        <path
          fill="var(--background)"
          d="M-38 -96 Q-40 -122 -16 -120 Q-4 -132 10 -118 Q26 -116 24 -96 Q26 -76 10 -74 Q-4 -60 -16 -72 Q-40 -70 -38 -96 Z"
        />
        <circle cx={-6} cy={-96} r={8} fill={INK} />
        <path fill="none" strokeWidth={1.5} d="M-20 -99 H112 M-20 -93 H112" />
      </g>
      <circle cx={64} cy={-142} r={8} fill={SKIN} />

      {/* strumming arm (swings from the shoulder) */}
      <g className="band-strum">
        <path
          fill="none"
          stroke="var(--ink)"
          strokeWidth={16}
          d="M-30 -136 Q-40 -108 -16 -98"
        />
        <circle cx={-14} cy={-96} r={8} fill={SKIN} />
      </g>

    </g>
  );
}

// Imam's face: a cut-out photo sticker, duotoned blue, bobbing to the beat. Same local frame as Frontman.
function FrontmanHead({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="band-head">
        <path fill={SKIN} d="M-9 -160 H9 V-146 H-9 Z" />
        <image
          href="/assets/img/band-head.webp"
          filter="url(#fest-duotone)"
          x={-46}
          y={-266}
          width={92}
          height={110}
        />
      </g>
    </g>
  );
}

function Amp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="fest-speaker">
      <path fill={INK} d="M-34 0 C-35 -20 -33 -42 -34 -62 L34 -62 C33 -42 35 -20 34 0 Z" />
      <path fill="var(--background)" d="M-26 -10 V-44 H26 V-10 Z" />
      <path fill="none" strokeWidth={2} d="M-26 -27 H26 M0 -44 V-10" />
      <path fill="var(--background)" d="M-22 -56 H22 V-50 H-22 Z" strokeWidth={2} />
    </g>
  );
}

export default function FestivalScene() {
  const { x, y, w, h } = FEST_SCREEN;
  return (
    <svg
      className="fest-scene"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {/* duotone for the face photo: shadows in blue, highlights in paper (the same in both modes,
            so the face reads as a positive print even on the negative's blue paper) */}
        <filter id="fest-duotone" colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceGraphic"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.32 -1.07 -0.11 0 1.25"
            result="shade"
          />
          <feComposite in="shade" in2="SourceAlpha" operator="in" result="shadeMask" />
          <feFlood style={{ floodColor: "var(--blue)" }} />
          <feComposite in2="shadeMask" operator="in" result="ink" />
          <feFlood style={{ floodColor: "var(--paper)" }} />
          <feComposite in2="SourceAlpha" operator="in" result="paper" />
          <feMerge>
            <feMergeNode in="paper" />
            <feMergeNode in="ink" />
          </feMerge>
        </filter>
      </defs>
      <g stroke="var(--ink)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <rect width={1600} height={1000} fill="var(--land)" stroke="none" />
        <rect
          y={640}
          width={1600}
          height={360}
          fill="var(--park)"
          stroke="none"
        />
        <path fill="none" d="M0 640 H1600" />

        {/* string lights */}
        <path
          fill="none"
          strokeWidth={3}
          d={`M0 70 ${BULBS.map((b) => `L${b.x} ${b.y}`).join(" ")} L1600 70`}
        />
        {BULBS.map((b, i) => (
          <circle
            key={b.x}
            className="fest-bulb"
            style={{ animationDelay: `${(i % 4) * 0.35}s` }}
            cx={b.x}
            cy={b.y + 12}
            r={9}
            fill={b.fill}
            strokeWidth={3}
          />
        ))}

        {/* the moon over the field, melting like the record on the sleeve */}
        <g className="fest-moon" transform="translate(210 96) scale(0.6)">
          <path fill="var(--background)" strokeWidth={4.5} d={MELT_PATH} />
          <circle cx={84} cy={70} r={11} fill="var(--tint-2)" strokeWidth={3} />
          <circle cx={130} cy={96} r={7} fill="var(--tint-2)" strokeWidth={3} />
          <circle cx={120} cy={52} r={5} fill="var(--tint-2)" strokeWidth={3} />
        </g>

        <Tent x={150} />
        <Tent x={1450} flip />

        {/* stage: backdrop with pleats, truss towers and roof */}
        <path fill="var(--mauve)" d="M420 200 H1180 V600 H420 Z" />
        <path
          fill="none"
          strokeWidth={2}
          opacity={0.35}
          d={Array.from(
            { length: 12 },
            (_, i) => `M${470 + i * 60} 204 V596`,
          ).join(" ")}
        />
        <path
          fill="var(--wall)"
          d="M380 150 H420 V640 H380 Z M1180 150 H1220 V640 H1180 Z"
        />
        <path
          fill="none"
          strokeWidth={3}
          d="M380 200 L420 260 M420 200 L380 260 M380 320 L420 380 M420 320 L380 380 M380 440 L420 500 M420 440 L380 500 M1180 200 L1220 260 M1220 200 L1180 260 M1180 320 L1220 380 M1220 320 L1180 380 M1180 440 L1220 500 M1220 440 L1180 500"
        />
        <path fill="var(--wall)" d="M380 150 H1220 V200 H380 Z" />
        <path
          fill="none"
          strokeWidth={3}
          d={Array.from(
            { length: 14 },
            (_, i) =>
              `M${380 + i * 60} 200 L${410 + i * 60} 150 L${440 + i * 60} 200`,
          ).join(" ")}
        />

        {/* coloured light beams from the truss (sway via CSS) */}
        {[480, 650, 950, 1120].map((lx, i) => (
          <g key={lx}>
            <path
              className="fest-beam"
              style={{ animationDelay: `${i * -0.7}s` }}
              fill="var(--ink)"
              stroke="none"
              opacity={0.07}
              d={`M${lx - 10} 214 L${lx - 120} 600 H${lx + 120} L${lx + 10} 214 Z`}
            />
            <path
              fill={INK}
              d={`M${lx - 16} 200 H${lx + 16} L${lx + 10} 218 H${lx - 10} Z`}
            />
          </g>
        ))}

        {/* the festival's sign: a flat panel set in the site's type */}
        <g className="fest-banner">
          <rect x={660} y={94} width={280} height={52} fill="var(--ink)" />
          <text
            x={800}
            y={128}
            textAnchor="middle"
            fontSize={24}
            fill="var(--background)"
            stroke="none"
            style={{ fontFamily: "var(--font-inter-tight)", fontWeight: 700, letterSpacing: "0.22em" }}
          >
            I DO FEST
          </text>
        </g>

        {/* the big screen: a live equalizer */}
        <path fill="var(--wall)" d={`M${x} ${y} H${x + w} V${y + h} H${x} Z`} />
        <path
          fill="none"
          strokeWidth={2}
          opacity={0.25}
          d={`M${x + 20} ${y + 230} H${x + w - 20}`}
        />
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            className="fest-eq"
            style={{
              animationDelay: `${(rnd(i, 11) * -1.2).toFixed(2)}s`,
              animationDuration: `${(0.7 + rnd(i, 12) * 0.6).toFixed(2)}s`,
            }}
            x={x + 40 + i * 35}
            y={y + 70}
            width={22}
            height={160}
            rx={8}
            fill={ALT[i % 3]}
            strokeWidth={3}
          />
        ))}

        <Curtain x={420} />
        <Curtain x={1180} flip />

        {/* stage floor with footlights along the front edge */}
        <path fill="var(--land-edge)" d="M360 600 H1240 V652 H360 Z" />
        {Array.from({ length: 21 }, (_, i) => (
          <circle
            key={i}
            className="fest-footlight"
            style={{ animationDelay: `${(i % 3) * 0.3}s` }}
            cx={380 + i * 42}
            cy={626}
            r={6}
            fill={i % 2 ? INK : "var(--background)"}
            strokeWidth={2.5}
          />
        ))}

        <Speaker x={305} />
        <Speaker x={1295} />

        {/* the band: a drummer stage left (clear of the screen), Imam fronting it stage right */}
        <Drummer x={505} y={600} s={0.85} />
        <Amp x={1205} y={612} />
        <Frontman x={1110} y={606} />

        {/* stage haze drifting across the floor */}
        {[
          [560, 0],
          [860, 1.4],
          [1160, 2.6],
        ].map(([hx, d]) => (
          <ellipse
            key={hx}
            className="fest-haze"
            style={{ animationDelay: `${d}s` }}
            cx={hx}
            cy={590}
            rx={110}
            ry={20}
            fill="var(--wall)"
            stroke="none"
            opacity={0.45}
          />
        ))}

        {/* crowd */}
        <Crowd />
      </g>

      {/* the frontman's photo face, unfiltered (drawn last; nothing overlaps it up there) */}
      <g stroke="var(--ink)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <FrontmanHead x={1110} y={606} />
      </g>
    </svg>
  );
}
