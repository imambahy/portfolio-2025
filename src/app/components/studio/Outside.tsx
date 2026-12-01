"use client";
import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { unlock, waterfallBuffer } from "./sound";

// The view from the studio's window: a real place, Poly Haven's "crystal_falls" panorama (CC0), a
// waterfall down a rock face into a shallow pool in the woods. It's drawn on the inside of a big
// sphere around the room, turned so the falls show through the window; the room's walls hide the
// rest. The photo is still, so a small shader makes its water move: inside the falls' patch of the
// panorama, the picture is pulled along a noise field that runs downwards, and bright streaks
// slide down the white water, like a cinemagraph. At night it dims to moonlight.
// The roar is a positional sound at the window: quiet across the room, loud close up, louder
// with the window open, and softer while a record plays.

const PANORAMA = "/assets/studio/crystal_falls_4k.jpg";
/** How far the panorama is turned about y so its waterfall lines up with the window. */
const FALLS_TURN = 0.65;

const vert = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const frag = `
uniform sampler2D map; uniform float time; uniform float night;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
// a soft box in panorama coordinates
float region(vec2 uv, vec4 box, float soft) {
  return smoothstep(box.x, box.x + soft, uv.x) * smoothstep(box.z, box.z - soft, uv.x) * smoothstep(box.y, box.y + soft, uv.y) * smoothstep(box.w, box.w - soft, uv.y);
}
void main() {
  vec2 uv = vUv;
  // the falls (u 0.065..0.135, from the panorama's top 0.15..0.56) and the pool at their foot
  float fall = region(uv, vec4(0.09, 0.44, 0.14, 0.86), 0.01);
  float pool = region(uv, vec4(0.02, 0.36, 0.30, 0.47), 0.03);
  // noise sampled further up as time goes on, so its pattern runs down the falls
  float n1 = noise(vec2(uv.x * 900.0, uv.y * 140.0 + time * 9.0));
  float n2 = noise(vec2(uv.x * 400.0, uv.y * 60.0 + time * 5.0));
  // only the white water moves, not the rock around it
  float water = smoothstep(0.45, 0.75, dot(texture2D(map, uv).rgb, vec3(0.299, 0.587, 0.114)));
  vec2 pull = vec2((n2 - 0.5) * 0.0012, (n1 - 0.5) * 0.003) * fall * water;
  // the pool shimmers sideways
  pull += vec2(noise(vec2(uv.x * 90.0 + time * 0.5, uv.y * 160.0)) - 0.5, 0.0) * 0.00035 * pool;
  vec3 col = texture2D(map, uv + pull).rgb;
  // bright streaks slide down the white water only
  float white = smoothstep(0.5, 0.85, dot(col, vec3(0.299, 0.587, 0.114)));
  col += white * fall * smoothstep(0.62, 1.0, n1) * 0.35;
  // night: dark, a little blue
  col = mix(col, col * vec3(0.12, 0.14, 0.22), night);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/** The roar at the window, positioned in the room so it grows as you come close. */
function Roar({ at, open, music }: { at: [number, number, number]; open: boolean; music: boolean }) {
  const { camera } = useThree();
  const { sound, listener } = useMemo(() => {
    const listener = new THREE.AudioListener();
    const sound = new THREE.PositionalAudio(listener);
    sound.setBuffer(waterfallBuffer());
    sound.setLoop(true);
    sound.setDistanceModel("exponential");
    sound.setRefDistance(1.2);
    sound.setRolloffFactor(1.8);
    sound.setVolume(0);
    return { sound, listener };
  }, []);
  useEffect(() => {
    camera.add(listener);
    // browsers start audio only after a gesture
    const start = () => {
      unlock();
      if (!sound.isPlaying) sound.play();
    };
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
      if (sound.isPlaying) sound.stop();
      camera.remove(listener);
    };
  }, [camera, listener, sound]);
  useFrame((_, dt) => {
    const target = (open ? 1.1 : 0.45) * (music ? 0.5 : 1);
    sound.setVolume(sound.getVolume() + (target - sound.getVolume()) * Math.min(1, dt * 2));
  });
  return <primitive object={sound} position={at} />;
}

export default function Outside({ wallX, z, y, night, open, music }: { wallX: number; z: number; y: number; night: boolean; open: boolean; music: boolean }) {
  const map = useTexture(PANORAMA);
  const uniforms = useMemo(() => ({ map: { value: map }, time: { value: 0 }, night: { value: 0 } }), [map]);
  const material = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, side: THREE.BackSide, depthWrite: false });
  }, [map, uniforms]);
  useFrame(({ clock }) => {
    uniforms.time.value = clock.elapsedTime;
    uniforms.night.value += ((night ? 1 : 0) - uniforms.night.value) * 0.05;
  });
  return (
    <group>
      {/* centred at eye height, so the photo's horizon sits level with the room; mirrored in x,
          because a sphere seen from inside shows its texture back to front; turned so the falls
          face the window */}
      <mesh position={[0, 1.6, 0]} scale={[-1, 1, 1]} rotation={[0, FALLS_TURN, 0]} material={material} renderOrder={-1}>
        <sphereGeometry args={[60, 64, 32]} />
      </mesh>
      <Roar at={[wallX + 0.3, y, z]} open={open} music={music} />
    </group>
  );
}

useTexture.preload(PANORAMA);
