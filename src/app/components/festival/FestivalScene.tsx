// Doodle music festival in the naive marker style (see DoodleDefs): a stage with curtains, a big
// screen (the zoom target) showing an equalizer, light beams, footlights, haze, confetti, a drummer
// and Imam fronting the band, plus a lively crowd. Animated with CSS (.fest-* in globals.css);
// everything gets busier while the song plays.

/** The stage screen in scene units (1600x1000); FestivalSection zooms into it. */
export const FEST_SCREEN = { x: 560, y: 250, w: 480, h: 300 };

// Small deterministic pseudo-random helper, so server and client draw the same crowd.
const rnd = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Line art: faces are paper; hair and dark clothes use the scratchy marker fill.
const INK = "var(--scratch)";
const SKIN = "var(--background)";
const HAIR = INK;
const SHIRTS = ["var(--tint-2)", INK, "var(--background)", "var(--tint-1)", INK, "var(--tint-2)"];
const ALT = [INK, "var(--background)", "var(--tint-2)"]; // alternating fills for flags, bulbs, bars
type Accessory = "none" | "phone" | "glow" | "sign";

// Three rows of fans; the back row is smaller and paler for depth.
const FANS = Array.from({ length: 42 }, (_, i) => {
  const row = i % 3;
  const x = 30 + ((i * 89 + row * 41) % 1540) + rnd(i, 1) * 20;
  const y = 742 + row * 84 + rnd(i, 2) * 26;
  const accessory: Accessory = (
    ["none", "phone", "none", "glow", "none", "sign", "phone", "none"] as const
  )[i % 8];
  return {
    x,
    y,
    row,
    s: 0.82 + row * 0.2,
    shirt: SHIRTS[i % SHIRTS.length],
    hair: i % 5,
    accessory,
    armsUp: accessory !== "none" || rnd(i, 4) > 0.45,
    delay: (rnd(i, 5) * 0.8).toFixed(2),
  };
}).sort((a, b) => a.y - b.y);

const BULBS = Array.from({ length: 23 }, (_, i) => {
  const x = 20 + i * 70;
  const t = x / 1600;
  return {
    x,
    y: 70 + Math.sin(t * Math.PI * 3) * 14 + 26 * 4 * t * (1 - t),
    fill: ALT[i % 3],
  };
});

const STARS = [
  [70, 190],
  [250, 140],
  [330, 250],
  [470, 70],
  [1130, 70],
  [1270, 160],
  [1380, 250],
  [1520, 130],
  [1560, 330],
  [40, 360],
];

const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  x: 330 + rnd(i, 6) * 940,
  y: 150 + rnd(i, 7) * 120,
  rot: Math.round(rnd(i, 8) * 180),
  fill: i % 2 ? "var(--ink)" : "var(--tint-2)",
  shape: i % 3,
  delay: (rnd(i, 9) * 4).toFixed(2),
  dur: (3.2 + rnd(i, 10) * 2.4).toFixed(2),
}));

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

