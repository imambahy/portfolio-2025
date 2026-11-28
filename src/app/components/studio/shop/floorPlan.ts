// "Rekam Jejak", the record shop of /studio, as data. World units are metres: x runs east, z runs
// south, y up. The shopfront (windows and the door) is the south wall; the counter with the turntable
// stands in the north-east, the crates in the middle, the archive shelves on the west wall.
// Furniture is Kenney's Furniture Kit (CC0, public/assets/game3d/furniture), at twice its size.

export const W = 9; // inside width (x)
export const D = 7; // inside depth (z)
export const H = 3.2; // ceiling height
export const HX = W / 2;
export const HZ = D / 2;

export const EYE = 1.6;
export const PLAYER_RADIUS = 0.25;
/** Where you come in: just inside the door, looking north into the shop. */
export const START = { x: 0, z: 2.5, yaw: 0 };

export const KIT_SCALE = 2;
export const furniture = (name: string) => `/assets/game3d/furniture/${name}.glb`;

// footprints (width along x, depth along z) at kit scale 1, measured from the models
const FOOT: Record<string, [number, number]> = {
  bookcaseOpen: [0.4, 0.25],
  bookcaseOpenLow: [0.4, 0.25],
  kitchenBar: [0.43, 0.21],
  kitchenBarEnd: [0.1, 0.21],
  speaker: [0.15, 0.15],
  speakerSmall: [0.15, 0.13],
  pottedPlant: [0.25, 0.25],
  loungeSofa: [0.98, 0.41],
  tableCoffee: [0.66, 0.4],
  lampRoundFloor: [0.15, 0.15],
  coatRackStanding: [0.27, 0.27],
  cardboardBoxOpen: [0.37, 0.21],
};

/** A piece of furniture: its centre on the floor, its turn (0 faces south, toward the shopfront,
 * π/2 faces east, −π/2 west, π north), and its height off the floor when it stands on something. */
export type Piece = { name: string; x: number; z: number; rot?: number; y?: number; solid?: boolean };

const E = Math.PI / 2; // faces east
const Wst = -Math.PI / 2; // faces west

export const COUNTER = { x0: 1.0, x1: 3.78, z: -2.0, top: 0.84 }; // the counter's run and its worktop height
export const TURNTABLE = { x: 2.3, z: -2.0 }; // on the counter

export const PIECES: Piece[] = [
  // the counter: three bar units and an end, facing the shop
  { name: "kitchenBar", x: 1.43, z: COUNTER.z },
  { name: "kitchenBar", x: 2.29, z: COUNTER.z },
  { name: "kitchenBar", x: 3.15, z: COUNTER.z },
  { name: "kitchenBarEnd", x: 3.68, z: COUNTER.z },
  { name: "speakerSmall", x: 1.3, z: COUNTER.z - 0.05, y: COUNTER.top, solid: false },
  { name: "speakerSmall", x: 3.4, z: COUNTER.z - 0.05, y: COUNTER.top, solid: false },
  // shut the way round the counter: a low shelf on the west, a tall speaker on the east
  { name: "bookcaseOpenLow", x: 0.75, z: -2.4, rot: Wst },
  { name: "speaker", x: 4.12, z: COUNTER.z },
  // behind the counter, along the north wall: the shop's stock
  { name: "bookcaseOpen", x: 1.4, z: -HZ + 0.25 },
  { name: "bookcaseOpen", x: 2.2, z: -HZ + 0.25 },
  { name: "bookcaseOpen", x: 3.0, z: -HZ + 0.25 },
  { name: "bookcaseOpen", x: 3.8, z: -HZ + 0.25 },
  // the archive on the west wall (where the studies will be shelved)
  { name: "bookcaseOpen", x: -HX + 0.25, z: -2.6, rot: E },
  { name: "bookcaseOpen", x: -HX + 0.25, z: -1.8, rot: E },
  { name: "bookcaseOpen", x: -HX + 0.25, z: -1.0, rot: E },
  // the listening corner in the south-west, by the window
  { name: "loungeSofa", x: -HX + 0.42, z: 2.0, rot: E },
  { name: "tableCoffee", x: -3.0, z: 2.0, rot: E },
  { name: "lampRoundFloor", x: -HX + 0.3, z: 0.75 },
  { name: "pottedPlant", x: -HX + 0.35, z: HZ - 0.4 },
  // new arrivals and boxes of stock on the east wall
  { name: "bookcaseOpenLow", x: HX - 0.25, z: 1.8, rot: Wst },
  { name: "bookcaseOpenLow", x: HX - 0.25, z: 2.6, rot: Wst },
  { name: "cardboardBoxOpen", x: HX - 0.3, z: 0.1, rot: Wst },
  { name: "cardboardBoxOpen", x: HX - 0.3, z: 0.8, rot: Wst - 0.2 },
  { name: "pottedPlant", x: HX - 0.35, z: HZ - 0.4 },
  { name: "coatRackStanding", x: 1.2, z: HZ - 0.35 },
  // underfoot and overhead (not solid)
  { name: "rugRectangle", x: 0, z: 2.55, solid: false },
  { name: "rugRound", x: -3.0, z: 2.0, solid: false },
  { name: "lampSquareCeiling", x: -1.6, z: -0.9, y: H - 0.46, solid: false },
  { name: "lampSquareCeiling", x: 1.4, z: 0.6, y: H - 0.46, solid: false },
  { name: "lampSquareCeiling", x: 2.3, z: -2.4, y: H - 0.46, solid: false },
  { name: "lampSquareCeiling", x: -3.0, z: 2.0, y: H - 0.46, solid: false },
  { name: "ceilingFan", x: 0, z: 0.4, y: H - 0.26, solid: false },
  { name: "plantSmall1", x: 3.75, z: COUNTER.z - 0.05, y: COUNTER.top, solid: false },
  { name: "plantSmall2", x: -HX + 0.25, z: -1.8, y: 1.76, solid: false },
];

