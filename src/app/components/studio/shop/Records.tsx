"use client";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STATIONS } from "../stations";
import { coverTexture } from "./covers";
import { CRATE_SLOTS, HX, HZ, SHELF_SLOTS, SHELF_TOPS, SLEEVE, type Slot } from "./floorPlan";

// The records: the career's twelve, face out where you can take them (projects in the crates,
// studies on the archive shelves), the shop's anonymous stock around them (one instanced mesh of
// sleeves and spines), and the record in your hand once you've taken one.

export type Target = { kind: "record"; i: number } | { kind: "cashier" } | { kind: "turntable" };
export const targetKey = (t: Target | null) => (t ? (t.kind === "record" ? `r${t.i}` : t.kind) : "");

/** Where each station's record lives: projects fill the crate slots in order, studies the shelves. */
export const SLOTS: Slot[] = (() => {
  let p = 0;
  let s = 0;
  return STATIONS.map((st) => (st.kind === "work" ? CRATE_SLOTS[p++] : SHELF_SLOTS[s++]));
})();

const EDGE = new THREE.MeshStandardMaterial({ color: "#e9e2d3", roughness: 0.9 });
const BACK = new THREE.MeshStandardMaterial({ color: "#d9d0bd", roughness: 0.9 });
const VINYL = new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.35 });
const sleeveGeo = new THREE.BoxGeometry(SLEEVE, SLEEVE, 0.008);
const discGeo = new THREE.CylinderGeometry(SLEEVE * 0.46, SLEEVE * 0.46, 0.003, 48);

function sleeveMaterials(i: number) {
  const front = new THREE.MeshStandardMaterial({ map: coverTexture(i), roughness: 0.75 });
  // box faces: +x, −x, +y, −y, +z (the cover), −z
  return [EDGE, EDGE, EDGE, EDGE, front, BACK];
}

/** One of the twelve, in its slot: it rises a little while you look at it. */
function Record({ i, slot, hidden, hovered }: { i: number; slot: Slot; hidden: boolean; hovered: boolean }) {
  const mats = useMemo(() => sleeveMaterials(i), [i]);
  const lift = useRef<THREE.Group>(null);
  const target = useMemo<Target>(() => ({ kind: "record", i }), [i]);
  useFrame((_, dt) => {
    const g = lift.current;
    if (g) g.position.y += ((hovered ? 0.06 : 0) - g.position.y) * Math.min(1, dt * 12);
  });
  return (
    <group position={[slot.x, slot.y, slot.z]} rotation={[0, slot.yaw, 0]} visible={!hidden} userData={{ target }}>
      <group ref={lift}>
        <group rotation={[-slot.lean, 0, 0]}>
          {/* the record peeking out of the top of its sleeve */}
          <mesh geometry={discGeo} material={VINYL} position={[0, SLEEVE / 2 + 0.05, -0.007]} rotation={[Math.PI / 2, 0, 0]} />
          <mesh geometry={sleeveGeo} material={mats} position={[0, SLEEVE / 2, 0]} castShadow receiveShadow />
        </group>
      </group>
    </group>
  );
}

// ── The stock ────────────────────────────────────────────────────────────────────────────────
const STOCK = ["#1e1299", "#2d2b80", "#fbfbf8", "#e9e2d3", "#c9553f", "#e0b04a", "#3f7d6e", "#222222", "#7a5ea8", "#d98a6a", "#9db7d6"];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Item = { m: THREE.Matrix4; c: THREE.Color };

/** Spines in a row along a shelf: `along` is the axis the row runs on, from a to b. */
function spines(out: Item[], rand: () => number, along: "x" | "z", fixed: number, y: number, a: number, b: number) {
  let v = a;
  const q = new THREE.Quaternion();
  while (v < b) {
    const t = 0.008 + rand() * 0.008;
    if (v + t > b) break;
    const h = SLEEVE * (0.94 + rand() * 0.06);
    const pos = along === "x" ? new THREE.Vector3(v + t / 2, y + h / 2, fixed) : new THREE.Vector3(fixed, y + h / 2, v + t / 2);
    const scale = along === "x" ? new THREE.Vector3(t, h, SLEEVE) : new THREE.Vector3(SLEEVE, h, t);
    out.push({ m: new THREE.Matrix4().compose(pos, q, scale), c: new THREE.Color(STOCK[Math.floor(rand() * STOCK.length)]) });
    v += t + (rand() < 0.06 ? 0.02 : 0.0015);
  }
}

