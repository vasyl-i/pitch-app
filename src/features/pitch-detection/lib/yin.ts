/**
 * YIN pitch detection (de Cheveigné & Kawahara, 2002) — difference function,
 * cumulative mean normalized difference, absolute-threshold search, parabolic
 * interpolation. Pure TypeScript, no dependencies, so it can migrate to the
 * shared workspace package (packages/core) unchanged.
 *
 * Performance note (measured in the phase 2 spike, apps/expo-spike): Hermes
 * runs this ~50x slower than jitted JS engines. Always feed it a decimated
 * signal (see pitchEngine) — a full-rate 44.1kHz window saturates the JS
 * thread on mobile.
 */

export interface YinResult {
  frequency: number | null;
  rms: number;
  /**
   * Periodicity confidence, 0..1 (1 = perfectly periodic). Derived from the
   * CMND dip depth at the chosen lag — the standard YIN "aperiodicity"
   * measure, inverted. Low-clarity frames are the ones dominated by breath
   * noise, vocal fry's irregular glottal pulses, or a scream's chaotic
   * spectrum, so callers that need to reject those (vocal-range detection,
   * mic calibration) gate on this rather than re-deriving it from rms/jitter.
   */
  clarity: number;
}

/**
 * CMND value a dip must clear to be accepted as the period. The paper's
 * suggested range is 0.10–0.15; 0.12 sits mid-range and is what the whole
 * accuracy table in docs/PITCH_ENGINE_AUDIT.md was measured against.
 */
const THRESHOLD = 0.12;
/** if no dip clears THRESHOLD, accept the global minimum when it's this good */
const FALLBACK_THRESHOLD = 0.3;
/**
 * The looser fallback for semi-occluded sounds (lip trills, humming, straw),
 * applied to the levelled retry only — the plain pass keeps
 * FALLBACK_THRESHOLD. A breathy lip trill's air bursts and near-sealed phases
 * leave a shallower dip than any open vowel. Measured on synthetic breathy
 * trills, 0.35 lifts voicing at 196Hz from 51% to 74% with ≤4% wrong-note
 * frames; 0.40 gained a little more but let wrong notes reach 24% on low
 * (131Hz) fast trills, and a wrong note is worse than a dropped frame. No
 * pitch is reported on an unvoiced "raspberry" or white noise at either.
 * Kept out of ordinary singing until it has been checked against real room
 * noise and speaker bleed.
 */
export const FALLBACK_THRESHOLD_OCCLUDED = 0.35;

/**
 * Envelope normalisation, applied before the difference function. A lip trill
 * is a steady voice whose loudness the lips chop 20–30 times a second, so one
 * 46ms window holds a loud burst beside a near-silent gap. YIN compares the
 * window with a shifted copy of itself, and that loudness swing alone makes
 * the copies disagree even when the pitch is rock steady. Dividing out a
 * short-time envelope removes the swing.
 *
 * It is a retry, not a pre-filter: run on every window it costs accuracy at
 * low pitches (measured: sub-low median 0.2¢ → 2.9¢), because a 2ms envelope
 * also follows the energy inside each long glottal period. So `yinPitch`
 * levels a window only when plain YIN found no period in it.
 *
 * `ENV_MS` is the envelope's smoothing time; `ENV_FLOOR` (a fraction of the
 * window's peak amplitude) keeps a sealed-lip gap from being amplified into
 * full-scale noise.
 */
const ENV_MS = 2;
const ENV_FLOOR = 0.05;

/**
 * The gated retry for semi-occluded sounds, tried before the levelled one
 * when the caller can hand over a longer stretch of audio (`history`).
 *
 * Why the levelled retry fails low voices: a breathy trill's lips are open
 * for ~16ms per flutter, which at 100Hz holds barely 1.5 glottal periods. YIN
 * pairs each sample with the one a period later, so most pairs set a voiced
 * burst against a sealed gap — levelled up to full loudness, but only breath
 * noise — and the dip drowns. A 200Hz voice gets three periods per flutter,
 * which is why female trills fared so much better.
 *
 * The gated retry compares only pairs where *both* samples are open (envelope
 * ≥ GATED_OPEN of its peak) and averages over those pairs instead of summing
 * over the window; a lag with fewer than GATED_MIN_PAIRS such pairs counts as
 * no match. It looks back GATED_WINDOW samples (93ms, ~2.5 flutters, not one).
 *
 * Measured on synthetic breathy trills (benchmark/signals BREATHY_TRILL, three
 * seeds; % of frames on the note / on a wrong one), levelled retry alone →
 * gated then levelled:
 *   28Hz flutter   98Hz 9/0 → 26/6   110Hz 15/26 → 57/14   131Hz 25/9 → 69/4   196Hz 75/2 → 91/1
 *   20Hz flutter   98Hz 51/0 → 89/2  110Hz 63/5 → 97/2     131Hz 75/3 → 99/1   196Hz 97/0 → 100/0
 * Ordinary trills stay at 100/0; an unvoiced raspberry and whispers still
 * read nothing. Its own mistakes are a semitone sharp (the 2ms levelling
 * flattens a long glottal period), so its threshold is stricter than the
 * levelled retry's: 0.30 found more (98Hz 50%) but at 13% wrong notes.
 */
