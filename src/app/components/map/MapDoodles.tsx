// Doodle building blocks for the Bekasi project map, in the naive marker style (see DoodleDefs):
// paper shapes with uneven ink outlines, tints for areas, and the scratchy ink fill for accents
// (roofs, doors, wheels). Every element is drawn in local coordinates with (0, 0) at its
// ground/base point, so the scene positions it with a single translate.

type At = { x: number; y: number; s?: number };

const at = ({ x, y, s = 1 }: At) => `translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ""}`;
const INK = "var(--scratch)";

export function Tree(props: At) {
  return (
    <g transform={at(props)}>
      <path fill="var(--background)" d="M-5 0 C-4 -9 -6 -18 -4 -27 L5 -26 C4 -17 6 -8 5 0 Z" />
      <path
        fill="var(--park)"
        d="M-24 -28 C-38 -34 -36 -54 -22 -56 C-22 -72 -4 -78 6 -68 C18 -78 36 -66 30 -52 C42 -46 38 -26 24 -24 C14 -16 -12 -18 -24 -28 Z"
      />
      <path fill="none" strokeWidth={3} d="M-12 -44 q4 -5 8 0 M8 -52 q4 -5 8 0" />
    </g>
  );
}

export function GrassTicks({ points }: { points: [number, number][] }) {
  return (
    <path
      fill="none"
      strokeWidth={3}
      d={points.map(([x, y]) => `M${x} ${y} l2 9 M${x + 7} ${y - 1} l-1 10`).join(" ")}
    />
  );
}

function House({ x, y, dark }: { x: number; y: number; dark: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="var(--background)" d="M-30 0 C-31 -14 -29 -28 -30 -41 L30 -40 C29 -27 31 -13 30 0 Z" />
      <path fill={dark ? INK : "var(--tint-2)"} d="M-40 -36 C-26 -48 -12 -60 0 -72 C12 -60 26 -48 40 -37 Z" />
      <path fill="var(--background)" d="M-21 -31 h14 l1 13 h-15 Z" />
      <path fill="none" strokeWidth={2.5} d="M-14 -31 v13 M-21 -24 h15" />
      <path fill={INK} d="M6 0 C6 -8 5 -16 6 -24 L20 -24 C19 -16 21 -8 20 0" />
    </g>
  );
}

/** SMILE — city park with a talking (chat bubble) signpost. */
export function Park(props: At) {
  return (
    <g transform={at(props)}>
      <path
        fill="var(--park)"
        d="M-152 12 C-162 -40 -130 -76 -100 -80 C-40 -98 40 -100 112 -86 C170 -74 168 -20 162 0 C154 40 100 46 60 46 L-92 46 C-140 44 -150 34 -152 12 Z"
      />
      <path fill="none" stroke="var(--background)" strokeWidth={16} d="M-120 26 Q-70 -36 0 -30 Q70 -24 128 -4" />
      <path fill="none" strokeWidth={3} strokeDasharray="2 10" d="M-120 26 Q-70 -36 0 -30 Q70 -24 128 -4" />
      <Tree x={-108} y={-34} s={1.1} />
      <Tree x={118} y={-40} s={0.95} />
      <Tree x={-40} y={-62} s={0.8} />
      {/* bench */}
      <path fill="none" d="M-36 18 v12 M8 18 v12" />
      <path fill={INK} d="M-44 18 C-30 17 0 19 16 18 L16 9 C0 10 -30 8 -44 9 Z" />
      {/* chat bubble sign with a little face */}
      <path fill="none" d="M64 30 C63 0 65 -30 64 -62" />
      <path
        fill="var(--background)"
        d="M30 -110 C29 -128 40 -133 54 -132 L100 -133 C116 -132 123 -124 122 -110 L122 -88 C123 -74 114 -68 100 -68 L74 -68 L56 -52 L60 -68 L52 -68 C38 -68 30 -76 30 -90 Z"
      />
      <path fill={INK} d="M58 -108 q5 -6 10 0 q-5 5 -10 0 Z M84 -108 q5 -6 10 0 q-5 5 -10 0 Z" strokeWidth={2} />
      <path fill="none" d="M60 -92 Q76 -78 92 -92" />
    </g>
  );
}

