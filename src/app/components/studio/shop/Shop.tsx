"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STATIONS } from "../stations";
import Dialog from "../ui/Dialog";
import StationList from "../ui/StationList";
import TitleScreen, { type TitleCopy } from "../ui/TitleScreen";
import Cashier from "./Cashier";
import { shortName } from "./covers";
import FirstPerson, { startPose, type Controls, type Move, type Pose } from "./FirstPerson";
import { CASHIER, CASHIER_REACH, REACH, TURNTABLE } from "./floorPlan";
import NowPlaying from "./NowPlaying";
import RecordDrawer from "./RecordDrawer";
import Records, { HeldRecord, SLOTS, targetKey, type Target } from "./Records";
import Room from "./Room";
import { SONGS } from "./songs";
import Turntable from "./Turntable";

// The studio (/studio): "Rekam Jejak", a small record shop you walk through in first
// person. Each record is a study or a project: take one from the crates or the archive shelves and
// put it on the turntable, and its song plays (Spotify) while its sleeve notes open. Imam keeps the
// till; talk to him and he'll ask you to work together. This file holds the game's state and its
// HTML layer (title, HUD, prompts, dialog, list, drawer, player, touch stick).

const PLAYED_KEY = "map-played"; // which records you've played, remembered in this browser

const TITLE: TitleCopy = {
  kicker: "(Studio) · Toko piringan hitam, 2020 — sekarang",
  name: "Rekam Jejak",
  sub: "(Piringan hitam & arsip karier)",
  lede: `Masuk, bongkar crate-nya, ambil piringan, lalu putar di turntable: tiap piringan adalah satu studi atau proyek gue (${STATIONS.length} semuanya). Kasirnya gue sendiri.`,
  start: "Masuk toko",
  resume: (n, total) => `Lanjut lihat-lihat (${n}/${total})`,
  list: "Daftar piringan",
  keys: (touch) =>
    touch
      ? [
          ["Jempol kiri", "Jalan"],
          ["Geser layar kanan", "Lihat sekeliling"],
          ["Tap piringan / kasir", "Ambil, ngobrol"],
        ]
      : [
          ["Klik layar, lalu mouse", "Lihat sekeliling"],
          ["W A S D / ↑ ↓", "Jalan"],
          ["← →", "Menoleh"],
          ["E / klik", "Ambil piringan, ngobrol"],
          ["Q", "Balikin piringan"],
          ["Esc", "Lepas mouse, tutup panel"],
        ],
};

const CASHIER_LINES = [
  "Halo, selamat datang di Rekam Jejak! Gue Imam: yang jaga kasir, sekaligus yang ngerekam semua piringan di sini.",
  "Tiap piringan itu satu studi atau proyek gue. Proyek ada di crate tengah, studi di rak arsip sebelah kiri. Ambil satu, terus putar di turntable sebelah gue.",
  "Nemu yang cocok? Mau bikin proyek bareng?",
];

const KEYS: Record<string, Move> = {
  KeyW: "forward",
  ArrowUp: "forward",
  KeyS: "back",
  ArrowDown: "back",
  KeyA: "left",
  KeyD: "right",
  ArrowLeft: "turnLeft",
  ArrowRight: "turnRight",
};

const STICK_RADIUS = 56; // px
const TOUCH_LOOK = 1.5; // touch drags turn a little faster than the mouse
const TAP_MOVE = 10; // px: a touch that moves less than this is a tap
const TAP_TIME = 350; // ms

type Drag = { id: number; kind: "stick" | "look"; ox: number; oy: number; lx: number; ly: number; t: number; moved: number };
type Tap = { x: number; y: number } | null; // a tap waiting to be aimed, in normalised device coordinates

/** The target an object belongs to (records and the cashier tag their root group), if it's shown. */
function targetOf(o: THREE.Object3D | null): Target | null {
  let found: Target | null = null;
  for (let n = o; n; n = n.parent) {
    if (!n.visible) return null;
    if (!found && n.userData.target) found = n.userData.target as Target;
  }
  return found;
}

// everything you can act on, by where it stands (for aiming without looking down at it)
// (`assist`: radians either side of where you face; he's bigger than a record)
const ANCHORS: { t: Target; x: number; z: number; reach: number; assist: number }[] = [
  ...SLOTS.map((s, i) => ({ t: { kind: "record" as const, i }, x: s.x, z: s.z, reach: REACH, assist: 0.18 })),
  { t: { kind: "cashier" }, x: CASHIER.x, z: CASHIER.z, reach: CASHIER_REACH, assist: 0.35 },
  { t: { kind: "turntable" }, x: TURNTABLE.x, z: TURNTABLE.z, reach: REACH, assist: 0.25 },
];

