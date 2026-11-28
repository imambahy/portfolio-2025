"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cactus, ear, eyeVinyl, melt, type Ink } from "../../doodles/canvasDoodles";
import { COUNTER, CRATE_TABLES, D, H, HX, HZ, KIT_SCALE, LAMPS, PIECES, TABLE_TOP, W, furniture, type CrateTable, type Piece } from "./floorPlan";

// The shop's room: plank floor, cream walls over a deep blue wainscot, the glass shopfront with the
// street outside, Kenney's furniture, and the pieces built here (the crate tables, the posters). Lit by the afternoon through the windows; in Negative mode it is night and the
// lamps glow yellow.

const WALL = "#efe4cf";
const WAINSCOT = "#2d2b80";
const WOOD = "#8a5a3a";
const WOOD_DARK = "#5e3b25";
const INK = "#1e1299";
const PAPER = "#fbfbf8";
const LILAC = "#dcd8ec";

/** Negative mode (data-theme="negative" on <html>) is night in the shop. */
export function useNight() {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setNight(el.dataset.theme === "negative");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return night;
}

const cssFont = (name: string, fallback: string) =>
  (typeof document !== "undefined" && getComputedStyle(document.documentElement).getPropertyValue(name).trim()) || fallback;

/** A canvas texture drawn once the site's fonts are ready (and again when `deps` change). */
export function useCanvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[], repeat?: [number, number]) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(...repeat);
    }
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      const ctx = (tex.image as HTMLCanvasElement).getContext("2d")!;
      ctx.clearRect(0, 0, w, h);
      draw(ctx);
      tex.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, ...deps]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** A Kenney piece, recentred (the kit's origins sit on a corner) so it stands centred on (x, z). */
function Furniture({ name, x, z, rot = 0, y = 0 }: Piece) {
  const { scene } = useGLTF(furniture(name));
  const obj = useMemo(() => {
    const inner = scene.clone(true);
    inner.scale.setScalar(KIT_SCALE);
    inner.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(inner);
    const c = b.getCenter(new THREE.Vector3());
    inner.position.set(-c.x, -b.min.y, -c.z);
    const g = new THREE.Group();
    g.add(inner);
    return g;
  }, [scene]);
  useLayoutEffect(() => {
    obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  }, [obj]);
  return <primitive object={obj} position={[x, y, z]} rotation={[0, rot, 0]} />;
}

/** Warm planks, drawn once into a repeating texture. */
function Floor() {
  const tex = useCanvasTexture(
    512,
    512,
    (ctx) => {
      const rows = 8;
      const tones = ["#b98258", "#b07a51", "#c28c61", "#a9744c", "#b5805a"];
      for (let r = 0; r < rows; r++) {
        const y = (r * 512) / rows;
        let x = r % 2 ? -128 : 0;
        let k = r * 3;
        while (x < 512) {
          const len = 200 + ((k * 53) % 120);
          ctx.fillStyle = tones[k % tones.length];
          ctx.fillRect(x, y, len, 512 / rows);
          ctx.fillStyle = "rgba(60,32,18,0.35)";
          ctx.fillRect(x, y, 2, 512 / rows);
          x += len;
          k++;
        }
        ctx.fillStyle = "rgba(60,32,18,0.4)";
        ctx.fillRect(0, y, 512, 2);
      }
    },
    [],
    [W / 2.2, D / 2.2]
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[W, D]} />
      <meshStandardMaterial map={tex} roughness={0.85} />
    </mesh>
  );
}

