"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Outside from "./Outside";
import { Avatar, CctvCam, Figure, Flicker, Person, PokeContext, Wobble, usePoke } from "./Props";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Environment, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { STATIONS } from "@/data/records";

// The vinyl studio, one room shared by the home preview and /studio. Photoreal CC0 pieces from Poly
// Haven (public/assets/studio, see its LICENSE file), lit by an interior HDRI plus warm pendants:
// - the back wall painted in the brand's ink blue, with two floating ledges holding the twelve
//   records (studies and projects, oldest top-left);
// - a wooden console with the turntable (built here) and a speaker either side;
// - the listening corner on the right: a lounge chair facing the turntable (you can sit in it),
//   an ottoman, a side table, framed paintings and a ukulele against the wall;
// - display shelves with stock on the left.
// /studio (`full`) furnishes the rest of the room: a bookshelf and record crates on the left, a sofa
// on a rug with a coffee table at the front, a work table with a laptop, plants, more lamps and
// paintings, and the door out. The home preview skips them: its camera never looks that way.
// Units are metres; the room is W×D×H, centred on the origin, floor at y = 0.

export const ROOM = { W: 10, D: 8.5, H: 3.4 };
const A = "/assets/studio";
const BLUE = "#1e1299";
const PAPER = "#f4f1ea";

const LEDGES = [1.3, 1.82]; // ledge heights on the back wall (top of the ledge): the lower row at eye height
const SLEEVE = 0.31; // a 12" sleeve
const BACK_Z = -ROOM.D / 2;
const CONSOLE = { x: 0, z: BACK_Z + 0.36, top: 0.68 };
const DECK = { x: -0.45, y: CONSOLE.top, z: CONSOLE.z }; // the turntable's plinth, on the console

/** The lounge chair in the listening corner, turned to face the turntable (yaw about y). */
export const CHAIR = { x: 2.6, z: -1.6, yaw: -2.2 };

/** The window in the right wall (x = W/2): from z0 to z1 along the wall, sill y0 to head y1. */
const WINDOW = { z0: 2.1, z1: 3.7, y0: 0.85, y1: 2.55 };

/** The door in the front wall (z = D/2), between the sofa and the corner plant: centre x, width, height. */
const DOOR = { x: 3.2, w: 0.95, h: 2.15 };

/** What you can't walk through, as floor rectangles [x0, z0, x1, z1] (the walls are separate). */
export const OBSTACLES: [number, number, number, number][] = [
  [-2.05, -4.25, 2.05, -3.45], // the console and the speakers
  [-5, -3.2, -4.5, -2], // display shelves
  [CHAIR.x - 0.62, CHAIR.z - 0.62, CHAIR.x + 0.62, CHAIR.z + 0.62], // lounge chair
  [1.95, -2.85, 2.65, -2.05], // ottoman
  [3.1, -2.75, 3.7, -2.05], // side table
  [-5, -1.15, -4.3, 0.35], // bookshelf
  [-4.85, 0.95, -4.15, 2.2], // record crates
  [-3.75, 3.4, -1.85, 4.25], // work table
  [-3.35, 2.6, -2.45, 3.4], // its chair
  [-0.85, 3.15, 2.05, 4.25], // sofa
  [0, 2.05, 1.2, 2.75], // coffee table
  [-4.85, -4.25, -4.35, -3.6], // plants in the corners
  [4.35, -4.25, 4.85, -3.6],
  [4.35, 3.6, 4.85, 4.25],
];

/** Where each record sits: two rows of six on the ledges, facing into the room. */
const recordSlot = (i: number) => {
  const row = Math.floor(i / 6);
  const col = i % 6;
  return { x: (col - 2.5) * 0.4, y: LEDGES[1 - row] + SLEEVE / 2 + 0.01, z: BACK_Z + 0.07 };
};