/** What's under the crosshair (or a tap), within reach; the first thing hit wins, so walls and the
 * counter's front hide what's behind them. When the crosshair is on nothing, the nearest thing
 * you're facing counts, so it works with the keyboard alone (which can't look down). */
function Aim({ pose, tap, frozen, held, playing, onTarget, onAct }: { pose: RefObject<Pose>; tap: RefObject<Tap>; frozen: boolean; held: number | null; playing: number | null; onTarget: (t: Target | null) => void; onAct: (t: Target) => void }) {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const centre = useMemo(() => new THREE.Vector2(0, 0), []);
  const last = useRef("");
  const frame = useRef(0);
  const hitAt = (ndc: THREE.Vector2) => {
    ray.setFromCamera(ndc, camera);
    ray.far = CASHIER_REACH;
    for (const hit of ray.intersectObjects(scene.children, true)) {
      if (hit.object.type === "Sprite" && !targetOf(hit.object)) continue;
      const t = targetOf(hit.object);
      if (!t) return null;
      if (t.kind === "turntable" && held === null && playing === null) return null; // nothing to do there yet
      return hit.distance <= (t.kind === "cashier" ? CASHIER_REACH : REACH) ? t : null;
    }
    return null;
  };
  useFrame(() => {
    if (frozen) {
      if (last.current) {
        last.current = "";
        onTarget(null);
      }
      return;
    }
    if (tap.current) {
      const t = hitAt(new THREE.Vector2(tap.current.x, tap.current.y));
      tap.current = null;
      if (t) onAct(t);
    }
    if (++frame.current % 3) return;
    let t = hitAt(centre);
    const p = pose.current;
    if (!t && p) {
      let best = Infinity;
      for (const a of ANCHORS) {
        const dx = a.x - p.x;
        const dz = a.z - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist > a.reach || dist < 0.01 || (a.t.kind === "record" && (a.t.i === held || a.t.i === playing)) || (a.t.kind === "turntable" && held === null && playing === null)) continue;
        let d = Math.atan2(-dx, -dz) - p.yaw;
        d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
        if (d < a.assist && d < best) [best, t] = [d, a.t];
      }
    }
    const key = targetKey(t);
    if (key !== last.current) {
      last.current = key;
      onTarget(t);
    }
  });
  return null;
}

