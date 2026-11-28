import * as THREE from "three";
import { drawCover } from "./coverArt";

export { catalogue, drawCover, shortName, yearOf } from "./coverArt";

// The covers as textures for the studio: each drawn once (coverArt.ts), shared by the record in
// the crate and the one in your hand.

const cache = new Map<number, THREE.CanvasTexture>();

/** Station `i`'s cover as a texture (drawn once the site's fonts are in). */
export function coverTexture(i: number) {
  let t = cache.get(i);
  if (t) return t;
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(i, t);
  const tex = t;
  document.fonts.ready.then(() => {
    drawCover(c.getContext("2d")!, i, size);
    tex.needsUpdate = true;
  });
  return t;
}