export const GATED_WINDOW = 1024;
const GATED_OPEN = 0.25;
const GATED_MIN_PAIRS = 150;
const GATED_THRESHOLD = 0.25;
/** the difference two unrelated levelled (unit-RMS) samples average: no match */
const GATED_NO_MATCH = 2;

export interface YinOptions {
  /**
   * The singer is on a semi-occluded sound (lip trill, hum, straw): the
   * levelled retry accepts a shallower dip (FALLBACK_THRESHOLD_OCCLUDED).
   */
  occluded?: boolean;
  /**
   * The last GATED_WINDOW samples, ending where `buffer` ends. With
   * `occluded`, a window plain YIN finds no period in is first retried gated
   * over this longer stretch (see GATED_WINDOW), then levelled as usual.
   */
  history?: Float32Array;
}

/**
 * The window with its mean removed and its short-time amplitude envelope
 * divided out. The envelope is a forward-then-backward one-pole smoothing of
 * x², so it is zero-phase and lines up with the signal it divides.
 */
function normalizeEnvelope(buffer: Float32Array, mean: number, sampleRate: number, openness?: Float32Array): Float32Array {
  const n = buffer.length;
  const a = Math.exp(-1 / ((ENV_MS / 1000) * sampleRate));
  const env = new Float32Array(n);
  // start from the first sample's power, not 0, so the window's opening
  // samples aren't divided by a still-rising envelope
  let s = (buffer[0] - mean) * (buffer[0] - mean);
  for (let i = 0; i < n; i++) {
    const x = buffer[i] - mean;
    s = a * s + (1 - a) * x * x;
    env[i] = s;
  }
  s = env[n - 1];
  let peak = 0;
  for (let i = n - 1; i >= 0; i--) {
    s = a * s + (1 - a) * env[i];
    env[i] = s;
    if (s > peak) peak = s;
  }
  const floor = peak * ENV_FLOOR * ENV_FLOOR;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (buffer[i] - mean) / Math.sqrt(Math.max(env[i], floor));
  // each sample's envelope amplitude as a share of the window's loudest
  if (openness) for (let i = 0; i < n; i++) openness[i] = peak > 0 ? Math.sqrt(env[i] / peak) : 0;
  return out;
}

/**
 * The gated retry's difference function (see GATED_WINDOW): per lag, the mean
 * squared difference over the pairs whose samples are both open, or
 * GATED_NO_MATCH where too few are.
 */
function gatedDifference(history: Float32Array, sampleRate: number, maxLag: number): Float32Array {
  let mean = 0;
  for (let i = 0; i < history.length; i++) mean += history[i];
  mean /= history.length;
  const openness = new Float32Array(history.length);
  const x = normalizeEnvelope(history, mean, sampleRate, openness);
  const n = x.length;
  const diff = new Float32Array(maxLag);
  for (let tau = 1; tau < maxLag; tau++) {
    let sum = 0;
    let pairs = 0;
    for (let i = 0; i + tau < n; i++) {
      if (openness[i] < GATED_OPEN || openness[i + tau] < GATED_OPEN) continue;
      const delta = x[i] - x[i + tau];
      sum += delta * delta;
      pairs++;
    }
    diff[tau] = pairs >= GATED_MIN_PAIRS ? sum / pairs : GATED_NO_MATCH;
  }
  return diff;
}
/**
 * Lowest period the search will consider, expressed as a frequency. This sets
 * `maxLag`, and with it how much of the window is left for the difference
 * function to integrate over (`WINDOW − maxLag` samples) — so lowering it
 * costs accuracy everywhere, not just at the bottom.
 */