/** A sleeve's cover: ink and paper, the catalogue number, the year and the name. */
function coverTexture(i: number) {
  const s = STATIONS[i];
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const dark = i % 3 !== 1;
  ctx.fillStyle = dark ? BLUE : PAPER;
  ctx.fillRect(0, 0, 512, 512);
  const fg = dark ? PAPER : BLUE;
  ctx.fillStyle = fg;
  ctx.strokeStyle = fg;
  const label = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
  const display = getComputedStyle(document.documentElement).getPropertyValue("--font-bagel").trim() || "sans-serif";
  ctx.font = `500 24px ${label}`;
  ctx.fillText(`TR-${String(i + 1).padStart(2, "0")}`, 34, 58);
  const year = s.data.period.match(/\d{4}/)?.[0] ?? "";
  ctx.textAlign = "right";
  ctx.fillText(s.kind === "work" ? "TRACK" : "SESSION", 478, 58);
  ctx.textAlign = "left";
  ctx.font = `400 150px ${display}`;
  ctx.fillText(year, 28, 300);
  const name = (s.kind === "work" ? s.data.title : s.data.name).split(" — ")[0];
  ctx.font = `400 ${name.length > 14 ? 34 : 46}px ${display}`;
  ctx.fillText(name, 34, 450);
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(18, 18, 476, 476);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The room's shell. With `window`, the right wall is built as four panels round the window's
 * opening, each with its texture offset so the plaster still runs on seamlessly. */
function Shell({ window: hasWindow = false }: { window?: boolean }) {
  const floor = useTexture({
    map: `${A}/textures/wood_floor/wood_floor_diff_1k.webp`,
    normalMap: `${A}/textures/wood_floor/wood_floor_nor_gl_1k.webp`,
    roughnessMap: `${A}/textures/wood_floor/wood_floor_rough_1k.webp`,
  });
  const wall = useTexture({
    map: `${A}/textures/painted_plaster_wall/painted_plaster_wall_diff_1k.webp`,
    normalMap: `${A}/textures/painted_plaster_wall/painted_plaster_wall_nor_gl_1k.webp`,
    roughnessMap: `${A}/textures/painted_plaster_wall/painted_plaster_wall_rough_1k.webp`,
  });
  useMemo(() => {
    for (const t of Object.values(floor)) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(5, 4.25);
    }
    floor.map.colorSpace = THREE.SRGBColorSpace;
    for (const t of Object.values(wall)) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3.8, 1.4);
    }
    wall.map.colorSpace = THREE.SRGBColorSpace;
  }, [floor, wall]);
  const { W, D, H } = ROOM;
  const panels = useMemo(() => {
    if (!hasWindow) return [];
    const { z0, z1, y0, y1 } = WINDOW;
    // [z from, z to, y from, y to] round the opening
    const rects: [number, number, number, number][] = [
      [-D / 2, z0, 0, H],
      [z1, D / 2, 0, H],
      [z0, z1, 0, y0],
      [z0, z1, y1, H],
    ];
    return rects.map(([a, b, c, d]) => {
      const maps = Object.fromEntries(
        Object.entries(wall).map(([k, t]) => {
          const tt = t.clone();
          tt.repeat.set((3.8 * (b - a)) / D, (1.4 * (d - c)) / H);
          tt.offset.set((3.8 * (a + D / 2)) / D, (1.4 * c) / H);
          tt.needsUpdate = true;
          return [k, tt];
        })
      );
      return { key: `${a}${c}`, position: [W / 2, (c + d) / 2, (a + b) / 2] as [number, number, number], size: [b - a, d - c] as [number, number], maps };
    });
  }, [hasWindow, wall, W, D, H]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial {...floor} />
      </mesh>
      {/* the back wall in ink blue (the plaster's relief, not its colour) */}
      <mesh position={[0, H / 2, -D / 2]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={BLUE} normalMap={wall.normalMap} roughnessMap={wall.roughnessMap} roughness={0.95} />
      </mesh>
      {(hasWindow ? [-1] : [-1, 1]).map((side) => (
        <mesh key={side} position={[(side * W) / 2, H / 2, 0]} rotation={[0, -side * (Math.PI / 2), 0]} receiveShadow>
          <planeGeometry args={[D, H]} />
          <meshStandardMaterial {...wall} color="#f6f3ec" />
        </mesh>
      ))}
      {panels.map((p) => (
        <mesh key={p.key} position={p.position} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={p.size} />
          <meshStandardMaterial {...p.maps} color="#f6f3ec" />
        </mesh>
      ))}
      <mesh position={[0, H / 2, D / 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial {...wall} color="#f6f3ec" />
      </mesh>
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#efece4" roughness={1} />
      </mesh>
      {/* skirting */}
      <mesh position={[0, 0.05, -D / 2 + 0.01]}>
        <boxGeometry args={[W, 0.1, 0.02]} />
        <meshStandardMaterial color="#141063" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** A Poly Haven model, its meshes casting and receiving shadows. */
function Model({ name, ...props }: { name: string } & ThreeElements["group"]) {
  const { scene } = useGLTF(`${A}/${name}/${name}.gltf`);
  const copy = useMemo(() => {
    const s = scene.clone(true);
    s.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    return s;
  }, [scene]);
  return (
    <group {...props}>
      <primitive object={copy} />
    </group>
  );
}

/** A framed painting: the Poly Haven frame with its artwork swapped for one of the site's paintings.
 * The frame is portrait; for a landscape painting it hangs turned 90°. */
function Painting({ src, portrait = false, ...props }: { src: string; portrait?: boolean } & ThreeElements["group"]) {
  const { scene } = useGLTF(`${A}/hanging_picture_frame_01/hanging_picture_frame_01.gltf`);
  const art = useTexture(src);
  const copy = useMemo(() => {
    art.colorSpace = THREE.SRGBColorSpace;
    art.center.set(0.5, 0.5);
    if (!portrait) {
      // the frame turns 90° for a landscape painting, so the painting turns back
      art.rotation = Math.PI / 2;
      art.repeat.set(1, -1); // and mirrors back, or it hangs upside down
    }
    const s = scene.clone(true);
    s.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      // each glTF primitive is its own mesh with one material; swap the artwork's
      const name = (m.material as THREE.Material).name;
      if (name.endsWith("_artwork")) m.material = new THREE.MeshStandardMaterial({ map: art, roughness: 0.55 });
      // the asset's glass blends with an alpha-less JPEG, so it renders opaque and hides the art: use a thin clear pane
      if (name.endsWith("_glass")) m.material = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.06, roughness: 0.05, depthWrite: false });
    });
    return s;
  }, [scene, art, portrait]);
  return (
    <group {...props}>
      <primitive object={copy} rotation={[0, 0, portrait ? 0 : Math.PI / 2]} />
    </group>
  );
}

