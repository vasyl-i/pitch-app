/**
 * Test stand-in for the PitchNative module (modules/pitch-native): the same
 * pipeline as pitch_core.c — FIR decimation with a carried tail, a sliding
 * 512-sample window over a 1024-sample history, YIN, and the voice gate in the same call — built from the
 * TypeScript twins (benchmark/decimate.ts, lib/yin.ts, lib/signal.ts).
 */
import { ENGINE_DECIMATION, ENGINE_FIR_TAPS } from '../../src/features/pitch-detection/benchmark/decimate';
import { GATED_WINDOW, yinPitch } from '../../src/features/pitch-detection/lib/yin';
import { createVoiceGate, type VoiceGate } from '../../src/features/pitch-detection/lib/signal';

const WINDOW = 512;
/** the native history (PC_HISTORY): YIN reads its newest WINDOW samples */
const HISTORY = GATED_WINDOW;
const CLIP = 0.985;
const N_TAPS = ENGINE_FIR_TAPS.length;

interface Processor { carry: Float32Array; window: Float32Array; filled: number; occluded: boolean }

const processors = new Map<number, Processor>();
const gates = new Map<number, VoiceGate>();
let nextId = 1;

const newProcessor = (): Processor => ({ carry: new Float32Array(0), window: new Float32Array(HISTORY), filled: 0, occluded: false });

function process(p: Processor, samples: ArrayLike<number>, sampleRate: number) {
  let clipped = false;
  for (let i = 0; i < samples.length; i++) if (samples[i] >= CLIP || samples[i] <= -CLIP) { clipped = true; break; }
  const raw = new Float32Array(p.carry.length + samples.length);
  raw.set(p.carry);
  for (let i = 0; i < samples.length; i++) raw[p.carry.length + i] = samples[i];
  const decLen = Math.max(0, Math.floor((raw.length - N_TAPS) / ENGINE_DECIMATION));
  const dec = new Float32Array(decLen);
  for (let i = 0; i < decLen; i++) {
    let acc = 0;
    for (let k = 0; k < N_TAPS; k++) acc += ENGINE_FIR_TAPS[k] * raw[i * ENGINE_DECIMATION + k];
    dec[i] = acc;
  }
  const consumed = decLen * ENGINE_DECIMATION;
  p.carry = raw.slice(consumed, consumed + Math.min(raw.length - consumed, N_TAPS - 1));
  if (decLen >= HISTORY) {
    p.window.set(dec.subarray(decLen - HISTORY));
    p.filled = HISTORY;
  } else if (decLen > 0) {
    p.window.copyWithin(0, decLen);
    p.window.set(dec, HISTORY - decLen);
    p.filled = Math.min(HISTORY, p.filled + decLen);
  }
  if (p.filled < WINDOW) return null;
  const r = yinPitch(p.window.subarray(HISTORY - WINDOW), sampleRate / ENGINE_DECIMATION, {
    occluded: p.occluded,
    ...(p.filled >= HISTORY && { history: p.window }),
  });
  return { frequency: r.frequency, rms: r.rms, clarity: r.clarity, clipped };
}

export const pitchNative = {
  createProcessor(): number {
    processors.set(nextId, newProcessor());
    return nextId++;
  },
  resetProcessor(id: number) {
    const p = processors.get(id);
    if (p) Object.assign(p, newProcessor(), { occluded: p.occluded });
  },
  setOccluded(id: number, occluded: boolean) {
    const p = processors.get(id);
    if (p) p.occluded = occluded;
  },
  destroyProcessor(id: number) {
    processors.delete(id);
  },
  processFrame(id: number, samples: number[], sampleRate: number) {
    const p = processors.get(id);
    const r = p && process(p, samples, sampleRate);
    return r ? { ...r, frequency: r.frequency ?? undefined } : null;
  },
  processSamples(id: number, samples: Float32Array, sampleRate: number, out: Float32Array, gateId: number, nowMs: number, confirm: boolean): boolean {
    const p = processors.get(id);
    const r = p && process(p, samples, sampleRate);
    if (!r) return false;
    let voiced = false;
    const gate = gateId ? gates.get(gateId) : undefined;
    if (gate) {
      const midi = r.frequency ? 69 + 12 * Math.log2(r.frequency / 440) : null;
      voiced = gate.accept(r.rms, midi, nowMs) && midi !== null;
      if (voiced && confirm) gate.confirm(midi!, nowMs);
    }
    out[0] = r.frequency ? 1 : 0;
    out[1] = r.frequency ?? 0;
    out[2] = r.rms;
    out[3] = r.clarity;
    out[4] = r.clipped ? 1 : 0;
    out[5] = voiced ? 1 : 0;
    return true;
  },
  createVoiceGate(): number {
    gates.set(nextId, createVoiceGate());
    return nextId++;
  },
  voiceGateAccept(id: number, rms: number, midi: number, hasMidi: boolean, nowMs: number): boolean {
    return gates.get(id)?.accept(rms, hasMidi ? midi : null, nowMs) ?? false;
  },
  voiceGateConfirm(id: number, midi: number, nowMs: number) {
    gates.get(id)?.confirm(midi, nowMs);
  },
  voiceGateReset(id: number) {
    gates.get(id)?.reset();
  },
  destroyVoiceGate(id: number) {
    gates.delete(id);
  },
  outputInfo() {
    return { bluetooth: false, name: "", latencySec: 0 };
  },
};
