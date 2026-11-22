/**
 * Hiss features: how much a raw mic chunk sounds like a sustained "sss".
 *
 * An /s/ has no pitch for YIN to find; it is turbulent noise with most of its
 * energy at 4–10kHz. The pitch path low-passes everything above ~5.5kHz
 * before detection (4× decimation), so these are computed on the **raw
 * capture-rate chunk** instead, with no filtering at all: two O(n) passes,
 * cheap enough for the JS thread at the engine's ~85 callbacks a second.
 *
 * Measured on synthetic material at 44.1kHz (median over 512-sample chunks):
 *
 *   signal                   level    zcr    hfRatio
 *   /s/ (noise ≥4kHz)        0.080   0.59   0.64
 *   /s/ (noise around 6kHz)  0.049   0.33   0.24
 *   /ʃ/ "shh" (~3kHz)        0.033   0.22   0.11
 *   sung vowel 220Hz         0.007   0.01   0.001
 *   breathy vowel 440Hz      0.051   0.17   0.07
 *   room rumble (brown)      0.002   0.05   0.006
 *   fan (pink)               0.002   0.06   0.01
 *   mic self-noise (white)   0.003   0.50   0.50   ← hissy but faint
 *
 * The zero-crossing rate is what separates a hiss from a voice; the level is
 * what separates it from the mic's own faint hiss (see the breath feature's
 * room calibration).
 */

export interface HissFeatures {
  /**
   * RMS of the first difference (x[n] − x[n−1]): a high-frequency level. The
   * difference all but cancels hum, rumble and a voice's fundamental, so it
   * rises for a hiss far more than for singing at the same loudness.
   */
  level: number;
  /** zero crossings per sample, 0..1 — about 2 × (spectral centroid ÷ sample rate) */
  zcr: number;
  /**
   * difference energy ÷ (4 × signal energy), 0..1: a brightness measure (the
   * power-weighted mean of sin²(πf/fs)). Near 0 for a vowel, 0.2+ for an /s/.
   */
  hfRatio: number;
}

export const NO_HISS: HissFeatures = { level: 0, zcr: 0, hfRatio: 0 };

export function hissFeatures(chunk: Float32Array): HissFeatures {
  const n = chunk.length;
  if (n < 2) return NO_HISS;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += chunk[i];
  mean /= n;

  let energy = 0;
  let diffEnergy = 0;
  let crossings = 0;
  let prev = chunk[0] - mean;
  energy += prev * prev;
  for (let i = 1; i < n; i++) {
    const x = chunk[i] - mean;
    energy += x * x;
    const d = x - prev;
    diffEnergy += d * d;
    if (x >= 0 !== prev >= 0) crossings++;
    prev = x;
  }
  if (energy === 0) return NO_HISS;
  return {
    level: Math.sqrt(diffEnergy / (n - 1)),
    zcr: crossings / (n - 1),
    hfRatio: Math.min(1, diffEnergy / (4 * energy)),
  };
}
