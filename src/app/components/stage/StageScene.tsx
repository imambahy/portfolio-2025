"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { maxDpr } from "../studio/dpr";

// The night stage: an open-air festival stage seen from the back of the crowd. Silver truss, a deck,
// an LED wall, moving-head beams through the haze and a crowd of silhouettes. `show.target` is 0 when
// the stage idles and 1 while a song plays (or the lights are on); everything eases toward it. Each
// time `show.burst` goes up, confetti drops from the truss. `progress` (0..1) dollies the camera in, and on to 2 flies it up to the stage.

export type Show = { target: number; burst: number };

const NIGHT = "#06051c";
const CONFETTI = ["#3d5afe", "#f4f1ea", "#e8b04a", "#e0694f"];
const DECK = { w: 16, h: 1.3, d: 7, z: -2.2 };
const TOP = 9.5; // the top of the truss
const LED = { w: 11, h: 6.2, y: 5, z: -5.5 };

/** A seeded random, so the crowd and the confetti look the same on every visit. */
function seeded(seed: number) {
  let t = seed;
  return () => (t = (t * 9301 + 49297) % 233280) / 233280;
}

/** The stage's overall energy, eased toward the show's target; read by everything else. */
function useLevel(show: React.RefObject<Show>) {
  const level = useRef(0);
  useFrame((_, dt) => {
    level.current += ((show.current?.target ?? 0) - level.current) * Math.min(1, dt * 1.6);
  });
  return level;
}

// ── the truss: square box truss, chords and zigzag braces, all one instanced mesh ──────────────

function trussSegments(a: THREE.Vector3, b: THREE.Vector3, w = 0.45) {
  const dir = b.clone().sub(a);
  const len = dir.length();
  dir.normalize();
  const up = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const u = new THREE.Vector3().crossVectors(dir, up).normalize().multiplyScalar(w / 2);
  const v = new THREE.Vector3().crossVectors(u, dir).normalize().multiplyScalar(w / 2);
  const corners = [u.clone().add(v), u.clone().sub(v), u.clone().negate().sub(v), u.clone().negate().add(v)];
  const segs: [THREE.Vector3, THREE.Vector3][] = corners.map((c) => [a.clone().add(c), b.clone().add(c)]);
  const steps = Math.round(len / 0.6);
  for (let f = 0; f < 4; f++) {
    const [c1, c2] = [corners[f], corners[(f + 1) % 4]];
    for (let i = 0; i < steps; i++) {
      const p = a.clone().addScaledVector(dir, (len * i) / steps);
      const q = a.clone().addScaledVector(dir, (len * (i + 1)) / steps);
      segs.push(i % 2 ? [p.clone().add(c1), q.clone().add(c2)] : [p.clone().add(c2), q.clone().add(c1)]);
    }
  }
  return segs;
}

function Truss() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const segs = useMemo(() => {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    return [
      ...trussSegments(V(-7.6, 0, -3), V(-7.6, TOP, -3)),
      ...trussSegments(V(7.6, 0, -3), V(7.6, TOP, -3)),
      ...trussSegments(V(-7.6, TOP, -3), V(7.6, TOP, -3)),
      ...trussSegments(V(-6.2, 8.4, 0.6), V(6.2, 8.4, 0.6), 0.3), // the front lighting bar
    ];
  }, []);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const yAxis = new THREE.Vector3(0, 1, 0);
    segs.forEach(([p, q], i) => {
      const d = q.clone().sub(p);
      o.position.copy(p).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(yAxis, d.clone().normalize());
      o.scale.set(1, d.length(), 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [segs]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, segs.length]}>
      <cylinderGeometry args={[0.03, 0.03, 1, 6]} />
      <meshStandardMaterial color="#b9bcc8" metalness={0.9} roughness={0.35} />
    </instancedMesh>
  );
}

// ── the LED wall: a canvas redrawn ~30 times a second ──────────────────────────────────────────