/** Kicksolution — row of ruko with a striped awning, a sneaker sign and soap bubbles. */
export function Shophouse(props: At) {
  const stripes = [-131, -97, -63, -29, 5, 39, 73, 107];
  return (
    <g transform={at(props)}>
      <path fill="var(--background)" d="M-120 0 C-121 -40 -119 -80 -120 -110 L120 -111 C119 -80 121 -40 120 0 Z" />
      <path fill={INK} d="M-131 -106 L-112 -141 C-40 -139 40 -142 112 -140 L131 -106 C40 -108 -40 -105 -131 -106 Z" />
      <path fill="none" d="M-40 0 V-106 M40 0 V-106" />
      {[-100, -20, 60].map((x) => (
        <g key={x}>
          <path fill="var(--background)" d={`M${x} -96 h40 l1 26 h-41 Z`} />
          <path fill="none" strokeWidth={2.5} d={`M${x + 20} -96 v26`} />
        </g>
      ))}
      {/* striped awning: ink and paper */}
      <path fill="var(--background)" d="M-124 -58 C-40 -59 40 -57 124 -58 L131 -40 C40 -41 -40 -39 -131 -40 Z" />
      {stripes.map((x, i) =>
        i % 2 === 0 ? <path key={x} fill={INK} d={`M${x + 7} -58 h34 l-1 18 h-34 Z`} strokeWidth={0} /> : null
      )}
      <path fill="none" d="M-124 -58 C-40 -59 40 -57 124 -58 L131 -40 C40 -41 -40 -39 -131 -40 Z" />
      <path fill={INK} d="M-96 0 C-96 -10 -97 -20 -96 -30 H-64 C-65 -20 -63 -10 -64 0" />
      <path fill="var(--tint-2)" d="M-26 0 V-30 H26 V0" />
      <path fill={INK} d="M64 0 C64 -10 63 -20 64 -30 H96 C95 -20 97 -10 96 0" />
      {/* sneaker sign */}
      <path fill="none" d="M-36 -140 v-10 M36 -140 v-10" />
      <path fill="var(--background)" d="M-52 -150 C-20 -151 20 -149 52 -150 L52 -192 C20 -191 -20 -193 -52 -192 Z" />
      <path fill={INK} d="M-34 -160 C-36 -174 -30 -180 -20 -180 L-8 -180 L1 -170 C18 -169 28 -167 32 -163 C36 -160 34 -160 34 -160 Z" />
      <path fill="none" d="M-38 -159 C-10 -160 10 -158 38 -159" />
      {/* bubbles */}
      <circle cx={92} cy={-152} r={9} fill="var(--background)" />
      <circle cx={112} cy={-174} r={6} fill="var(--background)" />
      <circle cx={84} cy={-184} r={4} fill="var(--background)" />
      <path fill="none" strokeWidth={2} d="M88 -156 q2 -3 5 -3" />
    </g>
  );
}

/** Komorebi — office tower with sunlight falling through a tree's leaves. */
export function Office(props: At) {
  const cols = [-60, -28, 4, 36];
  const rows = [-232, -198, -164, -130, -96, -62];
  return (
    <g transform={at(props)}>
      <path fill="var(--tint-2)" d="M75 0 V-250 L100 -236 V10 Z" />
      <path fill="var(--background)" d="M-75 0 C-76 -80 -74 -170 -75 -250 L75 -251 C74 -170 76 -80 75 0 Z" />
      <path fill={INK} d="M-82 -250 C-30 -249 30 -251 82 -250 L104 -238 V-246 L82 -262 C30 -261 -30 -263 -82 -262 Z" />
      <path fill="none" d="M44 -262 C45 -274 43 -286 44 -296" />
      <circle cx={44} cy={-301} r={6} fill={INK} />
      {rows.flatMap((y, r) =>
        cols.map((x, c) => (
          <path
            key={`${x},${y}`}
            fill={(r * 3 + c * 2) % 5 === 0 ? INK : "var(--background)"}
            d={`M${x} ${y} h22 l1 20 h-23 Z`}
          />
        ))
      )}
      <path fill={INK} d="M-18 0 C-18 -12 -19 -24 -18 -34 H18 C17 -24 19 -12 18 0" />
      {/* komorebi: light dapples under the tree */}
      {[
        [-140, 10, 7],
        [-112, 16, 5],
        [-128, 26, 4],
        [-96, 6, 4],
      ].map(([cx, cy, r]) => (
        <ellipse key={cx} cx={cx} cy={cy} rx={r * 1.6} ry={r} fill="var(--tint-2)" strokeWidth={2.5} />
      ))}
      <Tree x={-118} y={0} s={1.5} />
    </g>
  );
}

/** Eventify — oval stadium with flags. */
export function Stadium(props: At) {
  return (
    <g transform={at(props)}>
      <path fill="var(--tint-1)" d="M-170 -50 L-170 -14 A170 70 0 0 0 170 -14 L170 -50 Z" />
      <path fill="none" d="M-120 0 C-121 12 -119 24 -120 35 M-60 16 V51 M0 20 C1 32 -1 44 0 56 M60 16 V51 M120 0 C121 12 119 24 120 35" />
      <ellipse cx={0} cy={-50} rx={170} ry={70} fill="var(--background)" />
      <ellipse cx={0} cy={-50} rx={122} ry={45} fill="var(--tint-2)" />
      <path fill="none" strokeWidth={3} d="M0 -95 C1 -66 -1 -34 0 -5" />
      <ellipse cx={0} cy={-50} rx={18} ry={8} fill="none" strokeWidth={3} />
      <path fill="none" d="M-150 -86 C-151 -104 -149 -122 -150 -138 M150 -86 C151 -104 149 -122 150 -138" />
      <path fill={INK} d="M-150 -138 C-138 -135 -126 -131 -114 -128 C-126 -124 -138 -121 -150 -118 Z" />
      <path fill="var(--background)" d="M150 -138 C162 -135 174 -131 186 -128 C174 -124 162 -121 150 -118 Z" />
    </g>
  );
}