/** The twelve records on their ledges; each sleeve carries its index for the studio's aim. The one
 * on the turntable (`away`) leaves its slot; the `highlight`ed one leans out a little. */
function Records({ highlight, away }: { highlight?: React.RefObject<number>; away?: number | null }) {
  // made once: new materials on every render would stall the frame when a record is played
  const faces = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: "#e9e4d8", roughness: 0.9 });
    return STATIONS.map((_, i) => [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: coverTexture(i), roughness: 0.7 }), edge]);
  }, []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  useFrame((_, dt) => {
    const h = highlight?.current ?? -1;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const target = i === h ? 0.06 : 0;
      g.position.z += (target - g.position.z) * Math.min(1, dt * 6);
    });
  });
  return (
    <group>
      {LEDGES.map((y) => (
        <mesh key={y} position={[0, y - 0.015, BACK_Z + 0.06]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.03, 0.12]} />
          <meshStandardMaterial color="#c8a27a" roughness={0.6} />
        </mesh>
      ))}
      {STATIONS.map((s, i) => {
        const p = recordSlot(i);
        return (
          <group key={s.id} position={[p.x, p.y, p.z]} rotation={[-0.06, 0, 0]} visible={away !== i}>
            <group ref={(g) => void (groups.current[i] = g)}>
              <mesh castShadow userData={{ record: i }} material={faces[i]}>
                <boxGeometry args={[SLEEVE, SLEEVE, 0.006]} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/** Flipping through a row of leaning sleeves when `act` is used: each tips forward in turn, then
 * they all fall back. Returns the refs to hand the sleeve meshes. */
function useFlip(act: string, lean: number) {
  const sleeves = useRef<(THREE.Mesh | null)[]>([]);
  const since = usePoke(act);
  useFrame(() => {
    const e = since();
    if (e > 3) return;
    sleeves.current.forEach((m, k) => {
      if (!m) return;
      const up = THREE.MathUtils.clamp((e - k * 0.07) / 0.18, 0, 1) * THREE.MathUtils.clamp((2.4 - e) / 0.4, 0, 1);
      m.rotation.x = lean + up * 0.62;
    });
  });
  return sleeves;
}

/** The shop's own stock: anonymous sleeves in a row on the display shelves, spaced apart and all
 * leaning the same way like records in a bin (overlapping sleeves cut through each other and flicker). */
function Stock() {
  const colors = ["#1e1299", "#e9e4d8", "#2b2a33", "#c8a27a", "#1e1299", "#f4f1ea", "#3b2416"];
  const sleeves = useFlip("stock", -0.26);
  return (
    <group position={[-ROOM.W / 2 + 0.22, 1.565, -2.6]}>
      {colors.map((c, i) => (
        <mesh key={i} ref={(m) => void (sleeves.current[i] = m)} position={[0, SLEEVE / 2 - 0.012, -0.3 + i * 0.07]} rotation={[-0.26, 0, 0]} castShadow>
          <boxGeometry args={[SLEEVE, SLEEVE, 0.008]} />
          <meshStandardMaterial color={c} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/** The turntable: walnut plinth, aluminium platter, a record with a blue label, the tonearm. */
function Turntable({ spin, loaded = true }: { spin?: React.RefObject<number>; loaded?: boolean }) {
  const platter = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const since = usePoke("turntable");
  useFrame((_, dt) => {
    const v = spin?.current ?? 0.6;
    // a scratch: the platter is pushed back and forth for a moment
    const e = since();
    const push = e < 0.5 ? (e < 0.22 ? 16 : -16) : 0;
    if (platter.current) platter.current.rotation.y -= dt * (v + push);
    // the tonearm rests beside the platter and swings onto the record while it plays
    if (arm.current) arm.current.rotation.y += ((loaded && v > 0.1 ? 0.14 : 0.55) - arm.current.rotation.y) * Math.min(1, dt * 3);
  });
  const steel = <meshStandardMaterial color="#cfd1d4" metalness={0.9} roughness={0.25} />;
  return (
    <group position={[DECK.x, DECK.y, DECK.z]} userData={{ act: "turntable" }}>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 0.19, 0.008, sz * 0.14]}>
            <cylinderGeometry args={[0.022, 0.026, 0.016, 20]} />
            <meshStandardMaterial color="#141414" roughness={0.7} />
          </mesh>
        ))
      )}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.085, 0.36]} />
        <meshStandardMaterial color="#3b2416" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.104, 0]} receiveShadow>
        <boxGeometry args={[0.45, 0.004, 0.35]} />
        <meshStandardMaterial color="#1a1a1c" roughness={0.35} metalness={0.4} />
      </mesh>
      {/* the 33/45 switch and a little blue light */}
      <mesh position={[0.16, 0.108, 0.13]}>
        <cylinderGeometry args={[0.012, 0.012, 0.01, 16]} />
        {steel}
      </mesh>
      <mesh position={[0.2, 0.107, 0.13]}>
        <sphereGeometry args={[0.005, 10, 10]} />
        <meshStandardMaterial color={BLUE} emissive={BLUE} emissiveIntensity={loaded ? 4 : 0.4} />
      </mesh>
      <group ref={platter} position={[-0.04, 0.112, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.012, 64]} />
          <meshStandardMaterial color="#b9bbbf" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.0065, 0]}>
          <cylinderGeometry args={[0.146, 0.146, 0.001, 64]} />
          <meshStandardMaterial color="#141416" roughness={0.9} />
        </mesh>
        {/* kept in the scene and shrunk away when empty: a mesh shown for the first time compiles
            its shaders on that frame, which would hitch right as a record goes on */}
        <group scale={loaded ? 1 : 0.0001}>
          <mesh position={[0, 0.009, 0]}>
            <cylinderGeometry args={[0.148, 0.148, 0.004, 64]} />
            <meshStandardMaterial color="#0b0b0c" roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.0115, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.002, 48]} />
            <meshStandardMaterial color={BLUE} roughness={0.6} />
          </mesh>
          <mesh position={[0.03, 0.0125, 0]}>
            <boxGeometry args={[0.01, 0.0025, 0.01]} />
            <meshStandardMaterial color={PAPER} />
          </mesh>
        </group>
        <mesh position={[0, 0.016, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.02, 12]} />
          {steel}
        </mesh>
      </group>
      {/* tonearm: base, arm, headshell and counterweight */}
      <group ref={arm} position={[0.17, 0.13, -0.12]} rotation={[0, 0.55, 0]}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.022, 0.04, 24]} />
          {steel}
        </mesh>
        <mesh position={[0, 0.015, 0.11]}>
          <boxGeometry args={[0.007, 0.007, 0.22]} />
          {steel}
        </mesh>
        <mesh position={[0, 0.01, 0.225]}>
          <boxGeometry args={[0.02, 0.008, 0.03]} />
          <meshStandardMaterial color="#141414" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.015, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.03, 20]} />
          {steel}
        </mesh>
      </group>
    </group>
  );
}

