"use client";
import { createContext, useContext, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

// What makes the studio's things playable. /studio records when each one was last used ("poked")
// in a shared map, keyed by the thing's `act` (set as userData, which is also what the aim looks
// for); each thing reads how long ago that was and animates itself. Also here: the stand-in body
// sitting at the laptop and the figure behind it, both seen only through the CCTV camera: a real
// rigged person (Mixamo, see public/assets/studio/person), with simple capsule stand-ins while it
// loads.

export const PokeContext = createContext<React.RefObject<Record<string, number>> | null>(null);

/** Seconds since `act` was last used (Infinity if never), on the performance.now() clock. */
export function usePoke(act: string) {
  const pokes = useContext(PokeContext);
  return () => {
    const t = pokes?.current?.[act];
    return t === undefined ? Infinity : performance.now() / 1000 - t;
  };
}

type Motion = "sway" | "swing" | "wobble" | "spin" | "bounce";

/** A usable thing that moves when used: plants sway, paintings swing, a vase wobbles, a chair spins,
 * an ottoman bounces. The motion dies away on its own. */
export function Wobble({ act, motion, children, ...props }: { act: string; motion: Motion } & ThreeElements["group"]) {
  const inner = useRef<THREE.Group>(null);
  const since = usePoke(act);
  useFrame(() => {
    const o = inner.current;
    if (!o) return;
    const e = since();
    if (e > 4) {
      o.rotation.set(0, 0, 0);
      o.position.y = 0;
      return;
    }
    const damp = Math.exp(-e * 2.2);
    if (motion === "sway") o.rotation.set(0.05 * damp * Math.sin(e * 7), 0, 0.12 * damp * Math.sin(e * 9));
    else if (motion === "swing") o.rotation.set(0, 0, 0.1 * damp * Math.sin(e * 7));
    else if (motion === "wobble") o.rotation.set(0.1 * damp * Math.cos(e * 12), 0, 0.18 * damp * Math.sin(e * 14));
    else if (motion === "spin") o.rotation.set(0, e < 1.6 ? (1 - Math.pow(1 - e / 1.6, 3)) * Math.PI * 2 : 0, 0);
    else o.position.y = Math.abs(Math.sin(e * 10)) * 0.05 * damp;
  });
  return (
    <group {...props} userData={{ act }}>
      <group ref={inner}>{children}</group>
    </group>
  );
}

const hoodie = new THREE.MeshStandardMaterial({ color: "#2b2a33", roughness: 0.9 });
const jeans = new THREE.MeshStandardMaterial({ color: "#1d2233", roughness: 0.9 });
const skin = new THREE.MeshStandardMaterial({ color: "#b98a6a", roughness: 0.8 });
const shadow = new THREE.MeshStandardMaterial({ color: "#040404", roughness: 1 });

function Limb({ from, to, r, material }: { from: [number, number, number]; to: [number, number, number]; r: number; material: THREE.Material }) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <mesh position={mid} quaternion={q} material={material} castShadow>
      <capsuleGeometry args={[r, a.distanceTo(b), 4, 10]} />
    </mesh>
  );
}

/** "You", seated at the work table facing +z, hands on the laptop. `look` turns the head to the
 * camera in the corner (the scare's last beat). */
