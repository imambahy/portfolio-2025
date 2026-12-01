// The exhibition wall (section 04) is waiting for the projects. Until then these abstract paintings,
// generated for this site (public/assets/art), hold the spots. h is the painting's height in vh, y its
// offset from the middle in vh, r its tilt in degrees and gap the space before it in vw.
export type Painting = { src: string; w: number; h: number; title: string; alt: string; layout: { h: number; y: number; r: number; gap: number } };

export const PAINTINGS: Painting[] = [
  { src: "study-in-blue.webp", w: 1200, h: 800, title: "Study in Blue", alt: "Three soft bands of deep blue, ink blue and sky blue on cream", layout: { h: 40, y: -6, r: -1.5, gap: 0 } },
  { src: "two-suns.webp", w: 900, h: 1200, title: "Two Suns", alt: "A big ochre sun and a small coral one above a blue sea", layout: { h: 58, y: 4, r: 1, gap: 9 } },
  { src: "low-tide.webp", w: 1200, h: 800, title: "Low Tide", alt: "Wavy stripes in shades of blue", layout: { h: 36, y: 12, r: 0, gap: 8 } },
  { src: "arches.webp", w: 960, h: 1200, title: "Arches", alt: "Three tall arches in ink blue, sky blue and ochre, with a coral sun", layout: { h: 56, y: 0, r: -1, gap: 10 } },
  { src: "night-market.webp", w: 1000, h: 1000, title: "Night Market", alt: "Warm lights scattered above a row of blue stalls at night", layout: { h: 44, y: 8, r: 1.5, gap: 7 } },
  { src: "field.webp", w: 1200, h: 800, title: "Field", alt: "An ochre field with blue strokes under a sky blue sky and a coral sun", layout: { h: 38, y: -12, r: 0, gap: 9 } },
  { src: "window.webp", w: 800, h: 1200, title: "Window", alt: "A grid of twelve squares in blues with one coral and one ochre", layout: { h: 56, y: 2, r: -1, gap: 8 } },
];
