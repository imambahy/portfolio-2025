// The festival crowd, seen from behind as they face the stage: grown-ups drawn in thin line art
// (small heads, necks, shoulders, long backs), with varied
// hair, clothes and poses (waving, V-arms, clapping, fist pumps, filming, signs, glow sticks), a
// fan riding a friend's shoulders and one fan turned round for a selfie. Animated with CSS
// (.fest-fan / .fest-arm in globals.css); everyone gets livelier while the song plays.

const DARK = "var(--scratch)"; // dark clothes: the marker hatch
const HAIR_DARK = "var(--ink)";
const LIGHT = "var(--tint-2)";
const SKIN = "var(--background)";

// Small deterministic pseudo-random helper, so server and client draw the same crowd.
const rnd = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Pose = "down" | "wave" | "v" | "clap" | "pump" | "phone" | "sign" | "glow";
type Hair = "short" | "long" | "bun" | "ponytail" | "cap" | "beanie" | "curly" | "hijab" | "headphones";
type Cloth = "dark" | "paper" | "tint" | "stripes";
type Extra = "none" | "backpack" | "hoodie" | "tote";

type Fan = { x: number; y: number; s: number; pose: Pose; hair: Hair; tone: string; cloth: Cloth; extra: Extra; print: boolean; sway: boolean; delay: string };

const POSES: Pose[] = ["wave", "v", "down", "clap", "phone", "pump", "v", "sign", "down", "glow", "wave", "clap"];
const HAIRS: Hair[] = ["short", "long", "cap", "hijab", "bun", "curly", "ponytail", "beanie", "short", "headphones", "long"];
const CLOTHS: Cloth[] = ["dark", "paper", "tint", "stripes", "dark", "tint", "paper"];
const EXTRAS: Extra[] = ["none", "backpack", "none", "hoodie", "none", "tote", "none"];
const SIGNS = ["ENCORE!", "♥", "1 MORE!", "♥ I DO"];

// Three rows (back rows smaller), spread across the 1600-wide scene; y is where the shoulders are.
const ROWS = [
  { n: 20, y: 712, s: 0.9, x0: 30, dx: 80 },
  { n: 17, y: 792, s: 1.1, x0: 50, dx: 94 },
  { n: 12, y: 880, s: 1.35, x0: 70, dx: 132 },
];
let k = 0;
const FANS: Fan[] = ROWS.flatMap((row, r) =>
  Array.from({ length: row.n }, (_, i) => {
    const id = k++;
    const cloth = CLOTHS[(id * 5 + r) % CLOTHS.length];
    return {
      x: row.x0 + i * row.dx + (rnd(id, 1) - 0.5) * 30,
      y: row.y + rnd(id, 2) * 16,
      s: row.s * (0.94 + rnd(id, 3) * 0.12),
      pose: POSES[(id * 5 + r) % POSES.length],
      hair: HAIRS[(id * 3 + r) % HAIRS.length],
      // most hair dark, some light; never dark hair on a dark top (they would melt into one shape)
      tone: id % 4 === 1 || cloth === "dark" ? LIGHT : HAIR_DARK,
      cloth,
      extra: EXTRAS[(id * 3 + r * 2) % EXTRAS.length],
      print: id % 5 === 2,
      sway: id % 3 === 0,
      delay: (rnd(id, 5) * 0.9).toFixed(2),
    };
  })
)
  // leave room for the shoulder ride and the selfie
  .filter((f) => !(Math.abs(f.x - 760) < 60 && f.y > 780 && f.y < 830) && !(Math.abs(f.x - 1040) < 80 && f.y > 870))
  .sort((a, b) => a.y - b.y);

// A grown-up's back: rounded shoulders and a waist, running on out of sight behind the next row
// (or off the bottom of the scene), so no one ends in mid-air.
const TORSO = "M-31 8 Q-30 -3 -13 -5 Q0 -6 13 -5 Q30 -3 31 8 C33 36 30 66 27 100 C28 140 29 200 29 320 H-29 C-29 200 -28 140 -27 100 C-30 66 -33 36 -31 8 Z";