/** The crate tables in the middle of the shop, where the projects will be browsed. */
export type CrateTable = { x: number; z: number; w: number; d: number };
export const CRATE_TABLES: CrateTable[] = [
  { x: -1.6, z: -0.9, w: 1.8, d: 0.8 },
  { x: 1.4, z: 0.6, w: 1.8, d: 0.8 },
];
export const TABLE_TOP = 0.72;

/** Where the ceiling lamps hang (their light), so the room is lit where the shades are. */
export const LAMPS: [number, number][] = [
  [-1.6, -0.9],
  [1.4, 0.6],
  [2.3, -2.4],
];

// ── Collision ────────────────────────────────────────────────────────────────────────────────
type Box = { x0: number; x1: number; z0: number; z1: number };

const box = (x: number, z: number, w: number, d: number): Box => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });

const BOXES: Box[] = [
  ...PIECES.filter((p) => p.solid !== false && FOOT[p.name]).map((p) => {
    const [w, d] = FOOT[p.name].map((v) => v * KIT_SCALE);
    const turned = Math.abs(Math.sin(p.rot ?? 0)) > 0.5;
    return box(p.x, p.z, turned ? d : w, turned ? w : d);
  }),
  ...CRATE_TABLES.map((t) => box(t.x, t.z, t.w, t.d)),
];

/** Can you stand at (x, z)? Inside the walls and clear of the furniture. */
export function canStand(x: number, z: number, r = PLAYER_RADIUS) {
  if (Math.abs(x) > HX - r || Math.abs(z) > HZ - r) return false;
  for (const b of BOXES) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false;
  return true;
}

// ── The records ──────────────────────────────────────────────────────────────────────────────
export const SLEEVE = 0.32; // a 12" sleeve, in metres
export const SHELF_TOPS = [0.26, 0.74, 1.22]; // the shelves of an open bookcase (at kit scale 2)

/** Where a record stands: its bottom centre, which way its cover faces (yaw, as for furniture), and
 * how far it leans back. */
export type Slot = { x: number; y: number; z: number; yaw: number; lean: number };

const CRATE_LIFT = 0.07; // records stand on the stack behind them, so most of the cover shows

/** The projects, in order: two per crate, left to right across both tables, covers to the south. */
export const CRATE_SLOTS: Slot[] = CRATE_TABLES.flatMap((t) =>
  [-1, 1].flatMap((side) =>
    [-1, 1].map((k) => ({ x: t.x + side * (t.w / 4) + k * 0.2, y: TABLE_TOP + CRATE_LIFT, z: t.z + 0.08, yaw: 0, lean: 0.24 }))
  )
);

/** The studies, face out on the archive shelves of the west wall (covers to the east), in order
 * from left to right as you face them. */
const ARCHIVE_X = -HX + 0.2;
export const SHELF_SLOTS: Slot[] = [
  { x: ARCHIVE_X, y: SHELF_TOPS[2], z: -1.0, yaw: Math.PI / 2, lean: 0.16 },
  { x: ARCHIVE_X, y: SHELF_TOPS[2], z: -1.8, yaw: Math.PI / 2, lean: 0.16 },
  { x: ARCHIVE_X, y: SHELF_TOPS[1], z: -1.8, yaw: Math.PI / 2, lean: 0.16 },
  { x: ARCHIVE_X, y: SHELF_TOPS[2], z: -2.6, yaw: Math.PI / 2, lean: 0.16 },
];

/** The cashier (Imam), behind the counter beside the turntable. */
export const CASHIER = { x: 3.05, z: -2.7 };
export const REACH = 2.3; // how far away you can take a record
export const CASHIER_REACH = 3.2; // the counter is between you and him
