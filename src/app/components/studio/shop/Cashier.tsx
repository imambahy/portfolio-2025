"use client";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Pose } from "./FirstPerson";
import { CASHIER } from "./floorPlan";
import type { Target } from "./Records";

// Imam behind the counter: a Kenney mini character (CC0) whose head is hidden and replaced by his
// photo, sized from the head's own bounds (as in the city). He idles, and turns to face you while
// you're in the shop's front half of the counter.

const URL = "/assets/game3d/characters/character-male-a.glb";
const HEIGHT = 1.9; // metres: tall enough that his shirt shows over the counter
const FACE = "/assets/img/band-head.webp";

export default function Cashier({ pose }: { pose: RefObject<Pose> }) {
  const gltf = useGLTF(URL);
  const face = useTexture(FACE);
  const body = useMemo(() => cloneSkinned(gltf.scene) as THREE.Group, [gltf.scene]);
  const root = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const { actions } = useAnimations(gltf.animations, root);
  const target = useMemo<Target>(() => ({ kind: "cashier" }), []);

  useLayoutEffect(() => {
    face.colorSpace = THREE.SRGBColorSpace;
    const g = turn.current;
    if (!g) return;
    body.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isMesh) m.castShadow = true;
      if (m.isSkinnedMesh) m.skeleton.update();
    });
    // scale him to a person's height (the skinned bounds, so the quantized model measures right)
    body.scale.setScalar(1);
    body.updateMatrixWorld(true);
    const raw = new THREE.Box3().setFromObject(body, true);
    const k = HEIGHT / Math.max(0.01, raw.max.y - raw.min.y);
    body.scale.setScalar(k);
    body.position.y = -raw.min.y * k;
    g.updateMatrixWorld(true);

    // his photo where the model's head was
    const head = body.getObjectByName("head-mesh") as THREE.SkinnedMesh | undefined;
    if (!head) return;
    const box = new THREE.Box3().setFromObject(head, true).applyMatrix4(g.matrixWorld.clone().invert());
    const c = box.getCenter(new THREE.Vector3());
    const h = (box.max.y - box.min.y) * 1.3;
    head.visible = false;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: face, transparent: true }));
    sprite.scale.set(h * (320 / 382), h, 1);
    sprite.position.set(c.x, c.y + h * 0.05, c.z);
    g.add(sprite);
    return () => {
      g.remove(sprite);
      sprite.material.dispose();
    };
  }, [body, face]);

  useLayoutEffect(() => {
    actions.idle?.reset().play();
  }, [actions]);

  // face whoever is in the shop
  useFrame((_, dt) => {
    const g = turn.current;
    const p = pose.current;
    if (!g || !p) return;
    const want = Math.atan2(p.x - CASHIER.x, p.z - CASHIER.z);
    let d = want - g.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    g.rotation.y += d * Math.min(1, dt * 3);
  });

  return (
    <group ref={root} position={[CASHIER.x, 0, CASHIER.z]} userData={{ target }}>
      <group ref={turn}>
        <primitive object={body} />
      </group>
      {/* an easy thing to aim at: his whole height (drawn nowhere) */}
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[0.7, 1.4, 0.6]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

useGLTF.preload(URL);