export function Avatar({ look, ...props }: { look: boolean } & ThreeElements["group"]) {
  const head = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    // the camera is up in the corner ahead and to the left: about 60° round
    if (head.current) head.current.rotation.y += ((look ? -1.0 : 0) - head.current.rotation.y) * Math.min(1, dt * 0.9);
  });
  return (
    <group {...props}>
      <Limb from={[-0.1, 0.5, -0.05]} to={[-0.1, 0.52, 0.32]} r={0.075} material={jeans} />
      <Limb from={[0.1, 0.5, -0.05]} to={[0.1, 0.52, 0.32]} r={0.075} material={jeans} />
      <Limb from={[-0.1, 0.5, 0.36]} to={[-0.1, 0.08, 0.4]} r={0.06} material={jeans} />
      <Limb from={[0.1, 0.5, 0.36]} to={[0.1, 0.08, 0.4]} r={0.06} material={jeans} />
      <Limb from={[0, 0.6, -0.06]} to={[0, 1.02, 0.02]} r={0.17} material={hoodie} />
      <Limb from={[-0.21, 0.98, 0]} to={[-0.2, 0.74, 0.16]} r={0.055} material={hoodie} />
      <Limb from={[0.21, 0.98, 0]} to={[0.2, 0.74, 0.16]} r={0.055} material={hoodie} />
      <Limb from={[-0.2, 0.74, 0.16]} to={[-0.1, 0.72, 0.46]} r={0.05} material={hoodie} />
      <Limb from={[0.2, 0.74, 0.16]} to={[0.1, 0.72, 0.46]} r={0.05} material={hoodie} />
      <group ref={head} position={[0, 1.27, 0.04]}>
        <mesh material={skin} castShadow>
          <sphereGeometry args={[0.11, 20, 16]} />
        </mesh>
        <mesh position={[0, 0.04, -0.02]} material={hoodie}>
          <sphereGeometry args={[0.118, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>
    </group>
  );
}

/** The figure that stands behind you on the CCTV for a moment: tall, thin, head tilted, flickering. */
export function Figure({ on, ...props }: { on: boolean } & ThreeElements["group"]) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    // flickers like a bad signal while it's there
    if (g.current) g.current.visible = on && Math.sin(clock.elapsedTime * 40) + Math.sin(clock.elapsedTime * 13) > -1.2;
  });
  return (
    <group ref={g} visible={false} {...props}>
      <Limb from={[-0.09, 0, 0]} to={[-0.08, 0.95, 0]} r={0.05} material={shadow} />
      <Limb from={[0.09, 0, 0]} to={[0.08, 0.95, 0]} r={0.05} material={shadow} />
      <Limb from={[0, 0.98, 0]} to={[0, 1.58, 0]} r={0.14} material={shadow} />
      <Limb from={[-0.17, 1.55, 0]} to={[-0.22, 0.75, 0.05]} r={0.04} material={shadow} />
      <Limb from={[0.17, 1.55, 0]} to={[0.22, 0.75, 0.05]} r={0.04} material={shadow} />
      <mesh position={[0.04, 1.88, 0.02]} rotation={[0, 0, 0.4]} material={shadow}>
        <sphereGeometry args={[0.12, 16, 12]} />
      </mesh>
    </group>
  );
}

/** A small security camera on the wall, its red light blinking. */
export function CctvCam(props: ThreeElements["group"]) {
  const led = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (led.current) led.current.emissiveIntensity = clock.elapsedTime % 1.2 < 0.6 ? 3 : 0.2;
  });
  return (
    <group {...props}>
      <mesh>
        <boxGeometry args={[0.1, 0.08, 0.2]} />
        <meshStandardMaterial color="#e8e6e0" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
        <meshStandardMaterial color="#111" roughness={0.2} />
      </mesh>
      <mesh position={[0.035, 0.03, 0.1]}>
        <sphereGeometry args={[0.008, 8, 8]} />
        <meshStandardMaterial ref={led} color="#ff2a2a" emissive="#ff2a2a" />
      </mesh>
    </group>
  );
}

export const PERSON = "/assets/studio/person/person.glb";

/** The Mixamo person (in centimetres, hence the 0.01 scale) playing one of its clips: "typing"
 * (seated at a desk) or "idle" (standing, breathing). `dark` turns it into a shadow; `look` turns
 * the head by that many radians on top of the clip, eased. Its own clone and mixer, so two can
 * play at once; the mixer only runs while `active`. */
export function Person({ clip, dark = false, look = 0, active = true, ...props }: { clip: "typing" | "idle"; dark?: boolean; look?: number; active?: boolean } & ThreeElements["group"]) {
  const { scene, animations } = useGLTF(PERSON);
  const { body, mixer, head } = useMemo(() => {
    const body = cloneSkinned(scene);
    body.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.frustumCulled = false; // a skinned mesh's bounds don't follow its pose
      if (dark) m.material = shadow;
    });
    const mixer = new THREE.AnimationMixer(body);
    const take = animations.find((a) => a.name === clip);
    if (take) mixer.clipAction(take).play();
    let head: THREE.Object3D | undefined;
    body.traverse((o) => {
      if (!head && /head$/i.test(o.name) && (o as THREE.Bone).isBone) head = o;
    });
    return { body, mixer, head };
  }, [scene, animations, clip, dark]);
  const turn = useRef(0);
  useFrame((_, dt) => {
    if (!active) return;
    mixer.update(dt);
    turn.current += (look - turn.current) * Math.min(1, dt * 0.9);
    // after the clip has posed the head for this frame
    if (head) head.rotation.y += turn.current;
  });
  return (
    <group {...props}>
      <primitive object={body} scale={0.01} />
    </group>
  );
}

/** Shown only while `on`, flickering like a bad signal. */
export function Flicker({ on, children }: { on: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (g.current) g.current.visible = on && Math.sin(clock.elapsedTime * 40) + Math.sin(clock.elapsedTime * 13) > -1.2;
  });
  return (
    <group ref={g} visible={false}>
      {children}
    </group>
  );
}