function LedWall({ level }: { level: React.RefObject<number> }) {
  const { canvas, ctx, tex, dots } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext("2d")!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    // the LED pixel grid, drawn once and laid over every frame
    const dots = document.createElement("canvas");
    dots.width = 1024;
    dots.height = 576;
    const d = dots.getContext("2d")!;
    d.fillStyle = "rgba(0,0,0,0.45)";
    for (let x = 0; x < 1024; x += 6) d.fillRect(x, 0, 2, 576);
    for (let y = 0; y < 576; y += 6) d.fillRect(0, y, 1024, 2);
    return { canvas, ctx, tex, dots };
  }, []);
  const fonts = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    return { display: css.getPropertyValue("--font-bagel").trim() || "sans-serif", label: css.getPropertyValue("--font-mono").trim() || "monospace" };
  }, []);
  const glowTex = useGlowTexture();
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const clock = useRef(0);

  useFrame(({ clock: c }, dt) => {
    clock.current += dt;
    const L = level.current ?? 0;
    if (glow.current) glow.current.opacity = 0.18 + L * 0.35;
    if (clock.current < 1 / 30) return;
    clock.current = 0;
    const t = c.elapsedTime;
    const { width: W, height: H } = canvas;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0b0838");
    g.addColorStop(1, L > 0.5 ? "#2a1fd0" : "#1e1299");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // idle: the name and a nudge, with a slow scan line
    if (L < 0.98) {
      ctx.globalAlpha = 1 - L;
      ctx.fillStyle = "#f4f1ea";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `400 230px ${fonts.display}`;
      ctx.fillText("Hipo", W / 2, H / 2 - 30);
      ctx.font = `700 30px ${fonts.label}`;
      ctx.fillText("REQUEST A SONG", W / 2, H / 2 + 120);
      ctx.fillStyle = "rgba(244,241,234,0.12)";
      ctx.fillRect(0, ((t * 90) % (H + 80)) - 80, W, 60);
    }
    // live: an equaliser across the wall and ON AIR
    if (L > 0.02) {
      ctx.globalAlpha = L;
      const n = 32;
      const bw = W / n;
      for (let i = 0; i < n; i++) {
        const v = 0.25 + 0.75 * Math.abs(Math.sin(t * (2.2 + (i % 5) * 0.7) + i * 1.7) * Math.cos(t * 1.3 + i * 0.4));
        const h = v * H * 0.62;
        ctx.fillStyle = CONFETTI[i % 4];
        ctx.fillRect(i * bw + 6, H - h - 40, bw - 12, h);
      }
      ctx.fillStyle = "#f4f1ea";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `400 120px ${fonts.display}`;
      ctx.fillText("On air", W / 2, 34);
      ctx.font = `700 26px ${fonts.label}`;
      ctx.fillText("HIPO · LIVE TONIGHT", W / 2, 166);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(dots, 0, 0);
    tex.needsUpdate = true;
  });

  return (
    <group position={[0, LED.y, LED.z]}>
      <mesh>
        <planeGeometry args={[LED.w, LED.h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* the frame around the panels */}
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[LED.w + 0.3, LED.h + 0.3, 0.12]} />
        <meshStandardMaterial color="#111018" roughness={0.6} />
      </mesh>
      {/* its spill on the haze */}
      <mesh position={[0, 0, 0.4]}>
        <planeGeometry args={[LED.w * 1.9, LED.h * 1.9]} />
        <meshBasicMaterial ref={glow} map={glowTex} color="#3d5afe" transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A soft round glow, for the LED spill and the haze. */
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.4, "rgba(255,255,255,0.35)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

// ── moving heads: cones of light through the haze, sweeping faster while the song plays ─────────

const beamVertex = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const beamFragment = `
uniform vec3 color;
uniform float opacity;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float along = pow(vUv.y, 1.6);                        // bright at the lamp, gone at the far end
  float edge = pow(abs(dot(vNormal, vView)), 1.4);      // soft sides, like light in haze
  gl_FragColor = vec4(color, opacity * along * edge);
}`;

function Beams({ level }: { level: React.RefObject<number> }) {
  const heads = useRef<(THREE.Group | null)[]>([]);
  const mats = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) =>
        new THREE.ShaderMaterial({
          uniforms: { color: { value: new THREE.Color(i % 3 === 1 ? "#f4f1ea" : i % 3 === 2 ? "#e8b04a" : "#3d5afe") }, opacity: { value: 0.1 } },
          vertexShader: beamVertex,
          fragmentShader: beamFragment,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
      ),
    []
  );
  // apex at the lens (the origin), opening downward; the cone's uv.y runs 1 at the apex to 0 at the base
  const cone = useMemo(() => new THREE.ConeGeometry(1.15, 15, 32, 1, true).translate(0, -7.5, 0), []);
  const phase = useRef(0);
  useFrame((_, dt) => {
    const L = level.current ?? 0;
    phase.current += dt * (0.35 + L * 1.1);
    const t = phase.current;
    heads.current.forEach((h, i) => {
      if (!h) return;
      const side = i < 3 ? -1 : 1;
      // tilt toward the crowd and pan side to side; wider sweeps while live
      h.rotation.x = -0.35 - 0.25 * Math.sin(t * 0.9 + i) * (0.4 + L);
      h.rotation.z = side * 0.25 + Math.sin(t + i * 0.8) * (0.25 + L * 0.35);
      mats[i].uniforms.opacity.value = 0.07 + L * 0.2;
    });
  });
  return (
    <>
      {mats.map((m, i) => (
        <group key={i} position={[-5.5 + i * 2.2, TOP - 0.35, -3]} ref={(g) => void (heads.current[i] = g)}>
          {/* the fixture */}
          <mesh>
            <cylinderGeometry args={[0.18, 0.22, 0.4, 12]} />
            <meshStandardMaterial color="#17161f" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* the beam: a cone pointing down out of the lens */}
          <mesh geometry={cone} material={m} />
        </group>
      ))}
    </>
  );
}