/** A floor-standing speaker: a walnut box with two dark drivers. */
function Speaker(props: ThreeElements["group"]) {
  // "Turn it up": the drivers pump with four beats and the box hops a little
  const drivers = useRef<(THREE.Mesh | null)[]>([]);
  const box = useRef<THREE.Group>(null);
  const since = usePoke("speaker");
  useFrame(() => {
    const e = since();
    const beat = e < 1.7 ? Math.pow(Math.max(0, Math.cos(((e % 0.42) / 0.42) * Math.PI * 0.5)), 6) : 0;
    drivers.current.forEach((m) => m && m.scale.set(1 + beat * 0.18, 1, 1 + beat * 0.18));
    if (box.current) box.current.position.y = beat * 0.012;
  });
  return (
    <group {...props} userData={{ act: "speaker" }}>
      <group ref={box}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 1, 0.3]} />
        <meshStandardMaterial color="#3b2416" roughness={0.5} />
      </mesh>
      {[
        [0.74, 0.06],
        [0.4, 0.11],
      ].map(([y, r], k) => (
        <mesh key={y} ref={(m) => void (drivers.current[k] = m)} position={[0, y, 0.152]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[r, r, 0.01, 40]} />
          <meshStandardMaterial color="#121214" roughness={0.85} />
        </mesh>
      ))}
      </group>
    </group>
  );
}

/** A rug: a woven blue field with a cream border and a stripe, drawn once on a canvas. */
function Rug(props: ThreeElements["mesh"]) {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 340;
    const g = c.getContext("2d")!;
    g.fillStyle = "#e9e1cf";
    g.fillRect(0, 0, 512, 340);
    g.fillStyle = BLUE;
    g.fillRect(22, 22, 468, 296);
    g.strokeStyle = "#e9e1cf";
    g.lineWidth = 4;
    g.strokeRect(44, 44, 424, 252);
    for (let x = 70; x < 450; x += 38) g.fillRect(x, 160, 18, 20);
    // the weave: fine noise so it isn't a flat colour
    const px = g.getImageData(0, 0, 512, 340);
    for (let i = 0; i < px.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 22;
      px.data[i] += n;
      px.data[i + 1] += n;
      px.data[i + 2] += n;
    }
    g.putImageData(px, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow {...props}>
      <planeGeometry args={[3.6, 2.4]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
}

/** A wooden record crate on the floor, packed with sleeves for digging through. */
function Crate({ act, ...props }: { act: string } & ThreeElements["group"]) {
  const flips = useFlip(act, -0.3);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a6b43", roughness: 0.8 }), []);
  const sleeves = useMemo(() => ["#1e1299", "#e9e4d8", "#2b2a33", "#c8a27a", "#3b2416", "#f4f1ea", "#1e1299", "#e0694f", "#2b2a33", "#e8b04a"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })), []);
  return (
    <group {...props} userData={{ act }}>
      {/* base and four sides, open at the top */}
      <mesh position={[0, 0.01, 0]} material={wood} receiveShadow>
        <boxGeometry args={[0.36, 0.02, 0.5]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={`x${sx}`} position={[sx * 0.17, 0.13, 0]} material={wood} castShadow>
          <boxGeometry args={[0.02, 0.26, 0.5]} />
        </mesh>
      ))}
      {[-1, 1].map((sz) => (
        <mesh key={`z${sz}`} position={[0, 0.1, sz * 0.24]} material={wood} castShadow>
          <boxGeometry args={[0.34, 0.2, 0.02]} />
        </mesh>
      ))}
      {sleeves.map((m, i) => (
        <mesh key={i} ref={(o) => void (flips.current[i] = o)} material={m} position={[0, 0.17, -0.18 + i * 0.038]} rotation={[-0.3, 0, 0]} castShadow>
          <boxGeometry args={[SLEEVE, SLEEVE, 0.006]} />
        </mesh>
      ))}
    </group>
  );
}

