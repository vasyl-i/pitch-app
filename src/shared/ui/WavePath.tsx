import { useMemo } from 'react';
import { Group, Path as SkiaPath, Skia } from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

export interface WaveLayer {
  amp: number;
  freq: number;
  phaseOffset: number;
  /**
   * The wave's strokes, drawn in order: wide faint ones under a thin bright
   * one read as a glow. Never a blur: blurred strokes redrawn every frame are
   * more than a weak GPU can do.
   */
  strokes: readonly { width: number; /** applied to accentColor */ opacity: number }[];
}

/** Few layers of few points: every point is computed on the UI thread, every frame. */
export const WAVE_LAYERS: readonly WaveLayer[] = [
  // the main wave and its glow
  { amp: 1.0, freq: 1.0, phaseOffset: 0, strokes: [{ width: 11, opacity: 0.1 }, { width: 6, opacity: 0.22 }, { width: 2.5, opacity: 0.9 }] },
  // softer waves inside it
  { amp: 0.75, freq: 1.3, phaseOffset: 0.8, strokes: [{ width: 5, opacity: 0.14 }, { width: 1.2, opacity: 0.5 }] },
  { amp: 0.5, freq: 1.8, phaseOffset: 1.8, strokes: [{ width: 0.8, opacity: 0.75 }] },
  // bright core
  { amp: 0.25, freq: 2.4, phaseOffset: 2.9, strokes: [{ width: 6, opacity: 0.14 }, { width: 1.4, opacity: 0.6 }] },
];

const SEGMENTS = 48;
/** the share of half the height a full-level wave's amplitude takes */
const MAX_AMP = 0.85;
/** weight of the second sine, which keeps the wave from looking mechanical */
const SECOND = 0.3;
/** below this share of the available room the wave is drawn exactly as computed */
const KNEE = 0.7;

/**
 * Soft limit: untouched up to KNEE·limit, then eased so it approaches `limit`
 * but never reaches it. Loud input flattens against the edge instead of being
 * cut off by it, and quiet/normal levels look exactly as computed.
 */
function softLimit(value: number, limit: number) {
  'worklet';
  const knee = limit * KNEE;
  if (value <= knee) return value;
  const room = limit - knee;
  return knee + room * Math.tanh((value - knee) / room);
}

/**
 * One sine layer of the waveform, rebuilt on the UI thread each frame from the
 * phase and smoothed level. Everything that doesn't move is worked out once:
 * a moving sine is sin(a)·cos(p) + cos(a)·sin(p), so a frame costs four trig
 * calls and then only multiplications, whatever the number of points.
 */
export function WavePath({
  layer,
  phase,
  smoothedRms,
  width,
  height,
  colors,
}: {
  layer: WaveLayer;
  phase: { value: number };
  smoothedRms: { value: number };
  width: number;
  height: number;
  /** one per stroke */
  colors: readonly string[];
}) {
  // how far this layer may travel from the centre line with its widest stroke still fully visible
  const widest = Math.max(...layer.strokes.map((s) => s.width));
  const limit = Math.max(height / 2 - widest / 2, 1);

  // per point: each sine's still part, shaped by the envelope that pins the ends
  const table = useMemo(() => {
    const sin1: number[] = [];
    const cos1: number[] = [];
    const sin2: number[] = [];
    const cos2: number[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const envelope = Math.sin(t * Math.PI);
      const a1 = t * Math.PI * 2 * layer.freq;
      const a2 = t * Math.PI * 3 * layer.freq;
      sin1.push(Math.sin(a1) * envelope);
      cos1.push(Math.cos(a1) * envelope);
      sin2.push(Math.sin(a2) * envelope * SECOND);
      cos2.push(Math.cos(a2) * envelope * SECOND);
    }
    return { sin1, cos1, sin2, cos2 };
  }, [layer.freq]);

  const path = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const midY = height / 2;
    // the wave's peak is 1 + SECOND times its amplitude: limit that, so no point can pass the edge
    const peak = 1 + SECOND;
    const amplitude = softLimit(smoothedRms.value * (height / 2) * MAX_AMP * layer.amp * peak, limit) / peak;
    const ph = phase.value + layer.phaseOffset;
    const c1 = Math.cos(ph) * amplitude;
    const s1 = Math.sin(ph) * amplitude;
    const c2 = Math.cos(ph * 1.3) * amplitude;
    const s2 = Math.sin(ph * 1.3) * amplitude;
    const step = width / SEGMENTS;

    // curves through the midpoints, so few points still read as a smooth wave
    p.moveTo(0, midY);
    let px = 0;
    let py = midY;
    for (let i = 1; i <= SEGMENTS; i++) {
      const x = i * step;
      const y = midY + table.sin1[i] * c1 + table.cos1[i] * s1 + table.sin2[i] * c2 + table.cos2[i] * s2;
      p.quadTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    p.lineTo(px, py);
    return p;
  }, [table, height, width, limit, layer]);

  return (
    <Group>
      {layer.strokes.map((s, i) => (
        <SkiaPath key={i} path={path} color={colors[i]} style="stroke" strokeWidth={s.width} strokeCap="round" strokeJoin="round" />
      ))}
    </Group>
  );
}