function useStock() {
  return useMemo(() => {
    const rand = rng(7);
    const out: Item[] = [];
    // behind the counter: four bookcases on the north wall, three shelves each
    for (const x of [1.4, 2.2, 3.0, 3.8]) for (const y of SHELF_TOPS) spines(out, rand, "x", -HZ + 0.27, y, x - 0.36, x + 0.36);
    // the archive on the west wall, leaving room round the studies standing face out
    for (const z of [-2.6, -1.8, -1.0])
      for (const y of SHELF_TOPS) {
        const faceOut = SHELF_SLOTS.some((s) => Math.abs(s.z - z) < 0.01 && Math.abs(s.y - y) < 0.01);
        if (faceOut) {
          spines(out, rand, "z", -HX + 0.27, y, z - 0.36, z - 0.19);
          spines(out, rand, "z", -HX + 0.27, y, z + 0.19, z + 0.36);
        } else spines(out, rand, "z", -HX + 0.27, y, z - 0.36, z + 0.36);
      }
    // new arrivals on the east wall's low shelves, and the low shelf by the counter
    for (const z of [1.8, 2.6]) spines(out, rand, "z", HX - 0.27, SHELF_TOPS[0], z - 0.36, z + 0.36);
    spines(out, rand, "z", 0.73, SHELF_TOPS[0], -2.76, -2.04);
    // the crates: a stack of sleeves behind each record standing face out
    const q = new THREE.Quaternion();
    for (const s of CRATE_SLOTS)
      for (let r = 1; r <= 8; r++) {
        q.setFromEuler(new THREE.Euler(-s.lean + (rand() - 0.5) * 0.06, 0, 0));
        const lean = new THREE.Vector3(0, SLEEVE / 2, 0).applyQuaternion(q);
        const pos = new THREE.Vector3(s.x, s.y - 0.01 + lean.y, s.z - r * 0.032 + lean.z);
        out.push({ m: new THREE.Matrix4().compose(pos, q.clone(), new THREE.Vector3(SLEEVE * 0.99, SLEEVE, 0.006)), c: new THREE.Color(STOCK[Math.floor(rand() * STOCK.length)]) });
      }
    return out;
  }, []);
}

function Stock() {
  const items = useStock();
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    items.forEach((it, k) => {
      m.setMatrixAt(k, it.m);
      m.setColorAt(k, it.c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

// ── In your hand ─────────────────────────────────────────────────────────────────────────────

/** The record you're carrying, held low on the right of your view (drawn over the room, so it
 * never sinks into a wall). It slides up into view when you take it. */
export function HeldRecord({ i }: { i: number }) {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const holder = useMemo(() => new THREE.Group(), []);
  const mats = useMemo(
    () =>
      sleeveMaterials(i).map((m) => {
        const c = m.clone();
        c.depthTest = false;
        return c;
      }),
    [i]
  );
  const vinyl = useMemo(() => {
    const v = VINYL.clone();
    v.depthTest = false;
    return v;
  }, []);
  useEffect(() => {
    if (!camera.parent) scene.add(camera); // children of the camera only render if it's in the scene
    camera.add(holder);
    holder.position.set(0.3, -0.7, -0.6);
    holder.scale.setScalar(0.8);
    return () => void camera.remove(holder);
  }, [camera, scene, holder]);
  useFrame(({ size }, dt) => {
    holder.position.y += (-0.32 - holder.position.y) * Math.min(1, dt * 8);
    holder.position.x = size.width < size.height ? 0.15 : 0.3; // tall screens show less to the side
  });
  return createPortal(
    <group rotation={[-0.12, -0.42, 0.06]}>
      <mesh geometry={discGeo} material={vinyl} position={[0, SLEEVE - 0.16 + 0.07 - SLEEVE * 0.46, -0.007]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9} raycast={() => null} />
      <mesh geometry={sleeveGeo} material={mats} position={[0, SLEEVE / 2 - 0.16, 0]} renderOrder={10} raycast={() => null} />
    </group>,
    holder
  );
}

/** `away`: records that aren't in their slots (in your hand, on the turntable). */
export default function Records({ away, hovered }: { away: (number | null)[]; hovered: Target | null }) {
  return (
    <>
      {STATIONS.map((s, i) => (
        <Record key={s.id} i={i} slot={SLOTS[i]} hidden={away.includes(i)} hovered={hovered?.kind === "record" && hovered.i === i} />
      ))}
      <Stock />
    </>
  );
}
