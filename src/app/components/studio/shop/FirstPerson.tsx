"use client";
import { useLayoutEffect, useMemo, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EYE, START, canStand } from "./floorPlan";

// You, in the shop: a camera at eye height. It walks with the keyboard or the left-thumb stick and
// looks round with the mouse (pointer lock, or a drag), the arrow keys, or a drag on the right side
// of a touch screen. Movement eases in and out; there is no head bob (it makes people queasy).

export type Move = "forward" | "back" | "left" | "right" | "turnLeft" | "turnRight";
export type Controls = {
  keys: Set<Move>;
  stick: { x: number; y: number }; // the touch stick, −1..1 (y up = forward)
  look: { dx: number; dy: number }; // pointer movement in pixels, used up each frame
  frozen: boolean;
};
export type Pose = { x: number; z: number; yaw: number; pitch: number };

const SPEED = 2.1; // metres a second
const TURN = 1.9; // radians a second, with the arrow keys
const LOOK = 0.0022; // radians a pixel
const PITCH = 1.25; // how far up or down you can look

export default function FirstPerson({ controls, pose }: { controls: RefObject<Controls>; pose: RefObject<Pose> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const vel = useMemo(() => new THREE.Vector2(), []);

  useLayoutEffect(() => {
    camera.rotation.order = "YXZ";
  }, [camera]);

  useFrame(({ size }, delta) => {
    const c = controls.current;
    const p = pose.current;
    if (!c || !p) return;
    const dt = Math.min(delta, 0.05);

    // look
    if (!c.frozen) {
      p.yaw -= c.look.dx * LOOK;
      p.pitch = THREE.MathUtils.clamp(p.pitch - c.look.dy * LOOK, -PITCH, PITCH);
      if (c.keys.has("turnLeft")) p.yaw += TURN * dt;
      if (c.keys.has("turnRight")) p.yaw -= TURN * dt;
    }
    c.look.dx = 0;
    c.look.dy = 0;

    // walk: forward/back and strafe, relative to where you're facing
    let f = 0;
    let s = 0;
    if (!c.frozen) {
      f = (c.keys.has("forward") ? 1 : 0) - (c.keys.has("back") ? 1 : 0) + c.stick.y;
      s = (c.keys.has("right") ? 1 : 0) - (c.keys.has("left") ? 1 : 0) + c.stick.x;
    }
    const len = Math.hypot(f, s);
    if (len > 1) [f, s] = [f / len, s / len];
    const sin = Math.sin(p.yaw);
    const cos = Math.cos(p.yaw);
    // facing yaw 0 is north (−z); right of that is east (+x)
    const wantX = (-sin * f + cos * s) * SPEED;
    const wantZ = (-cos * f - sin * s) * SPEED;
    vel.x += (wantX - vel.x) * Math.min(1, dt * 9);
    vel.y += (wantZ - vel.y) * Math.min(1, dt * 9);
    const nx = p.x + vel.x * dt;
    const nz = p.z + vel.y * dt;
    if (canStand(nx, p.z)) p.x = nx;
    else vel.x = 0;
    if (canStand(p.x, nz)) p.z = nz;
    else vel.y = 0;

    camera.position.set(p.x, EYE, p.z);
    camera.rotation.set(p.pitch, p.yaw, 0);
    // a wider view on tall, narrow screens
    const fov = size.width < size.height ? 82 : 70;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

export const startPose = (): Pose => ({ x: START.x, z: START.z, yaw: START.yaw, pitch: -0.08 });