function Top({ cloth, extra, print }: { cloth: Cloth; extra: Extra; print: boolean }) {
  const fill = cloth === "dark" ? DARK : cloth === "tint" ? LIGHT : SKIN;
  return (
    <>
      {extra === "hoodie" && <path fill={fill} d="M-14 -4 Q-15 12 0 14 Q15 12 14 -4 Z" />}
      <path fill={fill} d={TORSO} />
      {cloth === "stripes" && <path fill="none" strokeWidth={2} d="M-32 22 H32 M-32.4 36 H32.4 M-32 50 H32 M-31 64 H31 M-30 78 H30" />}
      {extra === "hoodie" && <path fill="none" strokeWidth={1.6} d="M-12 -2 Q0 12 12 -2 M-4 8 V20 M4 8 V20" />}
      {print && cloth === "dark" && (
        <text y={40} textAnchor="middle" fontSize={10} fill={SKIN} stroke="none" style={{ fontFamily: "var(--font-shantell)", fontWeight: 700 }}>
          I DO FEST
        </text>
      )}
      {extra === "backpack" && (
        <>
          <path fill="none" strokeWidth={2} d="M-14 -3 V16 M14 -3 V16" />
          <rect x={-15} y={14} width={30} height={36} rx={7} fill={cloth === "tint" ? SKIN : LIGHT} strokeWidth={2} />
          <path fill="none" strokeWidth={1.6} d="M-9 26 H9" />
        </>
      )}
      {extra === "tote" && <path fill="none" strokeWidth={2.4} d="M-16 -4 L22 56" />}
    </>
  );
}

/** A head seen from behind (0, -26), on its neck: hair, the ears either side, skin at the nape. */
function BackHead({ hair, tone }: { hair: Hair; tone: string }) {
  if (hair === "hijab")
    return <path fill={tone === HAIR_DARK ? DARK : LIGHT} d="M-12 -26 C-13 -42 13 -42 12 -26 C12 -14 20 -4 31 7 L-31 7 C-20 -4 -12 -14 -12 -26 Z" />;
  const cap = "M-11 -24 C-12 -40 12 -40 11 -24 C11 -19 9 -17 7 -17 Q0 -19 -7 -17 C-9 -17 -11 -19 -11 -24 Z"; // hair, nape bare
  return (
    <>
      <path fill={SKIN} d="M-5 -16 V-3 H5 V-16 Z" />
      {hair === "long" && <path fill={tone} d="M-11.5 -26 C-12.5 -41 12.5 -41 11.5 -26 L13 10 Q0 14 -13 10 Z" />}
      <circle cx={-11} cy={-25} r={3} fill={SKIN} strokeWidth={1.6} />
      <circle cx={11} cy={-25} r={3} fill={SKIN} strokeWidth={1.6} />
      <circle cx={0} cy={-26} r={11} fill={SKIN} />
      {hair === "curly" ? (
        <g fill={tone}>
          <circle cx={-6} cy={-32} r={6.5} />
          <circle cx={0} cy={-36} r={6.5} />
          <circle cx={6} cy={-32} r={6.5} />
          <circle cx={-8.5} cy={-25} r={5} />
          <circle cx={8.5} cy={-25} r={5} />
        </g>
      ) : (
        <path fill={tone} d={cap} />
      )}
      {hair === "bun" && <circle cx={0} cy={-39} r={5.5} fill={tone} />}
      {hair === "ponytail" && (
        <>
          <path fill="none" stroke={tone === HAIR_DARK ? "var(--ink)" : LIGHT} strokeWidth={6} d="M0 -20 C4 -10 3 0 1 8" />
          <circle cx={0} cy={-19} r={2.6} fill={SKIN} strokeWidth={1.6} />
        </>
      )}
      {hair === "cap" && (
        <>
          <path fill={LIGHT} d="M-11.6 -27 C-11.6 -41 11.6 -41 11.6 -27 Z" />
          <path fill="none" strokeWidth={1.6} d="M-4 -27 Q0 -32 4 -27" />
        </>
      )}
      {hair === "beanie" && (
        <>
          <path fill={LIGHT} d="M-11.8 -25 C-12.5 -42 12.5 -42 11.8 -25 Z" />
          <path fill="none" strokeWidth={1.6} d="M-11.8 -29.5 H11.8" />
          <circle cx={0} cy={-41} r={3.5} fill={SKIN} strokeWidth={1.6} />
        </>
      )}
      {hair === "headphones" && (
        <>
          <path fill="none" strokeWidth={3} d="M-12 -26 C-13 -42 13 -42 12 -26" />
          <rect x={-16} y={-31} width={6} height={10} rx={2.5} fill="var(--ink)" />
          <rect x={10} y={-31} width={6} height={10} rx={2.5} fill="var(--ink)" />
        </>
      )}
    </>
  );
}

