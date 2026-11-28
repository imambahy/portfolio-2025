"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { coverTexture } from "./covers";
import { COUNTER, TURNTABLE } from "./floorPlan";
import type { Target } from "./Records";

// The turntable on the counter. Put a record on it and the platter spins up to 33⅓, the tonearm
// swings over onto the record, and the cover shows on its label. Under reduced motion it plays
// without spinning.

const WOOD_DARK = "#5e3b25";
const RPM = (33.333 / 60) * Math.PI * 2; // radians a second
const ARM_PLAY = -0.72; // the tonearm's swing, from rest to the lead-in groove

export default function Turntable({ playing }: { playing: number | null }) {
  const platter = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const target = useMemo<Target>(() => ({ kind: "turntable" }), []);
  const reduce = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const label = useMemo(() => (playing === null ? null : new THREE.MeshStandardMaterial({ map: coverTexture(playing), roughness: 0.8 })), [playing]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const on = playing !== null;
    speed.current += ((on && !reduce ? RPM : 0) - speed.current) * Math.min(1, dt * 2.5);
    if (platter.current) platter.current.rotation.y -= speed.current * dt;
    if (arm.current) arm.current.rotation.y += ((on ? ARM_PLAY : 0) - arm.current.rotation.y) * Math.min(1, dt * 3);
  });

  return (
    <group position={[TURNTABLE.x, COUNTER.top, TURNTABLE.z]} userData={{ target }}>
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.08, 0.36]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.6} />
      </mesh>
      <group ref={platter} position={[-0.04, 0, 0]}>
        <mesh position={[0, 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.02, 40]} />
          <meshStandardMaterial color="#2b2b2b" metalness={0.3} roughness={0.5} />
        </mesh>
        {/* the record: black vinyl with its cover on the label */}
        <mesh position={[0, 0.102, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.004, 48]} />
          <meshStandardMaterial color="#111111" roughness={0.35} />
        </mesh>
        {label && (
          <mesh position={[0, 0.1045, 0]} rotation={[-Math.PI / 2, 0, 0]} material={label}>
            <circleGeometry args={[0.05, 32]} />
          </mesh>
        )}
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.02, 8]} />
          <meshStandardMaterial color="#c9c9c9" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
      {/* tonearm: it turns on its pivot */}
      <group ref={arm} position={[0.17, 0, -0.12]}>
        <mesh position={[0, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 0.04, 16]} />
          <meshStandardMaterial color="#c9c9c9" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.01, 0.13, 0.12]} rotation={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[0.01, 0.01, 0.24]} />
          <meshStandardMaterial color="#d6d6d6" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.02, 0.122, 0.24]} castShadow>
          <boxGeometry args={[0.025, 0.015, 0.04]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
      {/* an easy thing to aim at (drawn nowhere) */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.6, 0.3, 0.5]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
