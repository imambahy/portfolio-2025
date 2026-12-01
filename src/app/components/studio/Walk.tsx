"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STATIONS } from "@/data/records";
import { SONGS } from "@/data/songs";
import Room, { CHAIR, OBSTACLES, ROOM } from "./Room";
import CctvFeed from "./CctvFeed";
import NowPlaying from "./NowPlaying";
import StoryDrawer from "./StoryDrawer";
import { click, drone, hiss, knock, rustle, scratch, splash, strum, thump, unlock } from "./sound";
import { useNight } from "./useNight";

// /studio: the vinyl studio in first person. Walk with WASD (or the left thumb), look with the
// mouse (pointer lock) or by dragging, and aim at things to use them with E / click / tap: a record
// goes on the turntable and its story slides in; the lounge chair and the sofa seat you (your head
// nods along while a record plays); the laptop sits you at the work table and drops you into a
// CCTV feed of yourself (watch what's behind you); and nearly everything else does something:
// lamps switch, the window opens onto the waterfall, speakers thump, plants get watered, the
// ukulele strums, crates and shelves get dug through, paintings swing. The door in the front wall
// opens and takes you back to the home page, to the section after the studio.

const EYE = 1.62;
const SPEED = 1.9; // m/s
const REACH = 2.8; // how far away a thing can be used
const PLAYED_KEY = "studio-played";
const SIT_TIME = 1.3; // seconds to sit down or stand up

type Pose = { x: number; z: number; y: number; yaw: number; pitch: number };
type SeatKey = "lounge" | "sofa" | "desk";
type Laptop = null | "sit" | "zoom" | "cctv";

// the chair faces the turntable; seated, you look where it faces
const FACING = { x: Math.sin(CHAIR.yaw), z: Math.cos(CHAIR.yaw) };
const SEATS: Record<SeatKey, Pose & { stand: { x: number; z: number } }> = {
  lounge: {
    x: CHAIR.x + FACING.x * 0.05,
    z: CHAIR.z + FACING.z * 0.05,
    y: 1.08,
    yaw: CHAIR.yaw + Math.PI,
    pitch: 0.02,
    // beside the chair (the ottoman is in front of it), a step forward
    stand: { x: CHAIR.x + FACING.z * 1.25 + FACING.x * 0.3, z: CHAIR.z - FACING.x * 1.25 + FACING.z * 0.3 },
  },
  sofa: { x: 0.6, z: 3.75, y: 1.02, yaw: 0, pitch: -0.02, stand: { x: -0.35, z: 2.85 } },
  desk: { x: -2.9, z: 3.0, y: 1.12, yaw: Math.PI - 0.17, pitch: -0.32, stand: { x: -2.9, z: 2.15 } },
};
// the laptop sequence: close to the screen, then the camera up in the corner
const ZOOM: Pose = { x: -3.02, z: 3.6, y: 0.8, yaw: Math.PI, pitch: -0.1 };
const CCTV = { pos: new THREE.Vector3(-4.75, 3.08, 4.0), look: new THREE.Vector3(-2.85, 0.95, 2.85) };

/** Where you can stand: inside the walls and clear of the furniture. */
function canStand(x: number, z: number) {
  const r = 0.28;
  if (Math.abs(x) > ROOM.W / 2 - 0.3 - r || Math.abs(z) > ROOM.D / 2 - 0.3 - r) return false;
  return OBSTACLES.every(([x0, z0, x1, z1]) => x < x0 - r || x > x1 + r || z < z0 - r || z > z1 + r);
}

/** The free spot nearest (x, z), searched in widening rings, so standing up never traps you. */
function nearestFree(x: number, z: number) {
  if (canStand(x, z)) return { x, z };
  for (let r = 0.2; r < 3; r += 0.2)
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      const [px, pz] = [x + Math.cos(a) * r, z + Math.sin(a) * r];
      if (canStand(px, pz)) return { x: px, z: pz };
    }
  return { x: 0, z: 0 };
}