export default function Shop() {
  const controls = useRef<Controls>({ keys: new Set(), stick: { x: 0, y: 0 }, look: { dx: 0, dy: 0 }, frozen: true });
  const pose = useRef<Pose>(startPose());
  const tap = useRef<Tap>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const canvasEl = useRef<HTMLCanvasElement | null>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const drags = useRef(new Map<number, Drag>());
  const [touch, setTouch] = useState(false);
  const [locked, setLocked] = useState(false);
  const [title, setTitle] = useState(true);
  const [list, setList] = useState(false);
  const [talk, setTalk] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const targetRef = useRef<Target | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [playing, setPlaying] = useState<number | null>(null); // the record on the turntable
  const [drawer, setDrawer] = useState<number | null>(null); // whose sleeve notes are open
  const drawerTimer = useRef(0);
  const [played, setPlayed] = useState<ReadonlySet<string>>(new Set());
  const uiOpen = title || list || talk || drawer !== null;
  controls.current.frozen = uiOpen;

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setTouch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // the records you've already played (storage may be unavailable)
  useEffect(() => {
    try {
      const saved: string[] = JSON.parse(window.localStorage.getItem(PLAYED_KEY) || "[]");
      setPlayed(new Set(saved.filter((id) => STATIONS.some((s) => s.id === id))));
    } catch {}
  }, []);
  const markPlayed = useCallback((id: string) => {
    setPlayed((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev).add(id);
      try {
        window.localStorage.setItem(PLAYED_KEY, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, []);

  // pointer lock: the mouse turns your head while the canvas holds it; Esc gives it back
  const lock = useCallback(() => {
    const el = canvasEl.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    try {
      const r = el.requestPointerLock() as unknown as Promise<void> | undefined;
      r?.catch?.(() => {});
    } catch {}
  }, []);
  useEffect(() => {
    const onChange = () => setLocked(!!canvasEl.current && document.pointerLockElement === canvasEl.current);
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvasEl.current) return;
      controls.current.look.dx += e.movementX;
      controls.current.look.dy += e.movementY;
    };
    document.addEventListener("pointerlockchange", onChange);
    document.addEventListener("mousemove", onMove);
    return () => {
      document.removeEventListener("pointerlockchange", onChange);
      document.removeEventListener("mousemove", onMove);
    };
  }, []);

  // a screen, the dialog or the panel opens: let go of the mouse and stop walking
  useEffect(() => {
    if (!uiOpen) return;
    if (document.pointerLockElement) document.exitPointerLock();
    controls.current.keys.clear();
    controls.current.stick = { x: 0, y: 0 };
    drags.current.clear();
    if (stickRef.current) stickRef.current.hidden = true;
  }, [uiOpen]);

  const focusShop = () => window.setTimeout(() => wrap.current?.focus(), 0);
  const enter = useCallback(() => {
    setTitle(false);
    setList(false);
    lock();
    focusShop();
  }, [lock]);
  const backToShop = useCallback(() => {
    setTitle(false);
    setList(false);
    setTalk(false);
    setDrawer(null);
    focusShop();
  }, []);

  // a record onto the turntable: it spins, its song starts, and a moment later its notes open
  const play = useCallback(
    (i: number, now = false) => {
      window.clearTimeout(drawerTimer.current);
      setPlaying(i);
      setHeld((h) => (h === i ? null : h));
      markPlayed(STATIONS[i].id);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (now || reduce) setDrawer(i);
      else drawerTimer.current = window.setTimeout(() => setDrawer(i), 1100);
    },
    [markPlayed]
  );
  useEffect(() => () => window.clearTimeout(drawerTimer.current), []);
  const stop = useCallback(() => {
    window.clearTimeout(drawerTimer.current);
    setPlaying(null);
  }, []);
  const openFromList = useCallback(
    (i: number) => {
      setList(false);
      play(i, true);
    },
    [play]
  );

  // doing what the crosshair is on: take a record (putting back the one in hand), talk, or use the
  // turntable (play the record in hand, or reopen the notes of the one spinning)
  const heldRef = useRef(held);
  heldRef.current = held;
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const act = useCallback(
    (t: Target) => {
      if (t.kind === "record") setHeld(t.i);
      else if (t.kind === "cashier") setTalk(true);
      else if (heldRef.current !== null) play(heldRef.current);
      else if (playingRef.current !== null) setDrawer(playingRef.current);
    },
    [play]
  );
  const actRef = useRef(act);
  actRef.current = act;
  const onTarget = useCallback((t: Target | null) => {
    targetRef.current = t;
    setTarget(t);
  }, []);

  // keyboard: walk, strafe and turn; E acts on what you're looking at, Q puts the record back
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.type === "keydown" && !controls.current.frozen) {
        if (e.code === "KeyE" && targetRef.current) {
          e.preventDefault();
          actRef.current(targetRef.current);
          return;
        }
        if (e.code === "KeyQ") {
          setHeld(null);
          return;
        }
      }
      const move = KEYS[e.code];
      if (!move) return;
      if (e.type === "keydown") {
        if (controls.current.frozen) return; // the screens handle their own keys
        e.preventDefault();
        controls.current.keys.add(move);
      } else controls.current.keys.delete(move);
    };
    const clear = () => controls.current.keys.clear();
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", clear);
    };
  }, []);

  // pointers on the scene: on touch, the left side is the stick, the right side looks round, and a
  // tap acts on what's under it; with a mouse, a click takes the pointer lock, a click while locked
  // acts on the crosshair, and a drag looks round if the lock is refused
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (controls.current.frozen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (e.pointerType === "mouse") {
      if (document.pointerLockElement) {
        if (targetRef.current) act(targetRef.current);
        return;
      }
      lock();
      drags.current.set(e.pointerId, { id: e.pointerId, kind: "look", ox: x, oy: y, lx: x, ly: y, t: performance.now(), moved: 0 });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const kind = x < rect.width * 0.45 && ![...drags.current.values()].some((d) => d.kind === "stick") ? "stick" : "look";
    drags.current.set(e.pointerId, { id: e.pointerId, kind, ox: x, oy: y, lx: x, ly: y, t: performance.now(), moved: 0 });
    if (kind === "stick" && stickRef.current) {
      stickRef.current.hidden = false;
      stickRef.current.style.transform = `translate(${x}px, ${y}px)`;
      if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
    }
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drags.current.get(e.pointerId);
    if (!d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    d.moved = Math.max(d.moved, Math.hypot(x - d.ox, y - d.oy));
    if (d.kind === "stick") {
      if (d.moved < TAP_MOVE) return; // might still be a tap
      let dx = x - d.ox;
      let dy = y - d.oy;
      const len = Math.hypot(dx, dy);
      if (len > STICK_RADIUS) [dx, dy] = [(dx / len) * STICK_RADIUS, (dy / len) * STICK_RADIUS];
      controls.current.stick = { x: dx / STICK_RADIUS, y: -dy / STICK_RADIUS };
      if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    } else if (!document.pointerLockElement) {
      const k = e.pointerType === "mouse" ? 1 : TOUCH_LOOK;
      controls.current.look.dx += (x - d.lx) * k;
      controls.current.look.dy += (y - d.ly) * k;
    }
    d.lx = x;
    d.ly = y;
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drags.current.get(e.pointerId);
    drags.current.delete(e.pointerId);
    if (!d) return;
    if (d.kind === "stick") {
      controls.current.stick = { x: 0, y: 0 };
      if (stickRef.current) stickRef.current.hidden = true;
    }
    // a tap on a touch screen: aim at the point tapped
    if (e.pointerType !== "mouse" && e.type === "pointerup" && d.moved < TAP_MOVE && performance.now() - d.t < TAP_TIME) {
      const rect = e.currentTarget.getBoundingClientRect();
      tap.current = { x: (d.ox / rect.width) * 2 - 1, y: -(d.oy / rect.height) * 2 + 1 };
    }
  };

  const promptLabel = !target
    ? ""
    : target.kind === "record"
      ? `Ambil · ${shortName(STATIONS[target.i])}`
      : target.kind === "cashier"
        ? "Ngobrol · Kasir"
        : held !== null
          ? `Putar · ${shortName(STATIONS[held])}`
          : playing !== null
            ? `Buka catatan · ${shortName(STATIONS[playing])}`
            : "";
  const song = playing !== null ? (SONGS[STATIONS[playing].id] ?? null) : null;

  return (
    <div ref={wrap} className={`city shop${song && drawer === null ? " is-playing" : ""}`} tabIndex={-1}>
      <div className="shop__stage" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <Canvas
          shadows="percentage"
          dpr={touch ? [1, 1.5] : [1, 2]}
          camera={{ fov: 70, near: 0.05, far: 60, position: [0, 1.6, 2.5] }}
          gl={{ antialias: true }}
          onCreated={({ gl }) => void (canvasEl.current = gl.domElement)}
          aria-label="A small record shop, seen through your own eyes"
        >
          <Suspense fallback={null}>
            <Room mapSize={touch ? 1024 : 2048} />
            <Records away={[held, playing]} hovered={target} />
            <Cashier pose={pose} />
            <Turntable playing={playing} />
            {held !== null && <HeldRecord key={held} i={held} />}
          </Suspense>
          <FirstPerson controls={controls} pose={pose} />
          <Aim pose={pose} tap={tap} frozen={uiOpen} held={held} playing={playing} onTarget={onTarget} onAct={act} />
        </Canvas>
        <div ref={stickRef} className="shop-stick" hidden aria-hidden="true">
          <div ref={knobRef} className="shop-stick__knob" />
        </div>
      </div>

      {!uiOpen && <div className={`shop-cross${target ? " is-on" : ""}`} aria-hidden="true" />}
      {!uiOpen && target && (
        <button type="button" className="shop-prompt" onClick={() => act(target)}>
          {!touch && <kbd>E</kbd>}
          {promptLabel}
        </button>
      )}
      {!uiOpen &&
        (held !== null ? (
          <p className="shop-hint shop-hint--held">
            <span>
              Dipegang: <strong>{shortName(STATIONS[held])}</strong> · bawa ke turntable di kasir
            </span>
            <button type="button" className="shop-hint__btn" onClick={() => setHeld(null)}>
              {!touch && <kbd>Q</kbd>} Balikin
            </button>
          </p>
        ) : (
          !touch && <p className="shop-hint">{locked ? "Esc untuk melepas mouse" : "Klik untuk melihat sekeliling"}</p>
        ))}

      <div className="city-hud">
        <p className="city-hud__kicker">(Studio) · Toko piringan</p>
        <p className="city-hud__title">Rekam Jejak</p>
        <p className="city-hud__keys">
          {touch ? (
            "Jempol kiri untuk jalan, geser kanan untuk melihat"
          ) : (
            <>
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> jalan · mouse lihat · <kbd>E</kbd> ambil
            </>
          )}
        </p>
        {!uiOpen && (
          <button type="button" className="city-hud__list" onClick={() => setList(true)}>
            Daftar piringan
          </button>
        )}
        <p className="city-hud__quest">
          Piringan diputar <strong>{played.size}/{STATIONS.length}</strong>
        </p>
      </div>

      {talk && (
        <Dialog
          kicker="(Kasir) · Imam, penjaga toko"
          lines={CASHIER_LINES}
          onClose={backToShop}
          closeLabel="Lihat-lihat dulu"
          action={{ label: "Ya, ngobrol yuk →", onClick: () => window.location.assign("/#contact") }}
        />
      )}
      {drawer !== null && <RecordDrawer i={drawer} onClose={backToShop} onNext={(i) => play(i, true)} />}
      <NowPlaying
        song={song}
        docked={drawer !== null ? "drawer" : "mini"}
        label={playing !== null && song ? `${song.artist} — ${song.title}` : ""}
        onStop={stop}
      />
      {title && <TitleScreen copy={TITLE} metCount={played.size} total={STATIONS.length} touch={touch} onStart={enter} onList={() => (setTitle(false), setList(true))} />}
      {list && <StationList met={played} onOpen={openFromList} onClose={backToShop} />}
    </div>
  );
}
