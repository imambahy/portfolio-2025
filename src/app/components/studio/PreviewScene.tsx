"use client";
import { Suspense, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Room from "./Room";
import StillShadows from "./StillShadows";
import { maxDpr } from "./dpr";
import { useNight } from "./useNight";

// The home page's look into the studio: no walking, the camera glides along a fixed path as you
// scroll (`progress` 0..1): from the door, toward the record ledges, close along the top row, then
// down to the turntable. `highlight` lifts the record the camera is passing.

const PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(2.4, 1.65, 0.9),
  new THREE.Vector3(0.9, 1.6, -0.8),
  new THREE.Vector3(-0.1, 1.72, -2.75),
  new THREE.Vector3(0.45, 1.3, -2.75),
]);
const LOOK = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.3, 1.3, -4.1),
  new THREE.Vector3(0, 1.55, -4.25),
  new THREE.Vector3(-0.2, 1.72, -4.25),
  new THREE.Vector3(-0.45, 0.8, -3.9),
]);

function Rig({ progress }: { progress: React.RefObject<number> }) {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const smooth = useMemo(() => ({ p: 0 }), []);
  useFrame((_, dt) => {
    smooth.p += ((progress.current ?? 0) - smooth.p) * Math.min(1, dt * 5);
    const t = THREE.MathUtils.clamp(smooth.p, 0, 1);
    PATH.getPointAt(t, camera.position);
    LOOK.getPointAt(t, look);
    // narrow screens see less across: step back along the view
    if (size.width / size.height < 1) camera.position.lerp(look, -0.25);
    camera.lookAt(look);
  });
  return null;
}

export default function PreviewScene({ progress, highlight, active }: { progress: React.RefObject<number>; highlight: React.RefObject<number>; active: boolean }) {
  const night = useNight();
  return (
    <Canvas
      className="studio-preview__canvas"
      shadows
      // "demand" off screen still draws the room once it's in, so the shaders are ready before it
      // scrolls into view
      frameloop={active ? "always" : "demand"}
      dpr={[1, maxDpr()]}
      camera={{ fov: 48, near: 0.05, far: 40, position: [2.4, 1.65, 0.9] }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <Room highlight={highlight} night={night} />
        <StillShadows />
      </Suspense>
      <Rig progress={progress} />
    </Canvas>
  );
}