const ease = (t: number) => t * t * (3 - 2 * t);
const angleTo = (from: number, to: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

const BOOKS = [
  "Clean Code. The bookmark hasn't moved in a year.",
  "You Don't Know JS. Fair enough.",
  "Designing Data-Intensive Applications. Page 12, again.",
  "The Pragmatic Programmer. Very dog-eared.",
  "A cookbook. Mostly instant noodles.",
];

type Input = { keys: Set<string>; look: { dx: number; dy: number }; stick: { x: number; y: number } };
type Aim = { record: number; act: string | null };

/** The room barely moves, so its shadows are drawn once instead of every frame (the pendant's
 * shadow alone redraws the whole room six times a frame): after it has loaded, again a moment
 * later for late textures, and whenever `version` changes (a record leaves its ledge). */
function StillShadows({ version }: { version: unknown }) {
  const { gl } = useThree();
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    const again = window.setTimeout(() => (gl.shadowMap.needsUpdate = true), 1500);
    return () => window.clearTimeout(again);
  }, [gl, version]);
  return null;
}

function Player({
  input,
  frozen,
  seat,
  laptop,
  playing,
  pokes,
  aim,
  lean,
  onAim,
}: {
  input: React.RefObject<Input>;
  frozen: boolean;
  seat: SeatKey | null;
  laptop: Laptop;
  playing: boolean;
  pokes: React.RefObject<Record<string, number>>;
  aim: React.RefObject<Aim>;
  lean: React.RefObject<number>;
  onAim: (a: Aim) => void;
}) {
  const { camera, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const pose = useRef<Pose>({ x: -1.2, z: 1.2, y: EYE, yaw: 0.12, pitch: -0.05 });
  // a glide in progress (sitting, standing, zooming into the laptop): from, to, how far along
  const move = useRef<{ from: Pose; to: Pose; t: number; dur: number } | null>(null);
  const mode = useRef<string>("free");
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const centre = useMemo(() => new THREE.Vector2(0, 0), []);
  const targets = useRef<THREE.Object3D[]>([]);
  const frame = useRef(0);
  const last = useRef("");

  useFrame(({ clock }, dt) => {
    const p = pose.current;
    const inp = input.current;

    // where you should be: free, in a seat, or at the laptop's screen
    const want = laptop === "zoom" || laptop === "cctv" ? "zoom" : (seat ?? "free");
    if (want !== mode.current) {
      const prev = mode.current;
      mode.current = want;
      let to: Pose;
      if (want === "zoom") to = ZOOM;
      else if (want !== "free") to = SEATS[want as SeatKey];
      else {
        const from = prev in SEATS ? SEATS[prev as SeatKey].stand : { x: p.x, z: p.z };
        const spot = nearestFree(from.x, from.z);
        to = { ...spot, y: EYE, yaw: p.yaw, pitch: -0.05 };
      }
      move.current = { from: { ...p }, to: { ...to, yaw: angleTo(p.yaw, to.yaw) }, t: 0, dur: want === "zoom" ? 0.9 : SIT_TIME };
    }

    const m = move.current;
    if (m) {
      m.t = Math.min(1, m.t + dt / m.dur);
      const k = ease(m.t);
      p.x = THREE.MathUtils.lerp(m.from.x, m.to.x, k);
      p.z = THREE.MathUtils.lerp(m.from.z, m.to.z, k);
      p.yaw = THREE.MathUtils.lerp(m.from.yaw, m.to.yaw, k);
      p.pitch = THREE.MathUtils.lerp(m.from.pitch, m.to.pitch, k);
      // the body dips a little on the way down or up, like a real sit
      p.y = THREE.MathUtils.lerp(m.from.y, m.to.y, k) - (mode.current === "zoom" ? 0 : Math.sin(k * Math.PI) * 0.06);
      if (m.t >= 1) move.current = null;
    } else if (!frozen && inp) {
      p.yaw -= inp.look.dx * 0.0022;
      p.pitch = THREE.MathUtils.clamp(p.pitch - inp.look.dy * 0.0022, -1.1, 1.1);
      if (mode.current !== "free") {
        // seated, the head turns but the body stays put
        const s = SEATS[mode.current as SeatKey];
        const off = Math.atan2(Math.sin(p.yaw - s.yaw), Math.cos(p.yaw - s.yaw));
        p.yaw = s.yaw + THREE.MathUtils.clamp(off, -1.2, 1.2);
      } else {
        const k = inp.keys;
        let f = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) + inp.stick.y;
        let s = (k.has("KeyD") ? 1 : 0) - (k.has("KeyA") ? 1 : 0) + inp.stick.x;
        if (k.has("ArrowLeft")) p.yaw += dt * 1.8;
        if (k.has("ArrowRight")) p.yaw -= dt * 1.8;
        const len = Math.hypot(f, s);
        if (len > 1) [f, s] = [f / len, s / len];
        const [sin, cos] = [Math.sin(p.yaw), Math.cos(p.yaw)];
        const dx = (-sin * f + cos * s) * SPEED * dt;
        const dz = (-cos * f - sin * s) * SPEED * dt;
        // slide along walls and furniture: try each axis on its own
        if (canStand(p.x + dx, p.z)) p.x += dx;
        if (canStand(p.x, p.z + dz)) p.z += dz;
      }
    }
    if (inp) inp.look.dx = inp.look.dy = 0;

    // the CCTV feed: the camera up in the corner, wide-angle
    const fov = laptop === "cctv" ? 92 : 70;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    if (laptop === "cctv") {
      camera.position.copy(CCTV.pos);
      camera.lookAt(CCTV.look);
    } else {
      // seated with a record on, the head nods along; the speakers' thump shakes the room a little
      const nod = mode.current !== "free" && !m && playing ? Math.sin(clock.elapsedTime * Math.PI * 2 * 0.9) * 0.018 : 0;
      const thumped = performance.now() / 1000 - (pokes.current?.speaker ?? -99);
      const shake = thumped < 1.7 ? Math.pow(Math.max(0, Math.cos(((thumped % 0.42) / 0.42) * Math.PI * 0.5)), 6) * 0.012 : 0;
      camera.position.set(p.x + (Math.random() - 0.5) * shake, p.y + nod * 0.4 + shake * 0.5, p.z);
      camera.rotation.set(p.pitch + nod, p.yaw, 0, "YXZ");
    }

    // what you're looking at, within reach: a record or something usable (looked up again now and
    // then, as parts of the room arrive)
    if (frame.current++ % 60 === 0) {
      targets.current = [];
      scene.traverse((o) => {
        if (o.userData.record !== undefined || o.userData.act) targets.current.push(o);
      });
    }
    let record = -1;
    let act: string | null = null;
    if (mode.current === "free" && !m && !laptop) {
      ray.setFromCamera(centre, camera);
      ray.far = REACH;
      const hit = ray.intersectObjects(targets.current, true)[0];
      for (let o: THREE.Object3D | null = hit?.object ?? null; o; o = o.parent) {
        if (record < 0 && o.userData.record !== undefined) record = o.userData.record as number;
        if (!act && o.userData.act) act = o.userData.act as string;
      }
      if (record >= 0) act = null;
    }
    aim.current = { record, act };
    lean.current = record; // the record you aim at leans out of the ledge
    const key = `${record}:${act}`;
    if (key !== last.current) {
      last.current = key;
      onAim({ record, act });
    }
  });
  return null;
}