// ── haze: big soft sheets drifting in front of the stage ───────────────────────────────────────

function Haze({ level }: { level: React.RefObject<number> }) {
  const tex = useGlowTexture();
  const sheets = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    sheets.current.forEach((s, i) => {
      if (!s) return;
      s.position.x = Math.sin(t * 0.05 + i * 2) * 3;
      (s.material as THREE.MeshBasicMaterial).opacity = 0.05 + (level.current ?? 0) * 0.05;
    });
  });
  return (
    <>
      {[
        [0, 3, -1, 34, 10],
        [-4, 2, 2.5, 26, 8],
        [5, 4, 4, 28, 9],
      ].map(([x, y, z, w, h], i) => (
        <mesh key={i} position={[x, y, z]} ref={(m) => void (sheets.current[i] = m)}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} color="#6f7cff" transparent opacity={0.06} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

// ── the crowd: silhouettes that sway, and jump with their hands (and phones) up while it plays ──

const PEOPLE = 230;

function Crowd({ level }: { level: React.RefObject<number> }) {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const arms = useRef<THREE.InstancedMesh>(null);
  const phones = useRef<THREE.InstancedMesh>(null);
  const people = useMemo(() => {
    const r = seeded(17);
    return Array.from({ length: PEOPLE }, () => ({
      x: -12 + r() * 24,
      z: 1.8 + r() * 6.8, // the nearest stand a few metres in front of the camera
      s: 0.88 + r() * 0.24,
      ph: r() * Math.PI * 2,
      w: 4.5 + r() * 2,
      hands: r() < 0.4,
      phone: r() < 0.18,
    }));
  }, []);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const L = level.current ?? 0;
    people.forEach((p, i) => {
      const hop = Math.abs(Math.sin(t * p.w * 0.5 + p.ph)) * 0.22 * L;
      const sway = Math.sin(t * 0.8 + p.ph) * 0.05;
      // shoulders wider than deep, so from behind they read as people, not pegs
      o.rotation.set(0, 0, sway);
      o.scale.set(p.s * 1.3, p.s, p.s * 0.75);
      o.position.set(p.x, 0.75 * p.s + hop, p.z);
      o.updateMatrix();
      bodies.current?.setMatrixAt(i, o.matrix);
      o.scale.setScalar(p.s);
      o.position.set(p.x + sway * 1.6, 1.58 * p.s + hop, p.z);
      o.updateMatrix();
      heads.current?.setMatrixAt(i, o.matrix);
      // one arm up for the ones who raise them, scaled by the energy
      const up = p.hands ? Math.max(0.001, L) : 0.001;
      o.rotation.set(0, 0, sway + 0.25 * Math.sin(t * 3 + p.ph));
      o.scale.set(p.s, p.s * up, p.s);
      o.position.set(p.x + 0.18 * p.s, 1.45 * p.s + hop + 0.32 * p.s * up, p.z);
      o.updateMatrix();
      arms.current?.setMatrixAt(i, o.matrix);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(p.phone ? Math.max(0.001, L) : 0.001);
      o.position.set(p.x + 0.18 * p.s + Math.sin(sway) * 0.6, 1.45 * p.s + hop + 0.68 * p.s, p.z + 0.02);
      o.updateMatrix();
      phones.current?.setMatrixAt(i, o.matrix);
    });
    [bodies, heads, arms, phones].forEach((m) => m.current && (m.current.instanceMatrix.needsUpdate = true));
  });
  return (
    <>
      <instancedMesh ref={bodies} args={[undefined, undefined, PEOPLE]} frustumCulled={false}>
        <capsuleGeometry args={[0.24, 0.8, 4, 10]} />
        <meshStandardMaterial color="#0d0b22" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, PEOPLE]} frustumCulled={false}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshStandardMaterial color="#0d0b22" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={arms} args={[undefined, undefined, PEOPLE]} frustumCulled={false}>
        <capsuleGeometry args={[0.035, 0.55, 3, 6]} />
        <meshStandardMaterial color="#0d0b22" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={phones} args={[undefined, undefined, PEOPLE]} frustumCulled={false}>
        <planeGeometry args={[0.07, 0.12]} />
        <meshBasicMaterial color="#e6ecff" toneMapped={false} side={THREE.DoubleSide} />
      </instancedMesh>
    </>
  );
}

