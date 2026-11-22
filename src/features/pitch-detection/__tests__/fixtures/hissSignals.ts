/**
 * Synthetic material at the capture rate (44.1kHz) for the hiss features and
 * the breath exercise: fricatives as filtered noise, and the sounds that must
 * not pass for one — a sung vowel, a breathy vowel, rumble, a fan, the mic's
 * own faint hiss.
 */
export const CAPTURE_RATE = 44100;
/** the engine's audio callback size */
export const CHUNK = 512;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 31 - 1;
  };
}

export function white(n: number, seed = 1): Float32Array {
  const r = rng(seed);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r();
  return x;
}

/** RBJ biquad, one pass */
export function biquad(x: Float32Array, type: 'hp' | 'lp' | 'bp', f0: number, q = 0.707): Float32Array {
  const w = (2 * Math.PI * f0) / CAPTURE_RATE;
  const c = Math.cos(w);
  const al = Math.sin(w) / (2 * q);
  const a0 = 1 + al;
  const a1 = -2 * c;
  const a2 = 1 - al;
  const [b0, b1, b2] =
    type === 'hp' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [al, 0, -al];
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** rescale to an RMS level */
export function atLevel(x: Float32Array, rms: number): Float32Array {
  let e = 0;
  for (const v of x) e += v * v;
  const k = e > 0 ? rms / Math.sqrt(e / x.length) : 0;
  return x.map((v) => v * k);
}

const sec = (s: number) => Math.round(s * CAPTURE_RATE);

/** an /s/: noise above ~4kHz */
export const sss = (seconds: number, rms = 0.05, seed = 2) => atLevel(biquad(biquad(white(sec(seconds), seed), 'hp', 4000), 'hp', 4000), rms);
/** a "shh": noise around 3kHz */
export const shh = (seconds: number, rms = 0.05, seed = 4) => atLevel(biquad(white(sec(seconds), seed), 'bp', 3000, 1.2), rms);
/** a sung vowel, optionally breathy */
export function vowel(hz: number, seconds: number, rms = 0.1, breath = 0, seed = 5): Float32Array {
  const n = sec(seconds);
  const noise = white(n, seed);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let h = 1; h <= 12; h++) s += Math.pow(0.65, h - 1) * Math.sin((2 * Math.PI * hz * h * i) / CAPTURE_RATE);
    x[i] = s + breath * noise[i];
  }
  return atLevel(x, rms);
}
/** low room rumble */
export function rumble(seconds: number, rms = 0.02, seed = 6): Float32Array {
  const w = white(sec(seconds), seed);
  let s = 0;
  return atLevel(w.map((v) => (s = 0.995 * s + v)), rms);
}
/** a fan or air conditioner: broadband, falling off above ~1.5kHz */
export const fan = (seconds: number, rms = 0.01, seed = 7) => atLevel(biquad(biquad(white(sec(seconds), seed), 'lp', 1500, 0.5), 'hp', 60), rms);
/** the mic's own faint white self-noise */
export const micNoise = (seconds: number, rms = 0.002, seed = 8) => atLevel(white(sec(seconds), seed), rms);

export function concat(...parts: Float32Array[]): Float32Array {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** a + b, sample by sample, over the longer of the two */
export function mix(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(Math.max(a.length, b.length));
  for (let i = 0; i < out.length; i++) out[i] = (a[i] ?? 0) + (b[i] ?? 0);
  return out;
}

/** each engine-sized chunk with its capture time in ms */
export function forEachChunk(x: Float32Array, fn: (chunk: Float32Array, atMs: number) => void): void {
  for (let s = 0; s + CHUNK <= x.length; s += CHUNK) fn(x.subarray(s, s + CHUNK), (s / CAPTURE_RATE) * 1000);
}