const MIN_FREQ = 55;
/**
 * Silence gate, applied to the DC-removed level. Low on purpose: quiet capture
 * paths (iOS simulator routing the Mac mic) deliver very small sample
 * magnitudes; phones sit well above. Measured: detection stays exact down to
 * amplitude 0.004 and cuts off cleanly here.
 */
const RMS_GATE = 0.002;

/**
 * Octave-low guard admission limits. The half-period dip must be both
 * absolutely convincing (`MAX_CMND`) and no worse than the chosen dip by more
 * than `RATIO`. Together they keep the guard from firing on a merely
 * mediocre sub-lag.
 */
const OCTAVE_GUARD_MAX_CMND = 0.25;
const OCTAVE_GUARD_RATIO = 1.3;

/* ------------------------------------------------------------------ *
 * Declared operating range                                            *
 * ------------------------------------------------------------------ */

/**
 * The band in which this detector's output is trustworthy, measured (see
 * docs/PITCH_ENGINE_AUDIT.md §3) rather than derived from the nominal search
 * bounds — which are wider than the accuracy justifies at both ends.
 *
 * Below MIN: still detected at 100% voicing, but accuracy degrades from
 * ≤0.2¢ (65Hz and up) to ~12.6¢ at 55Hz, because the difference function gets
 * barely two periods to integrate over.
 *
 * Above MAX: **hard failure, not degradation.** At the 11.025kHz analysis
 * rate a 1047Hz tone spans only ~10.5 samples per period; its true-period dip
 * is smeared across two bins and never clears THRESHOLD, so the search locks
 * onto the sub-harmonic and reports exactly one octave low. Measured: C6, D6
 * and E6 all return −1200¢. This is a sampling-resolution limit — a threshold
 * sweep recovered only 1 of 3 failing notes and was rejected on that evidence.
 * Raising the ceiling means raising the analysis rate (~4x CPU).
 *
 * Callers that record durable facts about a singer (vocal range, in
 * particular) should treat a detection outside this band as unverified rather
 * than writing it to a profile.
 */
export const MIN_RELIABLE_F0 = 65;
export const MAX_RELIABLE_F0 = 1000;

/** Whether a detected frequency falls inside the measured-trustworthy band. */
export function isReliableF0(frequency: number): boolean {
  return frequency >= MIN_RELIABLE_F0 && frequency <= MAX_RELIABLE_F0;
}

/* ------------------------------------------------------------------ *
 * Clarity bands                                                       *
 * ------------------------------------------------------------------ */

/**
 * Named bands for `YinResult.clarity`, from the measured distribution.
 *
 * **What clarity is:** a voice-*quality* measure. Clean sustained vowel 1.00,
 * 40%-noise breathy 0.91, 80%-noise breathy 0.73. Pure noise and whisper
 * never reach here at all — they yield no frequency.
 *
 * **What clarity is NOT:** a way to tell the singer apart from music playing
 * in the room. A two-tone mix measures 0.99 and a three-tone chord with bass
 * 0.98 — indistinguishable from a clean voice. Two call sites previously
 * gated on clarity hoping to reject speaker bleed; both sat *below* the 0.73
 * floor and so filtered nothing, and no threshold would have worked. Bleed is
 * defended against structurally (`referenceGate`), by vocal-range filtering,
 * by the sustain requirement, and ultimately by headphones.
 */
export const CLARITY_CLEAN = 0.95;
/**
 * Below this the estimate is noise-dominated and should not be trusted for
 * anything durable. Chosen to sit between measured "breathy but usable"
 * (0.91) and "very breathy" (0.73).
 */
export const CLARITY_MIN_RELIABLE = 0.8;