/** Books and a few records filling the bookshelf's boards, as one instanced mesh (one draw call).
 * Laid out in the shelf's own frame: x along the boards, y up from the floor, z front to back. */
function Books() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    let t = 11;
    const rnd = () => (t = (t * 9301 + 49297) % 233280) / 233280;
    const out: { x: number; y: number; w: number; h: number; d: number; lean: number; c: string }[] = [];
    const palette = ["#1e1299", "#e9e4d8", "#c8a27a", "#3b2416", "#2b2a33", "#8a5a3b", "#e0694f", "#e8b04a", "#6b7a8f", "#f4f1ea"];
    // each board's top and the clear height above it
    const boards: [number, number][] = [
      [0.11, 0.25],
      [0.39, 0.25],
      [0.67, 0.26],
      [0.96, 0.29],
      [1.28, 0.35],
      [1.66, 0.33],
    ];
    boards.forEach(([y, room], b) => {
      let x = -0.57;
      while (x < 0.5) {
        const pick = rnd();
        if (pick < 0.1) {
          x += 0.08 + rnd() * 0.1; // a gap
        } else if (pick < 0.2) {
          // a stack lying flat
          const n = 2 + Math.floor(rnd() * 3);
          const w = 0.16 + rnd() * 0.06;
          for (let k = 0; k < n; k++) out.push({ x: x + w / 2, y: y + 0.02 + k * 0.04, w, h: 0.035, d: 0.2, lean: 0, c: palette[Math.floor(rnd() * palette.length)] });
          x += w + 0.03;
        } else if (room > 0.32 && pick < 0.35) {
          // a run of records on the taller boards
          for (let k = 0; k < 6; k++) out.push({ x: x + k * 0.012, y: y + SLEEVE / 2, w: 0.006, h: SLEEVE, d: SLEEVE, lean: 0, c: palette[(b + k) % palette.length] });
          x += 0.1;
        } else {
          const w = 0.022 + rnd() * 0.03;
          const h = Math.min(room - 0.02, 0.17 + rnd() * 0.09);
          const lean = x > 0.42 ? -0.25 : 0; // the last one on a board leans
          out.push({ x: x + w / 2, y: y + h / 2, w, h, d: 0.16 + rnd() * 0.06, lean, c: palette[Math.floor(rnd() * palette.length)] });
          x += w + 0.002;
        }
      }
    });
    return out;
  }, []);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.x, it.y, 0);
      o.rotation.set(0, 0, it.lean);
      o.scale.set(it.w, it.h, it.d);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);

  // "Pull a book": the next upright book slides out towards you, waits, and slides back
  const since = usePoke("books");
  const pulled = useRef({ index: -1, turn: 0, done: true });
  const upright = useMemo(() => items.flatMap((it, i) => (it.lean === 0 && it.h > 0.12 && it.w < 0.06 ? [i] : [])), [items]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const m = mesh.current;
    if (!m || !upright.length) return;
    const e = since();
    const st = pulled.current;
    if (e < 0.05 && st.done) {
      st.turn += 1;
      st.index = upright[(st.turn * 37) % upright.length];
      st.done = false;
    }
    if (st.done || st.index < 0) return;
    const out = THREE.MathUtils.clamp(e / 0.35, 0, 1) * THREE.MathUtils.clamp((2.6 - e) / 0.35, 0, 1);
    const it = items[st.index];
    o.position.set(it.x, it.y, out * 0.15);
    o.rotation.set(0, 0, 0);
    o.scale.set(it.w, it.h, it.d);
    o.updateMatrix();
    m.setMatrixAt(st.index, o.matrix);
    m.instanceMatrix.needsUpdate = true;
    if (e > 2.6) st.done = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.85} />
    </instancedMesh>
  );
}