export default function Walk() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const input = useRef<Input>({ keys: new Set(), look: { dx: 0, dy: 0 }, stick: { x: 0, y: 0 } });
  const aim = useRef<Aim>({ record: -1, act: null });
  const lean = useRef(-1);
  const spin = useRef(0);
  const pokes = useRef<Record<string, number>>({});
  const timers = useRef<number[]>([]);
  const night = useNight();
  const [target, setTarget] = useState<Aim>({ record: -1, act: null });
  const [playing, setPlaying] = useState<number | null>(null);
  const [story, setStory] = useState<number | null>(null);
  const [list, setList] = useState(false);
  const [locked, setLocked] = useState(false);
  const [touch, setTouch] = useState(false);
  const [seat, setSeat] = useState<SeatKey | null>(null);
  const [laptop, setLaptop] = useState<Laptop>(null);
  const [scare, setScare] = useState(0);
  const [lamps, setLamps] = useState<[boolean, boolean]>([true, true]);
  const [windowOpen, setWindowOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const router = useRouter();
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [played, setPlayed] = useState<string[]>([]);
  const [clock, setClock] = useState("");
  const frozen = story !== null || list || laptop !== null || leaving;

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    try {
      setPlayed(JSON.parse(localStorage.getItem(PLAYED_KEY) || "[]"));
    } catch {}
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  // the platter spins up while a record plays
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      spin.current += ((playing !== null ? 3.5 : 0) - spin.current) * 0.04;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // the CCTV's running timestamp
  useEffect(() => {
    if (laptop !== "cctv") return;
    const fmt = () => setClock(new Date().toLocaleString("en-GB", { hour12: false }).replace(",", ""));
    fmt();
    const t = window.setInterval(fmt, 1000);
    return () => window.clearInterval(t);
  }, [laptop]);

  const later = (ms: number, fn: () => void) => void timers.current.push(window.setTimeout(fn, ms));
  const say = (text: string) => {
    const id = Date.now();
    setToast({ text, id });
    later(2600, () => setToast((t) => (t?.id === id ? null : t)));
  };

  const play = useCallback((i: number) => {
    if (i < 0) return;
    setPlaying(i);
    setList(false);
    document.exitPointerLock?.();
    window.setTimeout(() => setStory(i), 700);
    setPlayed((prev) => {
      const id = STATIONS[i].id;
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(PLAYED_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  // the laptop: sit at the table, lean into the screen, and the screen is a CCTV feed of you;
  // a few seconds in, something stands behind you, then it's gone and "you" look at the camera
  const openLaptop = () => {
    document.exitPointerLock?.();
    setSeat("desk");
    setLaptop("sit");
    later(1400, () => setLaptop("zoom"));
    later(2400, () => {
      setLaptop("cctv");
      hiss(0.5);
    });
    later(6200, () => {
      setScare(1);
      hiss(1.2);
      drone(2.6);
    });
    later(7900, () => setScare(2));
  };
  const closeLaptop = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setLaptop(null);
    setScare(0);
  }, []);

  // using a thing: mark it (it animates itself), make its sound, change the room if it does that
  const operate = (key: string) => {
    pokes.current[key] = performance.now() / 1000;
    if (key === "lounge" || key === "sofa") return setSeat(key);
    if (key === "laptop") return openLaptop();
    if (key === "lamp0" || key === "lamp1") {
      click();
      const i = key === "lamp0" ? 0 : 1;
      return setLamps((l) => (i ? [l[0], !l[1]] : [!l[0], l[1]]));
    }
    if (key === "window") {
      rustle();
      return setWindowOpen((o) => !o);
    }
    if (key === "door") {
      if (leaving) return;
      // the door swings open, the light beyond fills the screen, and you're back home
      click();
      document.exitPointerLock?.();
      setLeaving(true);
      return later(1500, () => router.push("/#stack"));
    }
    if (key === "speaker") return thump(4);
    if (key === "turntable") return scratch();
    if (key === "ukulele") return strum();
    if (key.startsWith("plant")) {
      splash();
      return say("The plant looks happier.");
    }
    if (key === "books") {
      rustle();
      return say(BOOKS[Math.floor(Math.random() * BOOKS.length)]);
    }
    if (key.startsWith("crate") || key === "stock" || key === "deskchair") return rustle();
    knock(); // paintings, the vase, the ottoman, the side table
  };

  // E (or a click / tap): stand up when seated, otherwise play the record or use the thing you aim at
  const act = () => {
    unlock();
    if (laptop) return;
    if (seat) return setSeat(null);
    const a = aim.current;
    if (a.record >= 0) return play(a.record);
    if (a.act) operate(a.act);
  };
  const actRef = useRef(act);
  useEffect(() => {
    actRef.current = act;
  });

  // keyboard: walk, E to use, Esc closes the laptop (the browser frees the mouse on Esc itself)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      input.current.keys.add(e.code);
      if (e.code === "Escape" && laptop) closeLaptop();
      // E uses; so does Enter, unless it's pressing a focused button or link
      const enter = e.code === "Enter" && !(e.target instanceof HTMLElement && e.target.closest("button, a"));
      if ((e.code === "KeyE" || enter) && story === null && !list) actRef.current();
    };
    const up = (e: KeyboardEvent) => input.current.keys.delete(e.code);
    const blur = () => input.current.keys.clear();
    const move = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas.current) return;
      input.current.look.dx += e.movementX;
      input.current.look.dy += e.movementY;
    };
    const lockChange = () => setLocked(document.pointerLockElement === canvas.current);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("mousemove", move);
    document.addEventListener("pointerlockchange", lockChange);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("mousemove", move);
      document.removeEventListener("pointerlockchange", lockChange);
    };
  }, [laptop, story, list, closeLaptop]);

  // pointer: click locks the mouse (or uses what you aim at once locked); on touch screens the left
  // half is a thumb stick, the right half drags to look, and a tap uses
  const drag = useRef<{ id: number; kind: "stick" | "look"; x: number; y: number; ox: number; oy: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    unlock();
    if (frozen) return;
    if (e.pointerType === "mouse") {
      if (document.pointerLockElement === canvas.current) {
        if (!seat) act();
      } else canvas.current?.requestPointerLock?.();
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { id: e.pointerId, kind: e.clientX - r.left < r.width * 0.45 ? "stick" : "look", x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, t: performance.now() };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.kind === "stick") {
      input.current.stick = { x: THREE.MathUtils.clamp((e.clientX - d.ox) / 60, -1, 1), y: THREE.MathUtils.clamp(-(e.clientY - d.oy) / 60, -1, 1) };
    } else {
      input.current.look.dx += (e.clientX - d.x) * 1.6;
      input.current.look.dy += (e.clientY - d.y) * 1.6;
    }
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    input.current.stick = { x: 0, y: 0 };
    if (!seat && Math.hypot(e.clientX - d.ox, e.clientY - d.oy) < 10 && performance.now() - d.t < 300) act();
  };

  const song = playing !== null ? (SONGS[STATIONS[playing].id] ?? null) : null;
  const closeStory = useCallback(() => setStory(null), []);
  const name = (i: number) => (STATIONS[i].kind === "work" ? STATIONS[i].data.title : STATIONS[i].data.name).split(" — ")[0];
  const label = (a: string) => {
    if (a.startsWith("lamp")) return lamps[a === "lamp0" ? 0 : 1] ? "Turn the light off" : "Turn the light on";
    if (a === "window") return windowOpen ? "Close the window" : "Open the window";
    if (a.startsWith("plant")) return "Water the plant";
    if (a.startsWith("crate")) return "Dig through";
    if (a.startsWith("painting")) return "Straighten it";
    const LABELS: Record<string, string> = {
      lounge: "Sit down",
      sofa: "Sit on the sofa",
      laptop: "Open the laptop",
      door: "Head back home",
      speaker: "Turn it up",
      ukulele: "Strum it",
      books: "Pull a book",
      stock: "Flip through",
      vase: "Nudge the vase",
      deskchair: "Spin the chair",
      turntable: "Scratch",
      ottoman: "Bounce on it",
      sidetable: "Knock on it",
    };
    return LABELS[a] ?? "Use";
  };
  const hint = seat
    ? touch
      ? "Drag to look around · Stand up when you're done"
      : "Look around · E to stand up"
    : touch
      ? "Left thumb to walk · drag to look · tap things to use them"
      : locked
        ? "WASD to walk · aim at things · E or click to use · Esc to free the mouse"
        : "Click to look around";
  const aiming = target.record >= 0 || target.act !== null;

  return (
    <div className={`walk${laptop === "cctv" ? " is-cctv" : ""}`}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 70, near: 0.05, far: 140, position: [-1.2, EYE, 1.2] }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          canvas.current = gl.domElement;
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        aria-label="The vinyl studio in first person"
      >
        <Suspense fallback={null}>
          <Room
            highlight={lean}
            spin={spin}
            away={playing}
            loaded={playing !== null}
            full
            night={night}
            lamps={lamps}
            windowOpen={windowOpen}
            doorOpen={leaving}
            cctv={laptop === "cctv"}
            scare={scare}
            pokes={pokes}
          />
          <StillShadows version={playing} />
        </Suspense>
        <Player input={input} frozen={frozen} seat={seat} laptop={laptop} playing={playing !== null} pokes={pokes} aim={aim} lean={lean} onAim={setTarget} />
        {laptop === "cctv" && <CctvFeed night={night} glitch={scare === 1} />}
      </Canvas>

      {!frozen && !seat && <span className={`walk__dot${aiming ? " is-on" : ""}`} aria-hidden="true" />}
      {!frozen && !seat && aiming && (
        <button type="button" className="walk__prompt" onClick={act}>
          {target.record >= 0 ? `Play · ${name(target.record)}` : label(target.act!)}
          {!touch && <kbd>E</kbd>}
        </button>
      )}

      {laptop !== "cctv" && (
        <div className="walk__hud">
          <p className="label">Vinyl Studio</p>
          <p className="walk__count">
            {played.length}/{STATIONS.length} <span className="label">records played</span>
          </p>
          <div className="walk__links">
            <button type="button" className="label" onClick={() => (laptop ? undefined : setSeat((v) => (v ? null : "lounge")))}>
              {seat ? "Stand up" : playing !== null ? "Sit and listen" : "Take a seat"}
            </button>
            <button type="button" className="label" onClick={() => setList(true)}>
              Record list
            </button>
            <Link href="/#studio" className="label">
              Back home
            </Link>
          </div>
        </div>
      )}

      {!frozen && <p className="walk__hint label">{hint}</p>}
      {leaving && <div className="walk__leave" aria-hidden="true" />}
      {toast && (
        <p key={toast.id} className="walk__toast" role="status">
          {toast.text}
        </p>
      )}

      {laptop === "cctv" && (
        <div className={`cctv${scare === 1 ? " is-glitch" : ""}`} role="dialog" aria-label="Security camera feed">
          <span className="cctv__lines" aria-hidden="true" />
          <p className="cctv__cam label">CAM 03 · Studio, work table</p>
          <p className="cctv__rec label">
            <span aria-hidden="true">●</span> REC
          </p>
          <p className="cctv__time label">{clock}</p>
          {scare > 0 && <p className="cctv__msg display">{scare === 1 ? "Don't turn around." : "…kidding. Probably."}</p>}
          <button type="button" className="cctv__close label" onClick={closeLaptop}>
            Close the laptop
          </button>
        </div>
      )}

      {list && (
        <div className="walk-list" role="dialog" aria-label="Record list">
          <div className="walk-list__sheet">
            <p className="label">Twelve records, oldest first</p>
            <ol>
              {STATIONS.map((s, i) => (
                <li key={s.id}>
                  <button type="button" onClick={() => play(i)}>
                    <span className="label">{s.data.period.match(/\d{4}/)?.[0]}</span>
                    <span>{name(i)}</span>
                    {played.includes(s.id) && <span className="label">played</span>}
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" className="walk-list__close label" onClick={() => setList(false)}>
              Close
            </button>
          </div>
        </div>
      )}

      {story !== null && <StoryDrawer i={story} onClose={closeStory} onNext={play} />}
      <NowPlaying song={song} preload={SONGS[STATIONS[0].id].id} onStop={() => setPlaying(null)} />
    </div>
  );
}
