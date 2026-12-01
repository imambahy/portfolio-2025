import * as THREE from "three";

// The studio's sounds, all made in code on the Web Audio context three.js uses (no sound files):
// the waterfall's roar, the ukulele, the bass, the scratch, splashes and rustles, and the laptop's
// static and drone. Browsers only let audio start after a gesture, so `unlock` runs on the first
// click or key press.

// three.js shares one context; its type is declared loosely, so name the DOM one
export const audio = () => THREE.AudioContext.getContext() as unknown as globalThis.AudioContext;

export function unlock() {
  const c = audio();
  if (c.state !== "running") void c.resume();
}

/** Noise in a buffer: white, or brown (deep, like rushing water). Its ends are cross-faded so it loops. */
function noise(seconds: number, brown = false) {
  const c = audio();
  const n = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  const fade = Math.floor(c.sampleRate * 0.25);
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    d[n - fade + i] = d[n - fade + i] * (1 - k) + d[i] * k;
  }
  return buf;
}

let roar: AudioBuffer | null = null;
/** The waterfall: a few seconds of brown noise, looped. */
export function waterfallBuffer() {
  return (roar ??= noise(4, true));
}

/** A gain node into the speakers, for a one-shot sound. */
function out(gain: number, at = audio().currentTime) {
  const c = audio();
  const g = c.createGain();
  g.gain.setValueAtTime(gain, at);
  g.connect(c.destination);
  return g;
}

/** A burst of filtered noise with a quick attack and a decay. */
function burst({ seconds, type, freq, q = 1, gain }: { seconds: number; type: BiquadFilterType; freq: number; q?: number; gain: number }) {
  const c = audio();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise(seconds);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = out(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  src.connect(f).connect(g);
  src.start(t);
  return { f, t };
}

/** A ukulele strum (G C E A), each string plucked by Karplus-Strong a few milliseconds apart. */
export function strum() {
  const c = audio();
  [392, 261.63, 329.63, 440].forEach((hz, k) => {
    const len = Math.floor(c.sampleRate * 1.6);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    const p = Math.round(c.sampleRate / hz);
    for (let i = 0; i < p; i++) d[i] = Math.random() * 2 - 1;
    for (let i = p; i < len; i++) d[i] = 0.996 * 0.5 * (d[i - p] + d[i - p + 1]);
    const s = c.createBufferSource();
    s.buffer = buf;
    s.connect(out(0.3));
    s.start(c.currentTime + k * 0.028);
  });
}

/** Four kick-drum thumps from the speakers. */
export function thump(times = 4) {
  const c = audio();
  for (let k = 0; k < times; k++) {
    const t = c.currentTime + k * 0.42;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.25);
    const g = out(0, t);
    g.gain.linearRampToValueAtTime(0.7, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.4);
  }
}

/** A record scratch: noise through a band-pass swept up and back. */
export function scratch() {
  const { f, t } = burst({ seconds: 0.45, type: "bandpass", freq: 700, q: 4, gain: 0.5 });
  f.frequency.setValueAtTime(600, t);
  f.frequency.exponentialRampToValueAtTime(2600, t + 0.16);
  f.frequency.exponentialRampToValueAtTime(700, t + 0.4);
}

/** Water poured into a pot. */
export const splash = () => burst({ seconds: 0.9, type: "lowpass", freq: 1400, gain: 0.35 });

/** Sleeves, pages or a chair: a soft high rustle. */
export const rustle = () => burst({ seconds: 0.35, type: "highpass", freq: 2500, gain: 0.18 });

/** A light switch. */
export const click = () => burst({ seconds: 0.04, type: "highpass", freq: 3000, gain: 0.5 });

/** A knock on wood. */
export const knock = () => burst({ seconds: 0.12, type: "bandpass", freq: 420, q: 6, gain: 0.8 });

/** Camera static. */
export const hiss = (seconds = 0.4) => burst({ seconds, type: "bandpass", freq: 3200, q: 0.7, gain: 0.25 });

/** A low, uneasy drone for the CCTV scare. */
export function drone(seconds = 2.5) {
  const c = audio();
  const t = c.currentTime;
  const g = out(0, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.4);
  g.gain.linearRampToValueAtTime(0.0001, t + seconds);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 320;
  lp.connect(g);
  [55, 58.3].forEach((hz) => {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz;
    o.connect(lp);
    o.start(t);
    o.stop(t + seconds);
  });
}