/** A pendant lamp you can switch: the model, a glowing bulb and its warm light (dim yellow at night). */
function Pendant({ act, on, night, shadow = false, position }: { act: string; on: boolean; night: boolean; shadow?: boolean; position: [number, number] }) {
  const { H } = ROOM;
  const [x, z] = position;
  const glow = night ? "#ffb547" : "#ffd6a5";
  return (
    <group userData={{ act }}>
      <Model name="modern_ceiling_lamp_01" position={[x, H - 1.17, z]} />
      <mesh position={[x, H - 0.9, z]}>
        <sphereGeometry args={[0.05, 16, 12]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={on ? 2.5 : 0} />
      </mesh>
      <pointLight
        position={[x, H - 0.85, z]}
        intensity={on ? (night ? 3.2 : shadow ? 10 : 6) : 0}
        distance={night ? 7 : 10}
        decay={1.6}
        color={glow}
        castShadow={shadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
    </group>
  );
}

/** The window: a wooden frame, a sill, an upper pane and a lower sash that slides up when opened. */
function Window({ open }: { open: boolean }) {
  const { W } = ROOM;
  const { z0, z1, y0, y1 } = WINDOW;
  const w = z1 - z0;
  const h = y1 - y0;
  const zc = (z0 + z1) / 2;
  const mid = y0 + h / 2;
  const sash = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (sash.current) sash.current.position.y += ((open ? h * 0.42 : 0) - sash.current.position.y) * Math.min(1, dt * 3);
  });
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9e4d8", roughness: 0.6 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eef4f8", transparent: true, opacity: 0.05, roughness: 0.05, metalness: 0.1, depthWrite: false }), []);
  return (
    <group userData={{ act: "window" }}>
      {/* the frame round the opening */}
      <mesh position={[W / 2, y1 + 0.035, zc]} material={wood}>
        <boxGeometry args={[0.2, 0.07, w + 0.14]} />
      </mesh>
      <mesh position={[W / 2, y0 - 0.035, zc]} material={wood}>
        <boxGeometry args={[0.2, 0.07, w + 0.14]} />
      </mesh>
      {[z0 - 0.035, z1 + 0.035].map((z) => (
        <mesh key={z} position={[W / 2, mid, z]} material={wood}>
          <boxGeometry args={[0.2, h, 0.07]} />
        </mesh>
      ))}
      {/* the sill inside */}
      <mesh position={[W / 2 - 0.13, y0 - 0.02, zc]} material={wood} receiveShadow>
        <boxGeometry args={[0.26, 0.04, w + 0.3]} />
      </mesh>
      {/* the upper pane, fixed */}
      <group position={[W / 2 + 0.03, mid + h / 4, zc]}>
        <mesh rotation={[0, -Math.PI / 2, 0]} material={glass}>
          <planeGeometry args={[w, h / 2]} />
        </mesh>
        <mesh position={[0, -h / 4, 0]} material={wood}>
          <boxGeometry args={[0.05, 0.04, w]} />
        </mesh>
      </group>
      {/* the lower sash, which slides up behind it */}
      <group ref={sash}>
        <group position={[W / 2 - 0.02, y0 + h / 4, zc]}>
          <mesh rotation={[0, -Math.PI / 2, 0]} material={glass}>
            <planeGeometry args={[w, h / 2]} />
          </mesh>
          <mesh position={[0, h / 4, 0]} material={wood}>
            <boxGeometry args={[0.05, 0.04, w]} />
          </mesh>
          <mesh position={[0, 0, 0]} material={wood}>
            <boxGeometry args={[0.04, h / 2, 0.03]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** The way out: a blue door in the front wall that swings into the room onto daylight (or a blue
 * night) beyond. Walk takes you back to the home page once it's open. */
function Door({ open, night }: { open: boolean; night: boolean }) {
  const { x, w, h } = DOOR;
  const z = ROOM.D / 2;
  const leaf = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (leaf.current) leaf.current.rotation.y += ((open ? -1.35 : 0) - leaf.current.rotation.y) * Math.min(1, dt * 2.5);
  });
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9e4d8", roughness: 0.6 }), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.45 }), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.3, metalness: 1 }), []);
  return (
    <group userData={{ act: "door" }}>
      {/* the light beyond the doorway, hidden while the door is shut */}
      <mesh position={[x, h / 2, z - 0.01]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={night ? "#2a2f80" : "#fff6e0"} toneMapped={false} />
      </mesh>
      {/* the frame */}
      {[x - w / 2 - 0.04, x + w / 2 + 0.04].map((jx) => (
        <mesh key={jx} position={[jx, h / 2 + 0.04, z - 0.05]} material={wood}>
          <boxGeometry args={[0.08, h + 0.08, 0.1]} />
        </mesh>
      ))}
      <mesh position={[x, h + 0.04, z - 0.05]} material={wood}>
        <boxGeometry args={[w + 0.16, 0.08, 0.1]} />
      </mesh>
      {/* the leaf, hinged on the right */}
      <group ref={leaf} position={[x + w / 2, 0, z - 0.06]}>
        <mesh position={[-w / 2, h / 2, 0]} material={paint}>
          <boxGeometry args={[w - 0.01, h - 0.01, 0.045]} />
        </mesh>
        {/* two raised panels on the room side */}
        {[0.62, 1.55].map((py, i) => (
          <mesh key={py} position={[-w / 2, py, -0.028]} material={paint}>
            <boxGeometry args={[w - 0.24, i ? 0.95 : 0.85, 0.012]} />
          </mesh>
        ))}
        <mesh position={[-w + 0.09, 1.02, -0.05]} material={brass}>
          <sphereGeometry args={[0.03, 16, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/** The rest of the room, for /studio only: bookshelf, crates, sofa, work table with the laptop and
 * its CCTV, plants, the window and its view, a second pendant. Nearly everything can be used. */
function Furnishings({
  lamp,
  night,
  windowOpen,
  doorOpen,
  music,
  cctv,
  scare,
}: {
  lamp: boolean;
  night: boolean;
  windowOpen: boolean;
  doorOpen: boolean;
  music: boolean;
  cctv: boolean;
  scare: number;
}) {
  const { W, D } = ROOM;
  // the rigged person is heavy (6.5 MB): fetch it a few seconds after the room is up
  const [people, setPeople] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setPeople(true), 4000);
    return () => window.clearTimeout(t);
  }, []);
  const standIns = (
    <>
      <Avatar look={scare >= 2} visible={cctv} position={[-2.9, 0, 3.02]} />
      <Figure on={scare === 1} position={[-2.75, 0, 2.2]} />
    </>
  );
  return (
    <group>
      {/* the left wall: a bookshelf, crates of records and two paintings above them */}
      <group position={[-W / 2 + 0.3, 0, -0.4]} rotation={[0, Math.PI / 2, 0]} userData={{ act: "books" }}>
        <Model name="wooden_bookshelf_worn" />
        <Books />
      </group>
      <Crate act="crate0" position={[-W / 2 + 0.5, 0, 1.25]} />
      <Crate act="crate1" position={[-W / 2 + 0.5, 0, 1.85]} rotation={[0, 0.08, 0]} />
      <Wobble act="painting3" motion="swing" position={[-W / 2 + 0.02, 1.75, 1.2]} rotation={[0, Math.PI / 2, 0]}>
        <Painting src="/assets/art/two-suns.webp" portrait />
      </Wobble>
      <Wobble act="painting4" motion="swing" position={[-W / 2 + 0.02, 1.75, 2.05]} rotation={[0, Math.PI / 2, 0]}>
        <Painting src="/assets/art/arches.webp" portrait />
      </Wobble>

      {/* the front: a sofa on a rug, the coffee table, two paintings over the sofa */}
      <Rug position={[0.6, 0.004, 2.75]} />
      <Model name="sofa_03" position={[0.6, 0, D / 2 - 0.55]} rotation={[0, Math.PI, 0]} userData={{ act: "sofa" }} />
      <Model name="modern_coffee_table_01" position={[0.6, 0, 2.4]} rotation={[0, Math.PI / 2, 0]} />
      <Wobble act="vase" motion="wobble" position={[0.35, 0.39, 2.4]}>
        <Model name="ceramic_vase_01" scale={0.7} />
      </Wobble>
      <Wobble act="painting5" motion="swing" position={[0.05, 1.95, D / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
        <Painting src="/assets/art/night-market.webp" portrait />
      </Wobble>
      <Wobble act="painting6" motion="swing" position={[1.15, 1.95, D / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
        <Painting src="/assets/art/window.webp" portrait />
      </Wobble>

      {/* the work table: the laptop (and the camera watching it), a framed photo, a plant, the chair */}
      <Model name="WoodenTable_01" position={[-2.8, 0, D / 2 - 0.42]} />
      <Model name="classic_laptop" position={[-3.05, 0.55, D / 2 - 0.4]} rotation={[0, Math.PI, 0]} scale={0.55} userData={{ act: "laptop" }} />
      <Model name="standing_picture_frame_01" position={[-2.25, 0.55, D / 2 - 0.3]} rotation={[0, Math.PI / 2 + 0.3, 0]} />
      <Wobble act="plant3" motion="sway" position={[-3.55, 0.55, D / 2 - 0.3]}>
        <Model name="potted_plant_04" scale={1.3} />
      </Wobble>
      <Wobble act="deskchair" motion="spin" position={[-2.9, 0, 3]}>
        <Model name="GreenChair_01" />
      </Wobble>
      <CctvCam position={[-4.85, 3.15, 4.1]} rotation={[0.55, -2.1, 0]} />
      {/* "you" at the laptop, and the one behind you: only the CCTV ever sees them */}
      {people ? (
        <Suspense fallback={standIns}>
          <Person clip="typing" look={scare >= 2 ? -1 : 0} active={cctv} visible={cctv} position={[-2.9, 0, 3.02]} />
          <Flicker on={scare === 1}>
            <Person clip="idle" dark active={scare === 1} position={[-2.75, 0, 2.2]} />
          </Flicker>
        </Suspense>
      ) : (
        standIns
      )}

      {/* plants in the corners */}
      <Wobble act="plant0" motion="sway" position={[-W / 2 + 0.3, 0, -D / 2 + 0.35]}>
        <Model name="potted_plant_04" scale={3.4} />
      </Wobble>
      <Wobble act="plant1" motion="sway" position={[W / 2 - 0.3, 0, -D / 2 + 0.35]} rotation={[0, 1.2, 0]}>
        <Model name="potted_plant_04" scale={3.4} />
      </Wobble>
      <Wobble act="plant2" motion="sway" position={[W / 2 - 0.3, 0, D / 2 - 0.35]} rotation={[0, 2.4, 0]}>
        <Model name="potted_plant_04" scale={3.8} />
      </Wobble>

      {/* the window on the right wall and the waterfall beyond it */}
      <Window open={windowOpen} />
      <Outside wallX={W / 2} z={(WINDOW.z0 + WINDOW.z1) / 2} y={(WINDOW.y0 + WINDOW.y1) / 2} night={night} open={windowOpen} music={music} />

      {/* the door out, in the front wall */}
      <Door open={doorOpen} night={night} />

      {/* a second pendant over the sofa */}
      <Pendant act="lamp1" on={lamp} night={night} position={[0.6, 2.4]} />
    </group>
  );
}

export default function Room({
  highlight,
  spin,
  away = null,
  loaded = true,
  full = false,
  night = false,
  lamps = [true, true],
  windowOpen = false,
  doorOpen = false,
  cctv = false,
  scare = 0,
  pokes,
}: {
  highlight?: React.RefObject<number>;
  spin?: React.RefObject<number>;
  away?: number | null;
  loaded?: boolean;
  full?: boolean;
  /** Negative mode: night outside, the lamps a dim yellow. */
  night?: boolean;
  lamps?: [boolean, boolean];
  windowOpen?: boolean;
  doorOpen?: boolean;
  cctv?: boolean;
  scare?: number;
  pokes?: React.RefObject<Record<string, number>>;
}) {
  const { W } = ROOM;
  const sideTable = { x: 3.4, z: -2.4 };
  return (
    <PokeContext.Provider value={pokes ?? null}>
      <group>
        <Environment files={`${A}/art_studio_512.hdr`} environmentIntensity={night ? 0.08 : 0.6} />
        <ambientLight intensity={night ? 0.04 : 0.18} color={night ? "#6b6fa8" : "#ffffff"} />
        {/* daylight from the front left, or a faint blue moonlight at night */}
        <directionalLight
          position={[-4, 5, 5]}
          intensity={night ? 0.12 : 0.9}
          color={night ? "#8ea2ff" : "#fff4e6"}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-3}
        />
        <Pendant act="lamp0" on={lamps[0]} night={night} shadow position={[0, -2.9]} />

        <Shell window={full} />
        <Records highlight={highlight} away={away} />
        <group userData={{ act: "stock" }}>
          <Stock />
          <Model name="wooden_display_shelves_01" position={[-W / 2 + 0.2, 0, -2.6]} />
        </group>
        <Model name="modern_wooden_cabinet" position={[CONSOLE.x, 0, CONSOLE.z]} />
        <Turntable spin={spin} loaded={loaded} />
        <Speaker position={[-1.75, 0, BACK_Z + 0.35]} />
        <Speaker position={[1.75, 0, BACK_Z + 0.35]} />

        {/* the listening corner */}
        <Model name="mid_century_lounge_chair" position={[CHAIR.x, 0, CHAIR.z]} rotation={[0, CHAIR.yaw, 0]} userData={{ act: "lounge" }} />
        {/* the ottoman sits off to one side, so it doesn't fill the view when you're seated */}
        <Wobble act="ottoman" motion="bounce" position={[2.3, 0, -2.45]} rotation={[0, CHAIR.yaw + 0.5, 0]}>
          <Model name="Ottoman_01" />
        </Wobble>
        <Wobble act="sidetable" motion="wobble" position={[sideTable.x, 0, sideTable.z]}>
          <Model name="side_table_01" />
        </Wobble>
        <Wobble act="ukulele" motion="wobble" position={[W / 2 - 0.08, 0, 1.75]} rotation={[0.18, -Math.PI / 2, 0]}>
          <Model name="Ukulele_01" />
        </Wobble>
        <Wobble act="painting0" motion="swing" position={[W / 2 - 0.02, 1.7, -0.35]} rotation={[0, -Math.PI / 2, 0]}>
          <Painting src="/assets/art/study-in-blue.webp" />
        </Wobble>
        <Wobble act="painting1" motion="swing" position={[W / 2 - 0.02, 1.7, 0.5]} rotation={[0, -Math.PI / 2, 0]}>
          <Painting src="/assets/art/low-tide.webp" />
        </Wobble>
        <Wobble act="painting2" motion="swing" position={[W / 2 - 0.02, 1.7, 1.35]} rotation={[0, -Math.PI / 2, 0]}>
          <Painting src="/assets/art/field.webp" />
        </Wobble>

        {full && <Furnishings lamp={lamps[1]} night={night} windowOpen={windowOpen} doorOpen={doorOpen} music={loaded} cctv={cctv} scare={scare} />}
      </group>
    </PokeContext.Provider>
  );
}

useGLTF.preload(`${A}/modern_wooden_cabinet/modern_wooden_cabinet.gltf`);