/** Nginepin — housing cluster with a rental key sign. */
export function Housing(props: At) {
  return (
    <g transform={at(props)}>
      <House x={-80} y={-64} dark={false} />
      <House x={4} y={-74} dark />
      <House x={88} y={-64} dark={false} />
      <House x={-40} y={6} dark />
      <House x={48} y={6} dark={false} />
      <path fill="none" d="M-128 26 C-40 25 40 27 112 26 M-120 26 v-14 M-90 26 v-14 M-60 26 v-14 M80 26 v-14 M110 26 v-14" />
      {/* key sign */}
      <path fill="none" d="M140 26 C139 6 141 -14 140 -34" />
      <path fill="var(--background)" d="M112 -34 C130 -35 150 -33 170 -34 L170 -70 C150 -69 130 -71 112 -70 Z" />
      <circle cx={128} cy={-52} r={7} fill={INK} strokeWidth={3} />
      <path fill="none" strokeWidth={3} d="M135 -52 H158 M152 -52 v7 M158 -52 v6" />
    </g>
  );
}

/** UNICEF (Notch, Jakarta) — KRL station. */
export function Station(props: At) {
  return (
    <g transform={at(props)}>
      <path fill="var(--tint-1)" d="M-150 0 C-50 -1 50 1 150 0 L158 14 C50 13 -50 15 -158 14 Z" />
      <path fill="var(--background)" d="M-90 0 C-91 -24 -89 -48 -90 -70 L90 -71 C89 -48 91 -24 90 0 Z" />
      <path fill={INK} d="M-122 -66 L-100 -98 C-30 -97 30 -99 100 -98 L122 -66 C40 -67 -40 -65 -122 -66 Z" />
      {[-70, -36, 34].map((x) => (
        <g key={x}>
          <path fill="var(--background)" d={`M${x} -54 h28 l1 22 h-29 Z`} />
          <path fill="none" strokeWidth={2.5} d={`M${x + 14} -54 v22`} />
        </g>
      ))}
      <path fill={INK} d="M2 0 C2 -14 1 -28 2 -40 H28 C27 -28 29 -14 28 0" />
      <path fill="none" d="M-140 0 C-141 -14 -139 -28 -140 -40 M140 0 C141 -14 139 -28 140 -40" />
      {/* station clock */}
      <circle cx={0} cy={-82} r={9} fill="var(--background)" strokeWidth={3} />
      <path fill="none" strokeWidth={2.5} d="M0 -82 v-5 M0 -82 h4" />
    </g>
  );
}

/** Bounding box of <Train> in its local units (nose at the left, wheels on y = 0), for standalone SVGs.
 *  Kept vertically centred on the car bodies (y -36..0) so the train rides centred on the rails. */
export const TRAIN_BOX = { x: -14, y: -42, w: 266, h: 48 };

/** Wheel centres per car, in car units; their groups (.train-wheel) are spun by the ride animations. */
const WHEELS = [18, 36, 84, 102];

/** KRL commuter train, nose facing left: paper cars with an ink stripe and dark windows, a folded
 *  pantograph, a headlight, a coupler and spoked wheels that turn as it rides. */
export function Train(props: At) {
  return (
    <g transform={at(props)}>
      {/* coupler between the cars */}
      <path fill="none" strokeWidth={3} d="M117 -8 H129" />
      {[0, 128].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path
            fill="var(--background)"
            d={x === 0 ? "M-6 0 C-14 -14 -8 -30 4 -36 C40 -37 80 -35 118 -36 L118 0 Z" : "M0 0 L0 -36 C40 -37 80 -35 120 -36 L120 0 Z"}
          />
          <path fill={INK} strokeWidth={2.5} d={x === 0 ? "M-9 -11 C30 -12 80 -10 118 -11 L118 -4 C80 -5 30 -3 -7 -4 Z" : "M0 -11 C40 -12 80 -10 120 -11 L120 -4 C80 -5 40 -3 0 -4 Z"} />
          {[16, 44, 72, 100].map((wx) => (
            <path key={wx} fill={x === 0 && wx === 16 ? INK : "var(--tint-2)"} d={`M${wx - 8} -30 h16 l1 12 h-17 Z`} />
          ))}
          {/* door seam between the middle windows */}
          <path fill="none" strokeWidth={2} d="M58 -32 V-12" />
          {WHEELS.map((wx) => (
            <g key={wx} className="train-wheel">
              <circle cx={wx} cy={1.5} r={4.5} fill="var(--background)" strokeWidth={3} />
              <path fill="none" strokeWidth={2} d={`M${wx - 3} 1.5 H${wx + 3}`} />
            </g>
          ))}
        </g>
      ))}
      {/* folded pantograph on the first car's roof */}
      <path fill="none" strokeWidth={2.5} d="M52 -36 L58 -39 H74 L80 -36 M58 -39 L66 -42 L74 -39" />
      {/* headlight */}
      <circle cx={-6} cy={-18} r={2.6} fill="var(--background)" strokeWidth={2} />
    </g>
  );
}
