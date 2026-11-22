/**
 * Keeps the singer's last take in memory so they can hear it back.
 *
 * The audio never leaves this module: it is not written to disk, not synced,
 * not uploaded. It lives until the next take starts or `clearTake()` is
 * called, and is gone when the app closes. That is the whole privacy story,
 * and it is why this is an in-memory buffer rather than a file.
 *
 * Samples are stored at half the capture rate (pairs averaged). A sung voice
 * needs nothing above ~10 kHz to be judged by ear, and halving keeps a
 * two-minute song under 11 MB.
 *
 * Pure: no React Native imports, so it runs under plain `node --test`.
 */

/** a take longer than this stops recording; what was captured is kept */
export const MAX_TAKE_SEC = 150;
const BLOCK_SAMPLES = 1 << 16;

export interface Take {
  samples: Float32Array;
  sampleRate: number;
}

let recording = false;
let blocks: Float32Array[] = [];
let filled = 0; // samples used in the last block
let total = 0;
let rate = 0;
let finished: Take | null = null;

/** begin a new take, discarding the previous one */
export function startTake(): void {
  recording = true;
  blocks = [];
  filled = 0;
  total = 0;
  rate = 0;
  finished = null;
}

/**
 * Add one mic buffer to the take. The chunk is copied (the recorder reuses
 * its buffer), averaged in pairs. A no-op unless a take is being recorded.
 */
export function captureTakeChunk(chunk: Float32Array, sampleRate: number): void {
  if (!recording) return;
  if (rate === 0) rate = sampleRate / 2;
  if (total >= MAX_TAKE_SEC * rate) return;
  for (let i = 0; i + 1 < chunk.length; i += 2) {
    if (blocks.length === 0 || filled === BLOCK_SAMPLES) {
      blocks.push(new Float32Array(BLOCK_SAMPLES));
      filled = 0;
    }
    blocks[blocks.length - 1][filled++] = (chunk[i] + chunk[i + 1]) / 2;
    total++;
  }
}

/** end the take; it becomes available from `lastTake()` */
export function stopTake(): void {
  if (!recording) return;
  recording = false;
  if (total === 0 || rate === 0) {
    finished = null;
  } else {
    const samples = new Float32Array(total);
    let offset = 0;
    for (let b = 0; b < blocks.length; b++) {
      const used = b === blocks.length - 1 ? filled : BLOCK_SAMPLES;
      samples.set(blocks[b].subarray(0, used), offset);
      offset += used;
    }
    finished = { samples, sampleRate: rate };
  }
  blocks = [];
}

/** the most recent finished take, or null */
export function lastTake(): Take | null {
  return finished;
}

/** forget everything: the finished take and any take in progress */
export function clearTake(): void {
  recording = false;
  blocks = [];
  filled = 0;
  total = 0;
  finished = null;
}

/** the loudest a normalised take is allowed to play, 0..1 */
const TARGET_PEAK = 0.8;
/** a very quiet take is not amplified past this — that would only be noise */
const MAX_GAIN = 12;

/**
 * The gain that brings a take to a comfortable listening level. The mic runs
 * in a measurement mode with no automatic gain, so raw takes are quiet.
 */
export function playbackGain(samples: Float32Array): number {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  if (peak <= 0) return 1;
  return Math.min(MAX_GAIN, TARGET_PEAK / peak);
}

/**
 * The take at the output device's sample rate and a comfortable level, ready
 * to hand to an audio buffer. Resampled here (linear interpolation, plenty
 * for a voice) so playback never depends on the audio library converting
 * rates for us.
 */
export function renderTake(take: Take, outputRate: number): Float32Array<ArrayBuffer> {
  const gain = playbackGain(take.samples);
  const length = Math.max(1, Math.floor((take.samples.length * outputRate) / take.sampleRate));
  const out = new Float32Array(length);
  const step = take.sampleRate / outputRate;
  const last = take.samples.length - 1;
  for (let i = 0; i < length; i++) {
    const pos = i * step;
    const a = Math.min(last, Math.floor(pos));
    const b = Math.min(last, a + 1);
    const frac = pos - a;
    out[i] = (take.samples[a] * (1 - frac) + take.samples[b] * frac) * gain;
  }
  return out;
}