/** A solid wall panel from (x0..x1, y0..y1) on a wall: `axis` z means it runs along x at depth `at`. */
function Panel({ axis, at, a0, a1, y0, y1, color, thick = 0.12 }: { axis: "x" | "z"; at: number; a0: number; a1: number; y0: number; y1: number; color: string; thick?: number }) {
  const len = a1 - a0;
  const mid = (a0 + a1) / 2;
  const h = y1 - y0;
  return (
    <mesh position={axis === "z" ? [mid, y0 + h / 2, at] : [at, y0 + h / 2, mid]} castShadow receiveShadow>
      <boxGeometry args={axis === "z" ? [len, h, thick] : [thick, h, len]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

/** A full wall: wainscot to 1 m, the cream above it, and a dado rail between. */
function Wall({ axis, at, from, to }: { axis: "x" | "z"; at: number; from: number; to: number }) {
  const inward = at > 0 ? -1 : 1;
  return (
    <group>
      <Panel axis={axis} at={at} a0={from} a1={to} y0={0} y1={1} color={WAINSCOT} />
      <Panel axis={axis} at={at} a0={from} a1={to} y0={1} y1={H} color={WALL} />
      <Panel axis={axis} at={at + inward * 0.07} a0={from} a1={to} y0={0.98} y1={1.04} color={WOOD_DARK} thick={0.04} />
    </group>
  );
}

/** The street seen through the shopfront: sky, the buildings across the road, a strip of pavement. */
function Street({ night }: { night: boolean }) {
  const tex = useCanvasTexture(
    1024,
    512,
    (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, night ? "#141046" : "#bcd3f2");
      sky.addColorStop(1, night ? "#2c2470" : "#f6e4cc");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1024, 512);
      // the row of buildings across the road
      const blocks = [
        [0, 150, 170],
        [170, 90, 130],
        [300, 200, 160],
        [460, 120, 120],
        [580, 170, 150],
        [730, 110, 140],
        [870, 180, 154],
      ];
      blocks.forEach(([x, top, w], i) => {
        ctx.fillStyle = night ? ["#221c5e", "#2a2368", "#1d1852"][i % 3] : ["#d9c7b0", "#cbb8a6", "#e2d3bf"][i % 3];
        ctx.fillRect(x, top, w, 380 - top);
        for (let wy = top + 24; wy < 350; wy += 40)
          for (let wx = x + 16; wx < x + w - 24; wx += 34) {
            const lit = night && ((wx * 73856093) ^ (wy * 19349663)) % 7 < 3;
            ctx.fillStyle = lit ? "#ffd36b" : night ? "#15113f" : "#9fb4cf";
            ctx.fillRect(wx, wy, 16, 22);
          }
      });
      ctx.fillStyle = night ? "#1a1648" : "#b9b2a6";
      ctx.fillRect(0, 380, 1024, 132);
      ctx.fillStyle = night ? "#28226a" : "#d8d1c4";
      ctx.fillRect(0, 380, 1024, 18);
    },
    [night]
  );
  return (
    <mesh position={[0, 4.4, HZ + 10]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[36, 18]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/** The south wall: a low sill, tall panes of glass in wooden frames, the glass door in the middle. */
function Shopfront() {
  const z = HZ;
  const SILL = 0.6;
  const HEAD = 2.7;
  const glass = <meshPhysicalMaterial color="#dfeaf2" transparent opacity={0.12} roughness={0.05} metalness={0} depthWrite={false} />;
  const mullions = [-HX, -3.0, -1.5, -0.6, 0.6, 1.5, 3.0, HX];
  return (
    <group>
      {/* sill (not under the door) and the head over everything */}
      <Panel axis="z" at={z} a0={-HX} a1={-0.6} y0={0} y1={SILL} color={WAINSCOT} />
      <Panel axis="z" at={z} a0={0.6} a1={HX} y0={0} y1={SILL} color={WAINSCOT} />
      <Panel axis="z" at={z} a0={-HX} a1={HX} y0={HEAD} y1={H} color={WALL} />
      {/* the glass */}
      {[
        [-HX, -0.6, SILL],
        [0.6, HX, SILL],
        [-0.6, 0.6, 0.02],
      ].map(([a, b, y0]) => (
        <mesh key={a} position={[(a + b) / 2, (y0 + HEAD) / 2, z]}>
          <planeGeometry args={[b - a, HEAD - y0]} />
          {glass}
        </mesh>
      ))}
      {/* frames */}
      {mullions.map((x) => (
        <mesh key={x} position={[x, HEAD / 2, z - 0.02]} castShadow>
          <boxGeometry args={[0.07, HEAD, 0.1]} />
          <meshStandardMaterial color={WOOD_DARK} />
        </mesh>
      ))}
      {[SILL, HEAD].map((y) => (
        <mesh key={y} position={[0, y, z - 0.02]} castShadow>
          <boxGeometry args={[W, 0.07, 0.1]} />
          <meshStandardMaterial color={WOOD_DARK} />
        </mesh>
      ))}
      {/* the door's push bar */}
      <mesh position={[0.35, 1.05, z - 0.06]}>
        <boxGeometry args={[0.04, 0.5, 0.04]} />
        <meshStandardMaterial color="#c9a86a" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** A wooden table with two open crates on it, ready for records. */
function CrateTableMesh({ x, z, w, d }: CrateTable) {
  const legs: [number, number][] = [
    [-w / 2 + 0.06, -d / 2 + 0.06],
    [w / 2 - 0.06, -d / 2 + 0.06],
    [-w / 2 + 0.06, d / 2 - 0.06],
    [w / 2 - 0.06, d / 2 - 0.06],
  ];
  const crateW = w / 2 - 0.08;
  const crateD = d - 0.12;
  const crateH = 0.3;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, TABLE_TOP - 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.06, d]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      {legs.map(([lx, lz]) => (
        <mesh key={`${lx}${lz}`} position={[lx, (TABLE_TOP - 0.06) / 2, lz]} castShadow>
          <boxGeometry args={[0.06, TABLE_TOP - 0.06, 0.06]} />
          <meshStandardMaterial color={WOOD_DARK} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (w / 4), TABLE_TOP, 0]}>
          {/* floor, two long sides, two ends: an open-topped box */}
          {(
            [
              [0, 0.01, 0, crateW, 0.02, crateD],
              [0, crateH / 2, -crateD / 2, crateW, crateH, 0.02],
              [0, crateH / 2, crateD / 2, crateW, crateH * 0.35, 0.02],
              [-crateW / 2, crateH / 2, 0, 0.02, crateH, crateD],
              [crateW / 2, crateH / 2, 0, 0.02, crateH, crateD],
            ] as const
          ).map(([px, py, pz, sx, sy, sz], i) => (
            <mesh key={i} position={[px, i === 2 ? (crateH * 0.35) / 2 : py, pz]} castShadow receiveShadow>
              <boxGeometry args={[sx, sy, sz]} />
              <meshStandardMaterial color="#c79a68" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** A printed poster in a thin frame, flat on a wall. */
function Poster({ x, y, z, rot = 0, w, h, draw, id, cw = 512 }: { x: number; y: number; z: number; rot?: number; w: number; h: number; draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void; id: string; cw?: number }) {
  const ch = Math.round((cw * h) / w);
  const tex = useCanvasTexture(cw, ch, (ctx) => draw(ctx, cw, ch), [id]);
  return (
    <group position={[x, y, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0, -0.01]} castShadow>
        <boxGeometry args={[w + 0.06, h + 0.06, 0.02]} />
        <meshStandardMaterial color={WOOD_DARK} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
    </group>
  );
}

const fonts = () => ({ shantell: cssFont("--font-shantell", "sans-serif"), inter: cssFont("--font-inter-tight", "sans-serif") });

/** Lines centred on a poster, shrunk to fit its width. */
function setLines(ctx: CanvasRenderingContext2D, lines: string[], font: (size: number) => string, cw: number, top: number, size: number, gap = 1.1) {
  let s = size;
  ctx.font = font(s);
  while (Math.max(...lines.map((l) => ctx.measureText(l).width)) > cw * 0.84 && s > 18) ctx.font = font((s -= 2));
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  lines.forEach((l, i) => ctx.fillText(l, cw / 2, top + i * s * gap));
  return s;
}

/** The shop's own posters and its name over the north wall (our words, drawn here). */
function Posters() {
  const north = -HZ + 0.07;
  return (
    <group>
      <Poster
        id="name"
        x={-2.1}
        y={2.62}
        z={north}
        w={3.4}
        h={0.62}
        cw={1024}
        draw={(ctx, cw, ch) => {
          const { inter } = fonts();
          ctx.fillStyle = INK;
          ctx.fillRect(0, 0, cw, ch);
          ctx.fillStyle = PAPER;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `800 96px ${inter}`;
          ctx.fillText("REKAM JEJAK", cw / 2, ch * 0.4);
          ctx.font = `600 24px ${inter}`;
          ctx.fillText("PIRINGAN HITAM & ARSIP KARIER · SEJAK 2020", cw / 2, ch * 0.8);
        }}
      />
      {(
        [
          ["skip", -3.4, ["DILARANG", "SKIP", "INTRO"]],
          ["habis", -2.1, ["PUTAR", "SAMPAI", "HABIS"]],
          ["sisi", -0.8, ["SISI B", "JUGA", "DIDENGAR"]],
        ] as const
      ).map(([id, x, lines], i) => (
        <Poster
          key={id}
          id={id}
          x={x}
          y={1.68}
          z={north}
          w={0.8}
          h={1.06}
          draw={(ctx, cw, ch) => {
            const { shantell, inter } = fonts();
            ctx.fillStyle = i === 1 ? INK : PAPER;
            ctx.fillRect(0, 0, cw, ch);
            ctx.strokeStyle = i === 1 ? PAPER : INK;
            ctx.lineWidth = 10;
            ctx.strokeRect(22, 22, cw - 44, ch - 44);
            // one of the absurd doodles, in the poster's two colours
            const w = cw * 0.48;
            const colours = i === 1 ? { ink: PAPER, paper: INK, tint: "#5a52c4" } : { ink: INK, paper: PAPER, tint: LILAC };
            [melt, eyeVinyl, ear][i](ctx, (cw - w) / 2, ch * 0.08, w, colours);
            ctx.fillStyle = i === 1 ? PAPER : INK;
            setLines(ctx, [...lines], (s) => `700 ${s}px ${shantell}`, cw, ch * 0.54, 70);
            ctx.font = `600 18px ${inter}`;
            ctx.textAlign = "center";
            ctx.fillText("REKAM JEJAK", cw / 2, ch - 64);
          }}
        />
      ))}
      {/* the cashier's sign, hung over the counter */}
      <group position={[2.3, 2.55, COUNTER.z - 0.2]}>
        {[-0.5, 0.5].map((dx) => (
          <mesh key={dx} position={[dx, 0.38, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.5, 4]} />
            <meshStandardMaterial color="#444" />
          </mesh>
        ))}
        <Poster
          id="kasir"
          x={0}
          y={0}
          z={0}
          w={1.3}
          h={0.3}
          draw={(ctx, cw, ch) => {
            const { inter } = fonts();
            ctx.fillStyle = PAPER;
            ctx.fillRect(0, 0, cw, ch);
            ctx.fillStyle = INK;
            ctx.font = `800 54px ${inter}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("KASIR", cw / 2, ch / 2 + 2);
          }}
        />
      </group>
    </group>
  );
}

/** One of the absurd doodles as a cut-out standing in the room (a transparent canvas texture). */
function Cutout({ draw, w, h, position, rotation = [0, 0, 0], viewW, viewH }: { draw: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: Ink) => void; w: number; h: number; position: [number, number, number]; rotation?: [number, number, number]; viewW: number; viewH: number }) {
  const cw = 512;
  const ch = Math.round((cw * viewH) / viewW);
  const tex = useCanvasTexture(cw, ch, (ctx) => draw(ctx, 0, 0, cw, { ink: INK, paper: PAPER, tint: LILAC }), [viewW]);
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} transparent alphaTest={0.4} side={THREE.DoubleSide} roughness={0.9} />
    </mesh>
  );
}

/** The melting record on the east wall, keeping real time (WIB) with two hands. */
function MeltingClock() {
  const hour = useRef<THREE.Mesh>(null);
  const minute = useRef<THREE.Mesh>(null);
  const W = 0.8;
  const H = (W * 210) / 220;
  // the disc's centre within the drawing (110, 82 of 220 x 210)
  const cx = (110 / 220 - 0.5) * W;
  const cy = (0.5 - 82 / 210) * H;
  const tick = useRef(0);
  useFrame(() => {
    if (tick.current++ % 30) return; // twice a second is plenty for a clock
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
    const m = now.getMinutes() + now.getSeconds() / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });
  return (
    <group position={[HX - 0.07, 2.15, 0.45]} rotation={[0, -Math.PI / 2, 0]}>
      <Cutout draw={melt} w={W} h={H} position={[0, 0, 0]} viewW={220} viewH={210} />
      {(
        [
          [hour, 0.12, 0.018],
          [minute, 0.2, 0.012],
        ] as const
      ).map(([ref, len, thick], k) => (
        <group key={k} position={[cx, cy, 0.01]}>
          <mesh ref={ref}>
            <boxGeometry args={[thick, len, 0.006]} />
            <meshStandardMaterial color={k ? LILAC : PAPER} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** The studio's absurd things: the melting clock, the big ear on the counter, the cactus by the till. */
function AbsurdProps() {
  return (
    <group>
      <MeltingClock />
      <Cutout draw={ear} w={0.34} h={(0.34 * 220) / 210} position={[1.75, COUNTER.top + 0.18, COUNTER.z - 0.08]} rotation={[0, 0.35, 0]} viewW={210} viewH={220} />
      <Cutout draw={cactus} w={0.24} h={(0.24 * 230) / 170} position={[2.85, COUNTER.top + 0.162, COUNTER.z - 0.1]} rotation={[0, -0.2, 0]} viewW={170} viewH={230} />
    </group>
  );
}

/** Daylight from the shopfront and lamps inside; at night only the lamps, glowing yellow. */
function Lights({ night, mapSize }: { night: boolean; mapSize: number }) {
  return (
    <>
      <hemisphereLight args={[night ? "#3a3580" : "#fff1de", night ? "#1c1838" : "#c2a487", night ? 0.55 : 1.2]} />
      <directionalLight
        color={night ? "#7f8cff" : "#ffd9a8"}
        intensity={night ? 0.25 : 2.6}
        position={[-3, 5.5, HZ + 6]}
        castShadow
        shadow-mapSize={[mapSize, mapSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
      {LAMPS.map(([x, z]) => (
        <pointLight key={`${x}${z}`} position={[x, H - 0.6, z]} color={night ? "#ffcf5a" : "#ffe7c2"} intensity={night ? 5 : 2} distance={6} decay={1.6} />
      ))}
      {/* the shades themselves glow */}
      {LAMPS.map(([x, z]) => (
        <mesh key={`g${x}${z}`} position={[x, H - 0.47, z]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color={night ? "#ffd36b" : "#fff3dc"} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

export default function Room({ mapSize }: { mapSize: number }) {
  const night = useNight();
  return (
    <>
      <color attach="background" args={[night ? "#141046" : "#efe4cf"]} />
      <Lights night={night} mapSize={mapSize} />
      <Floor />
      {/* ceiling */}
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#e6d8bf" roughness={1} />
      </mesh>
      <Wall axis="z" at={-HZ - 0.06} from={-HX - 0.12} to={HX + 0.12} />
      <Wall axis="x" at={-HX - 0.06} from={-HZ} to={HZ} />
      <Wall axis="x" at={HX + 0.06} from={-HZ} to={HZ} />
      <Shopfront />
      <Street night={night} />
      {PIECES.map((p, i) => (
        <Furniture key={i} {...p} />
      ))}
      {CRATE_TABLES.map((t, i) => (
        <CrateTableMesh key={i} {...t} />
      ))}
      <Posters />
      <AbsurdProps />
    </>
  );
}

[...new Set(PIECES.map((p) => p.name))].forEach((n) => useGLTF.preload(furniture(n)));