const hand = (x: number, y: number, r = 4) => <circle cx={x} cy={y} r={r} fill={SKIN} strokeWidth={1.8} />;
/** Arms for a pose, from the shoulders at (±27, 3); raised arms wave (.fest-arm) from the shoulder. */
function Arms({ pose, i }: { pose: Pose; i: number }) {
  const d = { animationDelay: `${(i % 7) * 0.13}s` };
  const arm = (path: string) => <path fill="none" strokeWidth={5.5} d={path} />;
  // a raised left arm; the right one is the same arm mirrored, waving out of step
  const raised = (path: string, hx: number, hy: number, r = 4, extra?: React.ReactNode) => (
    <g className="fest-arm" style={d}>
      {arm(path)}
      {hand(hx, hy, r)}
      {extra}
    </g>
  );
  const raisedR = (path: string, hx: number, hy: number, r = 4, extra?: React.ReactNode) => (
    <g transform="scale(-1 1)">
      <g className="fest-arm" style={{ ...d, animationDirection: "alternate-reverse" }}>
        {arm(path)}
        {hand(hx, hy, r)}
        {extra}
      </g>
    </g>
  );
  const downL = (
    <>
      {arm("M-30 6 C-36 28 -37 50 -36 72")}
      {hand(-36, 75)}
    </>
  );
  const downR = (
    <>
      {arm("M30 6 C36 28 37 50 36 72")}
      {hand(36, 75)}
    </>
  );
  const WAVE = "M-27 3 C-32 -16 -36 -36 -34 -60";
  const V = "M-27 3 C-32 -18 -40 -40 -46 -60";
  const CLAP = "M-27 3 C-34 -22 -26 -50 -6 -66";
  switch (pose) {
    case "down":
      return (
        <>
          {downL}
          {downR}
        </>
      );
    case "wave":
      return (
        <>
          {raised(WAVE, -34, -63)}
          {downR}
        </>
      );
    case "v":
      return (
        <>
          {raised(V, -47, -63)}
          {raisedR(V, -47, -63)}
        </>
      );
    case "clap":
      return (
        <>
          {raised(CLAP, -5, -67)}
          {raisedR(CLAP, -5, -67)}
        </>
      );
    case "pump":
      return (
        <>
          {downL}
          {raisedR(WAVE, -34, -63, 5.5)}
        </>
      );
    case "phone":
      // filming over the heads: we see the phone's screen showing the stage
      return (
        <>
          {arm("M-27 3 C-30 -20 -22 -42 -9 -52")}
          {arm("M27 3 C30 -20 22 -42 9 -52")}
          <rect x={-11} y={-84} width={22} height={34} rx={3} fill="var(--ink)" strokeWidth={1.6} />
          <rect x={-8} y={-81} width={16} height={26} rx={1.5} fill={SKIN} stroke="none" className="fest-flash-screen" />
          <path fill="none" strokeWidth={1.2} d="M-5.5 -64 H5.5 M-3.5 -70 h7 v6" />
          {hand(-9, -52)}
          {hand(9, -52)}
        </>
      );
    case "sign":
      return (
        <>
          {arm("M-27 3 C-30 -18 -28 -40 -24 -58")}
          {arm("M27 3 C30 -18 28 -40 24 -58")}
          <g className="fest-sign" style={d}>
            <rect x={-40} y={-96} width={80} height={36} rx={3} fill={SKIN} strokeWidth={2.2} />
            <text y={-72} textAnchor="middle" fontSize={14} fill="var(--ink)" stroke="none" style={{ fontFamily: "var(--font-shantell)", fontWeight: 700 }}>
              {SIGNS[i % SIGNS.length]}
            </text>
          </g>
          {hand(-24, -60)}
          {hand(24, -60)}
        </>
      );
    case "glow":
      return (
        <>
          {raised(V, -47, -63, 4, <path fill="none" stroke="var(--ink)" strokeWidth={4} d="M-47 -63 L-55 -90" className="fest-glow" />)}
          {raisedR(V, -47, -63, 4, <path fill="none" stroke="var(--ink)" strokeWidth={4} d="M-47 -63 L-55 -90" className="fest-glow" />)}
        </>
      );
  }
}