// ── confetti: a drop from the truss every time a song starts ───────────────────────────────────

const PIECES = 380;

function Confetti({ show }: { show: React.RefObject<Show> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const seen = useRef(show.current?.burst ?? 0);
  const bits = useMemo(() => Array.from({ length: PIECES }, () => ({ p: new THREE.Vector3(0, -10, 0), v: new THREE.Vector3(), r: new THREE.Euler(), spin: 0, ph: 0, on: false })), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new THREE.Color();
    for (let i = 0; i < PIECES; i++) m.setColorAt(i, c.set(CONFETTI[i % 4]));
    m.instanceColor!.needsUpdate = true;
  }, []);
  useFrame(({ clock }, dt) => {
    const m = mesh.current;
    if (!m) return;
    const burst = show.current?.burst ?? 0;
    if (burst !== seen.current) {
      seen.current = burst;
      const r = seeded(burst * 31 + 7);
      bits.forEach((b) => {
        b.p.set(-8 + r() * 16, TOP + r() * 1.5, -3 + r() * 9);
        b.v.set((r() - 0.5) * 0.6, -(0.9 + r() * 1.3), 0);
        b.r.set(r() * 6, r() * 6, r() * 6);
        b.spin = 2 + r() * 5;
        b.ph = r() * 6;
        b.on = true;
      });
    }
    const t = clock.elapsedTime;
    const step = Math.min(dt, 0.05);
    bits.forEach((b, i) => {
      if (b.on) {
        b.p.x += (b.v.x + Math.sin(t * 2.5 + b.ph) * 0.5) * step;
        b.p.y += b.v.y * step;
        b.r.x += b.spin * step;
        b.r.y += b.spin * 0.7 * step;
        if (b.p.y < 0.02) b.on = false;
      }
      o.position.copy(b.p);
      o.rotation.copy(b.r);
      o.scale.setScalar(b.on ? 1 : 0.001);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PIECES]} frustumCulled={false}>
      <planeGeometry args={[0.09, 0.15]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

// ── the deck, speakers, ground and the light that falls on them ───────────────────────────────

function Deck({ level }: { level: React.RefObject<number> }) {
  const wash = useRef<THREE.PointLight>(null);
  // where the two follow spots aim: the middle of the deck (a light's target has to be in the scene)
  const aim = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, DECK.h, DECK.z);
    return o;
  }, []);
  const edge = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    const L = level.current ?? 0;
    if (wash.current) wash.current.intensity = 40 + L * 90 + Math.sin(clock.elapsedTime * 8) * 12 * L;
    if (edge.current) edge.current.color.setHSL(0.66, 0.9, 0.45 + L * 0.2);
  });
  return (
    <>
      <mesh position={[0, DECK.h / 2, DECK.z]}>
        <boxGeometry args={[DECK.w, DECK.h, DECK.d]} />
        <meshStandardMaterial color="#141226" roughness={0.7} />
      </mesh>
      {/* the deck's lit front edge */}
      <mesh position={[0, DECK.h + 0.02, DECK.z + DECK.d / 2]}>
        <boxGeometry args={[DECK.w, 0.05, 0.06]} />
        <meshBasicMaterial ref={edge} color="#3d5afe" toneMapped={false} />
      </mesh>
      {[-6.4, 6.4].map((x) => (
        <group key={x} position={[x, DECK.h, DECK.z + 1.6]}>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[0, 0.55 + k * 1.05, 0]}>
              <boxGeometry args={[1.3, 1, 1]} />
              <meshStandardMaterial color="#0c0b14" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#0a0920" roughness={0.95} />
      </mesh>
      <pointLight ref={wash} position={[0, 4.5, -1.5]} color="#5b6cff" distance={30} decay={2} intensity={40} />
      <primitive object={aim} />
      <spotLight position={[-5, 8.4, 3]} target={aim} angle={0.5} penumbra={0.8} intensity={180} color="#f4f1ea" distance={30} decay={2} />
      <spotLight position={[5, 8.4, 3]} target={aim} angle={0.5} penumbra={0.8} intensity={180} color="#f4f1ea" distance={30} decay={2} />
      <hemisphereLight args={["#2a2470", "#000000", 0.35]} />
      <ambientLight intensity={0.12} color="#3b3a8c" />
    </>
  );
}

// ── the camera, dollying in from the back of the field ────────────────────────────────────────

function Rig({ progress }: { progress: React.RefObject<number> }) {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const p = useRef(0);
  useFrame(({ clock }, dt) => {
    p.current += ((progress.current ?? 0) - p.current) * Math.min(1, dt * 4);
    // 0..1 walks in at head height; 1..2 rises over the crowd and flies up to the stage
    const walk = Math.min(p.current, 1);
    const fly = THREE.MathUtils.smoothstep(p.current, 1, 2);
    const back = size.width / size.height < 1 ? 8 : 0; // narrow screens stand further back
    camera.position.set(
      Math.sin(clock.elapsedTime * 0.15) * 0.4 * (1 - fly),
      THREE.MathUtils.lerp(2.9, 2.1, walk) + fly * 1.6,
      THREE.MathUtils.lerp(21, 12.5, walk) - fly * 6.5 + back
    );
    camera.lookAt(look.set(0, 4 + fly * 0.8, -3 - fly * 2.5));
  });
  return null;
}

export default function StageScene({ show, progress, active }: { show: React.RefObject<Show>; progress: React.RefObject<number>; active: boolean }) {
  return (
    <Canvas
      className="stage__canvas"
      // "demand" off screen still draws the first frame, so the shaders and the wall's texture are ready
      // before the stage scrolls into view
      frameloop={active ? "always" : "demand"}
      dpr={[1, maxDpr()]}
      camera={{ fov: 45, near: 0.1, far: 200, position: [0, 2.9, 21] }}
      gl={{ antialias: true }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.background = new THREE.Color(NIGHT);
        scene.fog = new THREE.Fog(NIGHT, 24, 70);
      }}
      aria-hidden="true"
    >
      <Scene show={show} />
      <Rig progress={progress} />
    </Canvas>
  );
}

function Scene({ show }: { show: React.RefObject<Show> }) {
  const level = useLevel(show);
  return (
    <>
      <Stars radius={80} depth={30} count={1400} factor={2.2} saturation={0} fade speed={0.4} />
      <Deck level={level} />
      <Truss />
      <LedWall level={level} />
      <Beams level={level} />
      <Haze level={level} />
      <Crowd level={level} />
      <Confetti show={show} />
    </>
  );
}
