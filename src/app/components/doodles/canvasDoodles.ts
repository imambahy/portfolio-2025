import { EAR_CURL, EAR_PATH, MELT_PATH } from "./paths";

// The absurd doodles drawn on a 2D canvas, for places an SVG can't go: the record covers (home
// window and studio crates), and the studio's posters and props (canvas textures). Same shapes as
// the SVG set (paths.ts), simplified where a texture doesn't need the detail. Each draws in its own
// viewBox units, placed at (x, y) and scaled to width `w`.

export type Ink = { ink: string; paper: string; tint: string };

function frame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, viewW: number, c: Ink, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / viewW, w / viewW);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = c.ink;
  draw();
  ctx.restore();
}

const circle = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill?: string, stroke = true) => {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) ctx.stroke();
};

/** The melting record over its ledge (viewBox 220 wide). */
export function melt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: Ink) {
  frame(ctx, x, y, w, 220, c, () => {
    ctx.stroke(new Path2D("M6 131 C70 128 150 133 214 130"));
    const disc = new Path2D(MELT_PATH);
    ctx.fillStyle = c.ink;
    ctx.fill(disc);
    ctx.stroke(disc);
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2.5;
    for (const r of [50, 38]) {
      ctx.beginPath();
      ctx.arc(110, 82, r, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 5;
    circle(ctx, 110, 82, 20, c.tint);
    circle(ctx, 110, 82, 4, c.paper, false);
  });
}

/** The big ear with sound coming in (viewBox 210 wide). */
export function ear(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: Ink) {
  frame(ctx, x, y, w, 210, c, () => {
    ctx.lineWidth = 4;
    for (const d of ["M34 92 C26 104 26 124 34 136", "M20 82 C8 102 8 126 20 146"]) ctx.stroke(new Path2D(d));
    ctx.lineWidth = 5;
    const outline = new Path2D(EAR_PATH);
    ctx.fillStyle = c.tint;
    ctx.fill(outline);
    ctx.stroke(outline);
    ctx.stroke(new Path2D(EAR_CURL));
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D("M140 60 C150 80 148 110 136 126"));
    ctx.beginPath();
    ctx.ellipse(104, 124, 8, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = c.ink;
    ctx.fill();
    ctx.stroke(new Path2D("M96 168 C104 176 116 174 120 166"));
  });
}

/** A record whose label is an eye (viewBox 200 wide). */
export function eyeVinyl(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: Ink) {
  frame(ctx, x, y, w, 200, c, () => {
    circle(ctx, 100, 100, 84, c.ink);
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2.5;
    circle(ctx, 100, 100, 66);
    circle(ctx, 100, 100, 52);
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 5;
    const eye = new Path2D("M62 100 C76 78 124 78 138 100 C124 122 76 122 62 100 Z");
    ctx.fillStyle = c.paper;
    ctx.fill(eye);
    ctx.stroke(eye);
    circle(ctx, 100, 100, 13, c.tint);
    circle(ctx, 100, 100, 6, c.ink);
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D("M74 82 l-6 -8 M88 77 l-2 -9 M104 76 l1 -9 M118 79 l4 -8"));
  });
}

/** A speaker cabinet on two thin legs (viewBox 180 wide). */
export function leggedSpeaker(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: Ink) {
  frame(ctx, x, y, w, 180, c, () => {
    ctx.stroke(new Path2D("M66 160 C62 180 70 194 58 214 M116 160 C122 182 112 196 124 214"));
    ctx.fillStyle = c.ink;
    for (const d of ["M58 214 C44 212 34 218 36 224 C50 228 64 226 64 218 Z", "M124 214 C138 212 148 218 146 224 C132 228 118 226 118 218 Z"]) {
      const shoe = new Path2D(d);
      ctx.fill(shoe);
      ctx.stroke(shoe);
    }
    const box = new Path2D("M44 32 C80 26 118 28 140 34 C144 76 146 120 140 162 C104 168 72 166 40 162 C36 120 38 74 44 32 Z");
    ctx.fillStyle = c.paper;
    ctx.fill(box);
    ctx.stroke(box);
    circle(ctx, 92, 72, 22, c.tint);
    circle(ctx, 92, 72, 8, c.ink);
    circle(ctx, 92, 126, 28, c.tint);
    circle(ctx, 92, 126, 11, c.ink);
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D("M60 46 q5 -5 10 0 M112 46 q5 -5 10 0"));
  });
}

/** A potted cactus wearing headphones (viewBox 170 wide). */
export function cactus(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: Ink) {
  frame(ctx, x, y, w, 170, c, () => {
    const fill = (d: string, f: string) => {
      const p = new Path2D(d);
      ctx.fillStyle = f;
      ctx.fill(p);
      ctx.stroke(p);
    };
    fill("M36 168 C70 164 104 164 136 168 L126 222 C98 226 70 226 46 222 Z", c.tint);
    fill("M32 160 C68 154 108 154 140 160 L140 172 C106 168 66 168 32 172 Z", c.ink);
    fill("M60 160 C56 120 56 84 62 60 C68 40 104 40 110 60 C116 84 116 120 112 160 Z", c.paper);
    fill("M60 120 C44 120 36 110 36 94 C36 84 46 82 48 92 C50 102 54 106 60 106", c.paper);
    fill("M112 110 C126 110 134 100 134 86 C134 76 124 74 122 84 C120 94 116 98 112 98", c.paper);
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D("M72 78 q5 -5 10 0 M92 78 q5 -5 10 0 M78 92 q9 8 18 0"));
    ctx.lineWidth = 6;
    ctx.stroke(new Path2D("M54 74 C54 30 118 30 118 74"));
    ctx.lineWidth = 5;
    ctx.fillStyle = c.ink;
    for (const cx of [52, 120]) {
      ctx.beginPath();
      ctx.roundRect(cx - 8, 66, 16, 26, 7);
      ctx.fill();
      ctx.stroke();
    }
  });
}

/** The four that turn round on the record covers. */
export const COVER_DOODLES = [melt, ear, eyeVinyl, leggedSpeaker];