function FanDoodle({ f, i }: { f: Fan; i: number }) {
  return (
    <g transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) scale(${f.s.toFixed(3)})`}>
      <g className={`fest-fan${f.sway ? " fest-fan--sway" : ""}`} style={{ animationDelay: `${f.delay}s` }}>
        {/* arms first, so the shoulders cover where they start */}
        <Arms pose={f.pose} i={i} />
        <Top cloth={f.cloth} extra={f.extra} print={f.print} />
        <BackHead hair={f.hair} tone={f.tone} />
      </g>
    </g>
  );
}

/** A fan carrying a friend on their shoulders; the rider waves both arms. */
function ShoulderRide({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="fest-fan fest-fan--sway">
        {/* the carrier holds the rider's shins */}
        <path fill="none" strokeWidth={5.5} d="M-27 3 C-32 -14 -30 -30 -24 -40 M27 3 C32 -14 30 -30 24 -40" />
        <Top cloth="tint" extra="none" print={false} />
        {/* the rider, sitting on the shoulders: back, raised arms, shins either side of the carrier's head */}
        <g transform="translate(0 -86) scale(0.92)">
          <path fill="none" strokeWidth={6.5} d="M-16 50 C-25 56 -26 64 -24 84 M16 50 C25 56 26 64 24 84" />
          <g className="fest-arm" style={{ animationDuration: "0.9s" }}>
            <path fill="none" strokeWidth={5.5} d="M-27 3 C-32 -18 -40 -40 -46 -60" />
            {hand(-47, -63)}
          </g>
          <g className="fest-arm fest-arm--r" style={{ animationDuration: "0.9s" }}>
            <path fill="none" strokeWidth={5.5} d="M27 3 C32 -18 40 -40 46 -60" />
            {hand(47, -63)}
          </g>
          <path fill={DARK} d="M-29 8 Q-28 -3 -12 -5 Q0 -6 12 -5 Q28 -3 29 8 C30 26 27 40 24 52 H-24 C-27 40 -30 26 -29 8 Z" />
          <text y={30} textAnchor="middle" fontSize={10} fill={SKIN} stroke="none" style={{ fontFamily: "var(--font-shantell)", fontWeight: 700 }}>
            I DO FEST
          </text>
          <BackHead hair="ponytail" tone={LIGHT} />
        </g>
        <BackHead hair="short" tone={HAIR_DARK} />
        {hand(-24, -42)}
        {hand(24, -42)}
      </g>
    </g>
  );
}

/** One fan turned round to us, grinning into a selfie with the stage behind. */
function Selfie({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="fest-fan">
        <path fill="none" strokeWidth={5.5} d="M-30 6 C-36 28 -37 50 -36 72" />
        {hand(-36, 75)}
        <g className="fest-arm fest-arm--r" style={{ animationDuration: "2.4s" }}>
          <path fill="none" strokeWidth={5.5} d="M27 3 C34 -12 42 -30 46 -48" />
          <rect x={38} y={-78} width={18} height={28} rx={3} fill="var(--ink)" strokeWidth={1.6} />
          <circle cx={43} cy={-72} r={2} fill={SKIN} stroke="none" />
          <circle cx={43} cy={-66} r={2} fill={SKIN} stroke="none" className="fest-flash" />
          {hand(46, -50)}
        </g>
        <Top cloth="stripes" extra="none" print={false} />
        <path fill="none" strokeWidth={1.6} d="M-8 -4 Q0 4 8 -4" />
        {/* the face, mid-grin and winking at the camera */}
        <path fill={SKIN} d="M-5 -16 V-3 H5 V-16 Z" />
        <circle cx={0} cy={-26} r={11} fill={SKIN} />
        <path fill={HAIR_DARK} stroke="none" d="M-11.4 -27 C-12.5 -41 12.5 -41 11.4 -27 C8 -33 2 -32 0 -34 C-4 -32 -8 -33 -11.4 -27 Z" />
        <path fill="none" strokeWidth={1.6} d="M-6 -26 q2.5 -2.5 5 0" />
        <circle cx={4} cy={-26} r={1.5} fill="var(--ink)" stroke="none" />
        <path fill="var(--ink)" strokeWidth={1.4} d="M-4.5 -21 h9 q-1 5.5 -4.5 5.5 q-3.5 0 -4.5 -5.5 Z" />
      </g>
    </g>
  );
}

// Everyone in depth order (further back first), the two special fans slotted in by their row.
const PEOPLE = [
  ...FANS.map((f, i) => ({ y: f.y, key: `f${i}`, node: <FanDoodle f={f} i={i} /> })),
  { y: 800, key: "ride", node: <ShoulderRide x={760} y={800} s={1.1} /> },
  { y: 888, key: "selfie", node: <Selfie x={1040} y={888} s={1.35} /> },
].sort((a, b) => a.y - b.y);

// Grouped by row so the rows can drift at different speeds while scrolling (depth parallax).
const ROW_GROUPS = [
  { depth: 0.3, people: PEOPLE.filter((p) => p.y < 760) },
  { depth: 0.65, people: PEOPLE.filter((p) => p.y >= 760 && p.y < 850) },
  { depth: 1, people: PEOPLE.filter((p) => p.y >= 850) },
];

export default function Crowd() {
  return (
    <g strokeWidth={2.2}>
      {ROW_GROUPS.map((row) => (
        <g key={row.depth} className="crowd-row" data-depth={row.depth}>
          {row.people.map((p) => (
            <g key={p.key}>{p.node}</g>
          ))}
        </g>
      ))}
    </g>
  );
}
