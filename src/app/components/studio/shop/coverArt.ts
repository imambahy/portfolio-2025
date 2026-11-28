import { COVER_DOODLES } from "../../doodles/canvasDoodles";
import { STATIONS, stationLabel, type Station } from "../stations";

// The record sleeves, designed here (our own covers, not anyone's art): the station's satire banner
// is the album title, set big in Shantell under one of the absurd doodles, in the site's two
// colours. Four palettes and four doodles turn round, so neighbouring records differ. Plain canvas drawing
// with no three.js, so the home page's shop window can draw the same covers (covers.ts turns them
// into textures for the studio).

const INK = "#1e1299";
const PAPER = "#fbfbf8";
const LILAC = "#dcd8ec";
const DEEP = "#2d2b80";
const PALETTES: [bg: string, fg: string][] = [
  [INK, PAPER],
  [PAPER, INK],
  [LILAC, INK],
  [DEEP, PAPER],
];

export const shortName = (s: Station) => stationLabel(s).split(" — ")[0];
export const catalogue = (i: number) => `RJ-${String(i + 1).padStart(2, "0")}`;
export const yearOf = (s: Station) => s.data.period.match(/\d{4}/)?.[0] ?? "";

const cssFont = (name: string, fallback: string) =>
  (typeof document !== "undefined" && getComputedStyle(document.documentElement).getPropertyValue(name).trim()) || fallback;

/** Words wrapped into lines no wider than `max`. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// the absurd doodle on each cover, its width-to-height ratio, and the tint that suits each palette
const ASPECT = [220 / 210, 210 / 220, 1, 180 / 240];
const TINTS = ["#5a52c4", LILAC, PAPER, "#5a58b0"];

/** One of the absurd doodles in the cover's top right, in the cover's own two colours. */
function motif(ctx: CanvasRenderingContext2D, kind: number, palette: number, size: number) {
  const [bg, fg] = PALETTES[palette];
  const w = Math.min(size * 0.46, size * 0.44 * ASPECT[kind]);
  COVER_DOODLES[kind](ctx, size * 0.94 - w, size * 0.06, w, { ink: fg, paper: bg, tint: TINTS[palette] });
}

/** Draws station `i`'s cover on a square canvas. */
export function drawCover(ctx: CanvasRenderingContext2D, i: number, size: number) {
  const s = STATIONS[i];
  const [bg, fg] = PALETTES[i % PALETTES.length];
  const shantell = cssFont("--font-shantell", "sans-serif");
  const inter = cssFont("--font-inter-tight", "sans-serif");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  motif(ctx, (i * 3 + 1) % 4, i % PALETTES.length, size);
  // the tag, top left
  ctx.fillStyle = fg;
  ctx.font = `700 22px ${inter}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  const tag = s.kind === "study" ? "STUDY" : "PROJECT";
  ctx.fillRect(28, 28, ctx.measureText(tag).width + 20, 34);
  ctx.fillStyle = bg;
  ctx.fillText(tag, 38, 34);
  // the album title: the banner, as big as fits
  ctx.fillStyle = fg;
  const top = size * 0.5;
  const room = size - 104 - top; // down to just above the credits
  let px = 60;
  let lines: string[] = [];
  for (; px >= 28; px -= 2) {
    ctx.font = `700 ${px}px ${shantell}`;
    lines = wrap(ctx, s.banner, size - 64);
    if (lines.length * px * 1.02 <= room) break;
  }
  ctx.textBaseline = "alphabetic";
  lines.forEach((l, k) => ctx.fillText(l, 32, top + (k + 1) * px * 1.02));
  // the rule and the credits: who/what, catalogue number and year
  ctx.fillRect(32, size - 74, size - 64, 3);
  ctx.font = `700 22px ${inter}`;
  ctx.fillText(shortName(s).toUpperCase(), 32, size - 38);
  ctx.textAlign = "right";
  ctx.font = `500 20px ${inter}`;
  ctx.fillText(`${catalogue(i)} · ${yearOf(s)}`, size - 32, size - 38);
}
