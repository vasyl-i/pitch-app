/**
 * The "sss" breath exercise as a state machine: listen to the room, wait for
 * a hiss, time it, and stop when it ends. Pure — fed one frame of hiss
 * features at a time with its capture time, so it can be tested on synthetic
 * audio and knows nothing of React or the mic.
 *
 *   calibrating → waiting → hissing → done
 *        ↓                    ↓ (shorter than MIN_ATTEMPT_MS: a false start)
 *     tooNoisy             waiting
 *
 * Timing runs on the frames' capture timestamps rather than the wall clock,
 * so a busy JS thread delivering frames late cannot stretch or shrink the
 * result.
 */
import type { HissFeatures } from '@/features/pitch-detection';

/** how long the room is listened to before the exercise starts */
export const CALIBRATION_MS = 1000;
/**
 * A hiss must stand this far above the room's own high-frequency level (the
 * median over calibration). ×3 is about +10dB: the mic's self-noise and a
 * quiet room sit around 0.002–0.003, a soft /s/ at arm's length measured
 * ~0.013 and a normal one 0.05–0.08.
 */
const FLOOR_MULTIPLE = 3;
/** the threshold never drops below this, however quiet the room */
const MIN_LEVEL = 0.004;
/**
 * A room whose high-frequency floor is already this loud leaves no room for
 * a hiss to stand out (its threshold would be above a normal /s/).
 */
const TOO_NOISY_FLOOR = 0.02;
/**
 * The spectral shape of a hiss. An /s/ measured 0.33–0.59 zero crossings per
 * sample; a breathy sung vowel 0.17, a clean one ~0.01, room rumble and fan
 * noise ≤0.06. "Shh" (0.22) just passes, which is fine — it is the same
 * exercise.
 */
const MIN_ZCR = 0.2;
/** brightness floor: /s/ 0.24–0.64, "shh" 0.11, breathy vowel 0.07 */
const MIN_HF_RATIO = 0.09;
/** this much continuous hiss starts the timer — and the start is dated back to its first frame */
const ONSET_MS = 150;
/** a break in the onset longer than this means it was not a hiss yet */
const ONSET_GAP_MS = 80;
/** a hiss wavers; a gap shorter than this does not end it */
const END_GAP_MS = 500;
/** a hiss shorter than this was a stray "s" or a noise, not an attempt */
const MIN_ATTEMPT_MS = 1000;
/** the attempt is stopped here regardless — nobody hisses for two minutes */
export const MAX_ATTEMPT_MS = 120_000;

export type HissPhase = 'calibrating' | 'tooNoisy' | 'waiting' | 'hissing' | 'done';

export interface HissState {
  phase: HissPhase;
  /** while hissing: how long so far; when done: the result. Milliseconds */
  elapsedMs: number;
  /** how long the exercise has been waiting for a hiss, for a "can't hear you" hint */
  waitingMs: number;
  /** 0..1, how strongly the current frame reads as a hiss — for a live meter */
  strength: number;
}

export interface HissTracker {
  push(features: HissFeatures, atMs: number): HissState;
  readonly state: HissState;
}

export function createHissTracker(): HissTracker {
  let phase: HissPhase = 'calibrating';
  let startedAt: number | null = null;
  const floorSamples: number[] = [];
  let threshold = MIN_LEVEL;
  let waitingSince = 0;
  let onsetAt: number | null = null;
  let hissStart = 0;
  let lastHissAt = 0;
  let state: HissState = { phase, elapsedMs: 0, waitingMs: 0, strength: 0 };

  function emit(at: number, strength: number, elapsedMs = 0): HissState {
    state = { phase, elapsedMs, waitingMs: phase === 'waiting' ? at - waitingSince : 0, strength };
    return state;
  }

  function startWaiting(at: number) {
    phase = 'waiting';
    waitingSince = at;
    onsetAt = null;
  }

  function push(f: HissFeatures, at: number): HissState {
    if (phase === 'done' || phase === 'tooNoisy') return state;
    if (startedAt === null) startedAt = at;

    if (phase === 'calibrating') {
      floorSamples.push(f.level);
      if (at - startedAt < CALIBRATION_MS) return emit(at, 0);
      const sorted = [...floorSamples].sort((a, b) => a - b);
      const floor = sorted[Math.floor(sorted.length / 2)];
      if (floor > TOO_NOISY_FLOOR) {
        phase = 'tooNoisy';
        return emit(at, 0);
      }
      threshold = Math.max(MIN_LEVEL, floor * FLOOR_MULTIPLE);
      startWaiting(at);
      return emit(at, 0);
    }

    const shaped = f.zcr >= MIN_ZCR && f.hfRatio >= MIN_HF_RATIO;
    const hissy = shaped && f.level >= threshold;
    // the meter shows a hiss's loudness only: a voice, however loud, reads 0,
    // and so does the room (its floor sits at a third of the threshold)
    const strength = shaped ? Math.max(0, Math.min(1, (f.level - threshold / 2) / (threshold * 3.5))) : 0;

    if (phase === 'waiting') {
      if (hissy) {
        if (onsetAt === null) onsetAt = at;
        lastHissAt = at;
        if (at - onsetAt >= ONSET_MS) {
          phase = 'hissing';
          hissStart = onsetAt;
          return emit(at, strength, at - hissStart);
        }
      } else if (onsetAt !== null && at - lastHissAt > ONSET_GAP_MS) {
        onsetAt = null;
      }
      return emit(at, strength);
    }

    // hissing
    if (hissy) lastHissAt = at;
    if (at - hissStart >= MAX_ATTEMPT_MS) {
      phase = 'done';
      return emit(at, 0, MAX_ATTEMPT_MS);
    }
    if (at - lastHissAt > END_GAP_MS) {
      const duration = lastHissAt - hissStart;
      if (duration < MIN_ATTEMPT_MS) {
        startWaiting(at);
        return emit(at, strength);
      }
      phase = 'done';
      return emit(at, 0, duration);
    }
    return emit(at, strength, at - hissStart);
  }

  return {
    push,
    get state() {
      return state;
    },
  };
}