export function yinPitch(buffer: Float32Array, sampleRate: number, options: YinOptions = {}): YinResult {
  // Mean and mean-square in one pass, so the level below is the *AC* level:
  // rms = sqrt(E[x²] − E[x]²). YIN's difference function is DC-invariant, but
  // `rms` drives every voice gate in the app, and an uncorrected DC/rumble
  // offset inflates it by up to 47% (measured) — enough to hold a gate open
  // on a silent room.
  let sum = 0;
  let sumSquares = 0;
  for (let i = 0; i < buffer.length; i++) {
    sum += buffer[i];
    sumSquares += buffer[i] * buffer[i];
  }
  const mean = sum / buffer.length;
  const variance = sumSquares / buffer.length - mean * mean;
  const rms = Math.sqrt(Math.max(0, variance));
  if (rms < RMS_GATE) return { frequency: null, rms, clarity: 0 };

  // Plain YIN first; only a window it finds no period in is levelled and
  // tried again (see ENV_MS). Every frame plain YIN already answers is
  // answered exactly as before. `rms` stays the raw level either way, since
  // every voice gate reads it.
  const maxLag = Math.min(buffer.length - 1, Math.floor(sampleRate / MIN_FREQ));
  const { history } = options;
  const found =
    pickPeriod(differenceFunction(buffer, maxLag), maxLag, sampleRate, FALLBACK_THRESHOLD) ??
    (options.occluded && history && history.length >= GATED_WINDOW
      ? pickPeriod(gatedDifference(history.subarray(history.length - GATED_WINDOW), sampleRate, maxLag), maxLag, sampleRate, GATED_THRESHOLD)
      : null) ??
    pickPeriod(
      differenceFunction(normalizeEnvelope(buffer, mean, sampleRate), maxLag),
      maxLag,
      sampleRate,
      options.occluded ? FALLBACK_THRESHOLD_OCCLUDED : FALLBACK_THRESHOLD,
    );
  if (!found) return { frequency: null, rms, clarity: 0 };
  return { frequency: found.frequency, rms, clarity: found.clarity };
}

/** YIN's difference function: per lag, the squared difference summed over the window's first `length − maxLag` samples */
function differenceFunction(buffer: Float32Array, maxLag: number): Float32Array {
  const diff = new Float32Array(maxLag);
  for (let tau = 1; tau < maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < buffer.length - maxLag; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }
  return diff;
}

/** YIN proper from a difference function: the period's frequency and clarity, or null if no convincing dip */
function pickPeriod(
  diff: Float32Array,
  maxLag: number,
  sampleRate: number,
  fallbackThreshold: number,
): { frequency: number; clarity: number } | null {

  const cmnd = new Float32Array(maxLag);
  cmnd[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau < maxLag; tau++) {
    runningSum += diff[tau];
    cmnd[tau] = runningSum === 0 ? 1 : (diff[tau] * tau) / runningSum;
  }

  let tauEstimate = -1;
  for (let tau = 2; tau < maxLag; tau++) {
    if (cmnd[tau] < THRESHOLD) {
      while (tau + 1 < maxLag && cmnd[tau + 1] < cmnd[tau]) tau++;
      tauEstimate = tau;
      break;
    }
  }
  if (tauEstimate === -1) {
    // breathy/soft voicing: no dip under the strict threshold — fall back to
    // the best local minimum if it's still convincing. Keeps held notes from
    // dropping out mid-sustain (visible as holes in the duration bar).
    let bestTau = -1;
    let bestVal = fallbackThreshold;
    for (let tau = 2; tau < maxLag; tau++) {
      if (cmnd[tau] < bestVal) {
        bestVal = cmnd[tau];
        bestTau = tau;
      }
    }
    if (bestTau === -1) return null;
    tauEstimate = bestTau;
  }

  // Octave-low guard: if half the period is nearly as good a dip, the true
  // pitch is an octave up (the classic YIN failure on vocals with strong 2nd
  // harmonics, and on period-doubled/creaky phonation).
  //
  // Measured: fires correctly on 12/12 period-doubled signals and never
  // false-fires across bright/dull/breathy/suppressed-fundamental timbres
  // over 82–988Hz. Deliberately left strict — a sweep that loosened it to
  // recover the >1kHz sub-harmonic failure (see MAX_RELIABLE_F0) gained 3
  // percentage points on one note out of three and was rejected.
  const halfTau = Math.round(tauEstimate / 2);
  if (halfTau >= 2 && cmnd[halfTau] < Math.min(OCTAVE_GUARD_MAX_CMND, cmnd[tauEstimate] * OCTAVE_GUARD_RATIO)) {
    tauEstimate = halfTau;
  }

  const clarity = Math.max(0, Math.min(1, 1 - cmnd[tauEstimate]));

  let betterTau = tauEstimate;
  if (tauEstimate > 0 && tauEstimate < maxLag - 1) {
    const s0 = cmnd[tauEstimate - 1];
    const s1 = cmnd[tauEstimate];
    const s2 = cmnd[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (denom !== 0) {
      const adjustment = (s2 - s0) / denom;
      if (Number.isFinite(adjustment)) betterTau = tauEstimate + adjustment;
    }
  }

  return { frequency: sampleRate / betterTau, clarity };
}