// A garland of triangle flags between two points, sagging in the middle; each flag flutters.
function Bunting({
  from,
  to,
  sag,
}: {
  from: [number, number];
  to: [number, number];
  sag: number;
}) {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t + sag * 4 * t * (1 - t),
    ];
  });
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag * 2];
  return (
    <g>
      <path
        fill="none"
        strokeWidth={3}
        d={`M${from[0]} ${from[1]} Q${mid[0]} ${mid[1]} ${to[0]} ${to[1]}`}
      />
      {pts.map(([px, py], i) => (
        <path
          key={i}
          className="fest-flag"
          style={{ animationDelay: `${(i % 4) * 0.25}s` }}
          fill={ALT[i % 3]}
          strokeWidth={2.5}
          d={`M${px - 14} ${py} L${px + 14} ${py} L${px} ${py + 26} Z`}
        />
      ))}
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
      {/* drummer behind the kit */}
      <path
        fill="var(--tint-2)"
        d="M-30 -60 C-34 -96 -26 -114 0 -116 C26 -114 34 -96 30 -60 Z"
      />
      <g className="drum-stick drum-stick--l">
        <path
          fill="none"
          stroke="var(--tint-2)"
          strokeWidth={12}
          d="M-24 -104 Q-46 -84 -40 -64"
        />
        <path fill="none" strokeWidth={4} d="M-40 -64 L-66 -86" />
      </g>
      <g className="drum-stick drum-stick--r">
        <path
          fill="none"
          stroke="var(--tint-2)"
          strokeWidth={12}
          d="M24 -104 Q46 -84 40 -64"
        />
        <path fill="none" strokeWidth={4} d="M40 -64 L66 -86" />
      </g>
      <g className="drum-head">
        <path fill={SKIN} d="M-25 -138 C-26 -156 -14 -165 0 -165 C15 -165 26 -156 25 -138 C26 -122 14 -114 0 -114 C-14 -114 -26 -122 -25 -138 Z" />
        <path
          fill={HAIR}
          d="M-27 -142 C-32 -158 -22 -176 -4 -174 C10 -182 30 -170 27 -150 C28 -142 22 -140 20 -146 C14 -154 -10 -156 -20 -146 C-22 -140 -26 -138 -27 -142 Z"
        />
        <path
          fill={INK}
          d="M-19 -142 C-12 -143 -6 -142 -2 -142 L-3 -133 C-8 -131 -16 -131 -19 -134 Z M2 -142 C8 -143 14 -142 19 -142 L18 -134 C14 -131 6 -131 3 -133 Z"
          strokeWidth={2.5}
        />
        <path fill="none" strokeWidth={3} d="M-2 -138 H2 M-8 -124 Q0 -118 9 -125" />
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

function Fan({ f }: { f: (typeof FANS)[number] }) {
  const hair = [
    <path
      key="short"
      fill={HAIR}
      d="M-20 -40 Q-22 -60 0 -58 Q22 -60 20 -40 Q10 -50 0 -48 Q-10 -50 -20 -40 Z"
    />,
    <g key="curly" fill={HAIR}>
      <circle cx={-12} cy={-52} r={10} />
      <circle cx={2} cy={-58} r={11} />
      <circle cx={15} cy={-50} r={9} />
    </g>,
    <g key="cap">
      <path fill={INK} d="M-20 -42 Q-20 -62 0 -62 Q20 -62 20 -42 Z" />
      <path fill={INK} d="M10 -44 H34 V-38 H10 Z" />
    </g>,
    <g key="bun" fill={HAIR}>
      <path d="M-20 -40 Q-22 -60 0 -58 Q22 -60 20 -40 Q10 -50 0 -48 Q-10 -50 -20 -40 Z" />
      <circle cx={0} cy={-66} r={9} />
    </g>,
    <path
      key="long"
      fill={HAIR}
      d="M-22 -14 Q-28 -60 0 -60 Q28 -60 22 -14 L14 -16 Q16 -44 0 -46 Q-16 -44 -14 -16 Z"
    />,
  ][f.hair];
  return (
    <g
      transform={`translate(${f.x} ${f.y}) scale(${f.s})`}
      opacity={f.row === 0 ? 0.88 : 1}
    >
      <g className="fest-fan" style={{ animationDelay: `${f.delay}s` }}>
        {/* raised arms wave from the shoulders; some hold a phone, a glow stick or a sign */}
        {f.armsUp ? (
          <>
            <g className="fest-arm" style={{ animationDelay: `${f.delay}s` }}>
              <path fill="none" d="M-16 -4 L-34 -52" strokeWidth={7} />
              {f.accessory === "phone" && (
                <>
                  <rect
                    x={-42}
                    y={-74}
                    width={14}
                    height={22}
                    rx={3}
                    fill={INK}
                    strokeWidth={2}
                  />
                  <circle
                    cx={-35}
                    cy={-80}
                    r={7}
                    fill="var(--background)"
                    strokeWidth={2}
                    className="fest-flash"
                  />
                </>
              )}
              {f.accessory === "glow" && (
                <path
                  fill="none"
                  d="M-34 -52 L-46 -88"
                  stroke="var(--ink)"
                  strokeWidth={6}
                  className="fest-glow"
                />
              )}
              {f.accessory === "sign" && (
                <>
                  <path fill="none" d="M-34 -52 L-34 -96" strokeWidth={3} />
                  <rect
                    x={-58}
                    y={-124}
                    width={48}
                    height={30}
                    rx={4}
                    fill="var(--background)"
                    strokeWidth={3}
                  />
                  <text
                    x={-34}
                    y={-102}
                    textAnchor="middle"
                    fontSize={20}
                    fill="var(--ink)"
                    stroke="none"
                  >
                    ♥
                  </text>
                </>
              )}
            </g>
            <g
              className="fest-arm fest-arm--r"
              style={{ animationDelay: `${f.delay}s` }}
            >
              <path fill="none" d="M16 -4 L34 -52" strokeWidth={7} />
            </g>
          </>
        ) : (
          <path fill="none" d="M-18 0 L-24 30 M18 0 L24 30" strokeWidth={7} />
        )}
        <path fill={f.shirt} d="M-28 42 Q-30 -10 0 -12 Q30 -10 28 42 Z" />
        <circle cx={0} cy={-34} r={20} fill={SKIN} />
        <path fill="none" strokeWidth={3} d="M-10 -36 q4 -4 8 0 M3 -36 q4 -4 8 0 M-6 -26 q6 5 12 0" />
        {hair}
      </g>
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
      <g
        stroke="var(--ink)"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#doodle-rough)"
      >
        <rect width={1600} height={1000} fill="var(--land)" stroke="none" />
        <rect
          y={640}
          width={1600}
          height={360}
          fill="var(--park)"
          stroke="none"
        />
        <path fill="none" d="M0 640 H1600" />

        {/* twinkling stars */}
        {STARS.map(([sx, sy], i) => (
          <path
            key={i}
            className="fest-star"
            style={{ animationDelay: `${(i % 5) * 0.4}s` }}
            fill="var(--background)"
            strokeWidth={2.5}
            d={`M${sx} ${sy - 12} L${sx + 4} ${sy - 4} L${sx + 12} ${sy} L${sx + 4} ${sy + 4} L${sx} ${sy + 12} L${sx - 4} ${sy + 4} L${sx - 12} ${sy} L${sx - 4} ${sy - 4} Z`}
          />
        ))}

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

        <Tent x={150} />
        <Tent x={1450} flip />
        <Bunting from={[0, 300]} to={[380, 210]} sag={50} />
        <Bunting from={[1220, 210]} to={[1600, 300]} sag={50} />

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

        {/* banner */}
        <g className="fest-banner">
          <path
            fill={INK}
            d="M590 92 C730 90 870 94 1010 92 L1000 120 L1010 148 C870 150 730 146 590 148 L600 120 Z"
          />
          <text
            x={800}
            y={131}
            textAnchor="middle"
            fontSize={33}
            fill="var(--background)"
            stroke="none"
            style={{ fontFamily: "var(--font-shantell)", fontWeight: 700, letterSpacing: 1 }}
          >
            LO-FI &amp; JAZZ FEST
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

        {/* music notes */}
        {[
          [250, 380],
          [1340, 360],
          [300, 300],
          [1290, 290],
          [480, 360],
          [1060, 230],
        ].map(([nx, ny], i) => (
          <g
            key={i}
            className="fest-note"
            style={{ animationDelay: `${i * 0.5}s` }}
          >
            <path
              fill={INK}
              d={`M${nx} ${ny} m-9 0 a9 7 -20 1 0 18 0 a9 7 -20 1 0 -18 0`}
            />
            <path fill="none" d={`M${nx + 8} ${ny - 2} V${ny - 44} l18 8`} />
          </g>
        ))}

        {/* crowd */}
        {FANS.map((f, i) => (
          <Fan key={i} f={f} />
        ))}

        {/* confetti falling over the stage and crowd (hidden while the camera zooms in) */}
        <g className="fest-confetti-layer">
          {CONFETTI.map((c, i) => (
            <g
              key={i}
              transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`}
            >
              <path
                className="fest-confetti"
                style={{
                  animationDelay: `${c.delay}s`,
                  animationDuration: `${c.dur}s`,
                }}
                fill={c.fill}
                stroke="none"
                transform={`rotate(${c.rot})`}
                d={
                  c.shape === 0
                    ? "M-6 -3 H6 V3 H-6 Z"
                    : c.shape === 1
                      ? "M0 -6 L6 5 H-6 Z"
                      : "M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0"
                }
              />
            </g>
          ))}
        </g>
      </g>

      {/* the frontman's photo face, unfiltered (drawn last; nothing overlaps it up there) */}
      <g stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <FrontmanHead x={1110} y={606} />
      </g>
    </svg>
  );
}
