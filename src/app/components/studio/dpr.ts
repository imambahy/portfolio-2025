/** The highest pixel ratio the 3D scenes render at: 1.5 on desktops, 1.25 on touch screens, where
 * the GPU is weaker and the screen dense enough that the difference barely shows. */
export function maxDpr() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? 1.25 : 1.5;
}
