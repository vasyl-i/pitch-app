/**
 * Music-theory content for ear training: chord formulas, interval names,
 * and generated melodic material. Pure and dependency-free apart from the
 * shared music helpers — everything here is deterministic given its inputs
 * except where it explicitly takes randomness.
 *
 * All generated content is original (random diatonic material), never quoted
 * from recordings — see the product's content policy.
 */
import { pitchClassName } from '@/shared/lib/music';
import { t } from '@/shared/i18n';
import type { ParseKeys } from 'i18next';

/* ------------------------------------------------------------------ *
 * Chords                                                              *
 * ------------------------------------------------------------------ */

export type ChordTypeId = 'maj' | 'min' | 'aug' | 'dim' | 'dom7' | 'maj7' | 'min7';

export interface ChordType {
  id: ChordTypeId;
  label: string;
  /** semitones above the root, root included */
  intervals: number[];
}

// `label` is a getter so it always reads the current language
const chordType = (id: ChordTypeId, labelKey: ParseKeys, intervals: number[]): ChordType => ({
  id,
  get label() {
    return t(labelKey);
  },
  intervals,
});

export const CHORD_TYPES: Record<ChordTypeId, ChordType> = {
  maj: chordType('maj', 'earTraining.chords.maj', [0, 4, 7]),
  min: chordType('min', 'earTraining.chords.min', [0, 3, 7]),
  aug: chordType('aug', 'earTraining.chords.aug', [0, 4, 8]),
  dim: chordType('dim', 'earTraining.chords.dim', [0, 3, 6]),
  dom7: chordType('dom7', 'earTraining.chords.dom7', [0, 4, 7, 10]),
  maj7: chordType('maj7', 'earTraining.chords.maj7', [0, 4, 7, 11]),
  min7: chordType('min7', 'earTraining.chords.min7', [0, 3, 7, 10]),
};

/** Chord-member name for a result row, e.g. "root", "third", "seventh". */
export function chordDegreeName(semitonesAboveRoot: number): string {
  switch (semitonesAboveRoot) {
    case 0:
      return t('earTraining.degrees.root');
    case 3:
    case 4:
      return t('earTraining.degrees.third');
    case 6:
    case 7:
    case 8:
      return t('earTraining.degrees.fifth');
    default:
      return t('earTraining.degrees.seventh');
  }
}

export function chordMidis(rootMidi: number, type: ChordTypeId): number[] {
  return CHORD_TYPES[type].intervals.map((i) => rootMidi + i);
}

/* ------------------------------------------------------------------ *
 * Intervals                                                           *
 * ------------------------------------------------------------------ */

export interface IntervalSpec {
  semitones: number;
  label: string;
}

const INTERVAL_KEYS: [number, ParseKeys][] = [
  [1, 'earTraining.intervals.m2'],
  [2, 'earTraining.intervals.M2'],
  [3, 'earTraining.intervals.m3'],
  [4, 'earTraining.intervals.M3'],
  [5, 'earTraining.intervals.P4'],
  [6, 'earTraining.intervals.tritone'],
  [7, 'earTraining.intervals.P5'],
  [8, 'earTraining.intervals.m6'],
  [9, 'earTraining.intervals.M6'],
  [10, 'earTraining.intervals.m7'],
  [11, 'earTraining.intervals.M7'],
  [12, 'earTraining.intervals.octave'],
];

export const INTERVALS: IntervalSpec[] = INTERVAL_KEYS.map(([semitones, key]) => ({
  semitones,
  get label() {
    return t(key);
  },
}));

export function intervalLabel(semitones: number): string {
  return INTERVALS.find((i) => i.semitones === Math.abs(semitones))?.label ?? t('vocalRange.semitones', { count: semitones });
}

/* ------------------------------------------------------------------ *
 * Random helpers                                                      *
 * ------------------------------------------------------------------ */

export function randomInt(lo: number, hi: number): number {
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Random midi inside the range whose pitch class differs from `avoidPc`, so
 * back-to-back rounds never repeat the same answer. Falls back to any midi
 * when the range is a single pitch class wide.
 */
export function randomMidiAvoiding(low: number, high: number, avoidPc?: number): number {
  let midi = randomInt(low, high);
  if (avoidPc !== undefined && midi % 12 === avoidPc && high > low) {
    const shifted = midi + randomInt(1, Math.min(6, high - low));
    midi = shifted > high ? low + ((shifted - low) % (high - low)) : shifted;
    if (midi % 12 === avoidPc) midi = midi < high ? midi + 1 : low;
  }
  return midi;
}

/* ------------------------------------------------------------------ *
 * Melodies                                                            *
 * ------------------------------------------------------------------ */

export interface MelodyNote {
  midi: number;
  /** melody-relative start, seconds */
  start: number;
  /** seconds */
  duration: number;
}

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

/** step lengths melodies are built from; mostly even, some long notes */
const SHORT_BEAT = 0.45;
const LONG_BEAT = 0.9;

/** semitones above the tonic of a scale-degree index (7 = the octave) */
const degreeStep = (d: number) => (d === 7 ? 12 : MAJOR_SCALE[d]);

/** chord tones of the tonic triad, as scale-degree indices (0 = tonic, 7 = octave) */
const TONIC_TRIAD = new Set([0, 2, 4, 7]);

/**
 * One phrase's scale-degree line (0 = tonic … 7 = octave), shaped like a
 * tune rather than a random walk:
 *
 * - starts on a tonic-triad note (do, mi or sol) and ends on the tonic,
 *   reached by step (re → do, or ti → high do), so every phrase resolves
 * - moves mostly by step; a leap is only a third, only onto a triad note,
 *   and is followed by a step back the other way
 * - never runs more than three moves in one direction
 *
 * Built by rejection sampling: random lines that break the ending rule are
 * thrown away, so every rule above holds for every phrase returned.
 */
export function melodyDegrees(noteCount: number, maxDegree: number): number[] {
  const top = Math.max(4, Math.min(7, maxDegree));
  for (let attempt = 0; attempt < 400; attempt++) {
    const endHigh = top >= 7 && Math.random() < 0.25;
    const end = endHigh ? 7 : 0;
    const approach = endHigh ? 6 : 1;
    const line = [pick([0, 2, 4])];
    let lastMove = 0;
    let run = 0;
    let ok = true;
    while (line.length < noteCount - 1) {
      const cur = line[line.length - 1];
      const afterLeap = Math.abs(lastMove) === 2;
      const options: number[] = [];
      for (const move of [-2, -1, 0, 1, 2]) {
        const next = cur + move;
        if (next < 0 || next > top) continue;
        if (move === 0 && (lastMove === 0 || noteCount < 5)) continue; // at most one repeat, and none in short phrases
        if (Math.abs(move) === 2 && (afterLeap || !TONIC_TRIAD.has(next))) continue;
        if (afterLeap && Math.sign(move) !== -Math.sign(lastMove)) continue; // step back after a leap
        if (move !== 0 && Math.sign(move) === Math.sign(lastMove) && run >= 3) continue;
        // steps are four times as likely as leaps or a repeat
        const weight = Math.abs(move) === 1 ? 4 : 1;
        for (let w = 0; w < weight; w++) options.push(move);
      }
      if (options.length === 0) {
        ok = false;
        break;
      }
      const move = pick(options);
      run = move !== 0 && Math.sign(move) === Math.sign(lastMove) ? run + 1 : 1;
      lastMove = move;
      line.push(cur + move);
    }
    // a 2-note phrase has no room to approach; otherwise the last walked note must lead home by step
    if (!ok || (noteCount > 2 && line[line.length - 1] !== approach)) continue;
    line.push(end);
    return line.slice(0, noteCount);
  }
  // practically unreachable; a plain, singable fallback
  return [2, 1, 0, 1, 2, 3, 1, 0].slice(-noteCount);
}

/**
 * Original short melody in one major key, fitted inside the singer's range.
 * See `melodyDegrees` for the shape; the rhythm is even, with a long final
 * note and, in longer phrases, a long note halfway as a breath point.
 */
export function generateMelody(noteCount: number, range: { low: number; high: number }): MelodyNote[] {
  // tonic to octave if the range allows it, else tonic to sol at least
  const span = range.high - range.low >= 12 ? 12 : 7;
  const tonic = randomInt(range.low, Math.max(range.low, range.high - span));
  let maxDegree = 0;
  while (maxDegree < 7 && tonic + degreeStep(maxDegree + 1) <= range.high) maxDegree++;
  const degrees = melodyDegrees(noteCount, maxDegree);

  const breath = noteCount >= 6 ? Math.floor(noteCount / 2) - 1 : -1;
  const notes: MelodyNote[] = [];
  let t = 0;
  degrees.forEach((d, i) => {
    const duration = i === noteCount - 1 || i === breath ? LONG_BEAT : SHORT_BEAT;
    notes.push({ midi: tonic + degreeStep(d), start: t, duration });
    t += duration + 0.06; // small articulation gap
  });
  return notes;
}

/**
 * Degree patterns for "finish the melody": every pattern implies a strong
 * resolution, and the hidden final note is always the tonic — one clearly
 * correct answer, which is what makes the exercise fair to grade.
 * Degrees are 1-based major-scale degrees; 0 means the leading tone below.
 */
const FINISH_PATTERNS: number[][] = [
  [5, 4, 3, 2, 1],
  [1, 2, 3, 2, 1],
  [3, 2, 1, 0, 1],
  [1, 3, 5, 2, 1],
  [5, 6, 5, 2, 1],
];

export interface FinishMelody {
  /** the notes that are played (final note omitted) */
  played: MelodyNote[];
  /** the full melody including the hidden final note */
  full: MelodyNote[];
  /** midi of the hidden final note */
  answerMidi: number;
}

export function generateFinishMelody(range: { low: number; high: number }): FinishMelody {
  const pattern = pick(FINISH_PATTERNS);
  // tonic placed so degree 6 and the leading tone below both fit
  const tonic = randomInt(range.low + 1, Math.max(range.low + 1, range.high - 9));
  const toMidi = (degree: number) => (degree === 0 ? tonic - 1 : tonic + MAJOR_SCALE[degree - 1]);

  const full: MelodyNote[] = [];
  let t = 0;
  for (let i = 0; i < pattern.length; i++) {
    const duration = i === pattern.length - 1 ? LONG_BEAT : SHORT_BEAT;
    full.push({ midi: toMidi(pattern[i]), start: t, duration });
    t += duration + 0.06;
  }
  return { played: full.slice(0, -1), full, answerMidi: full[full.length - 1].midi };
}

/* ------------------------------------------------------------------ *
 * Display helpers                                                     *
 * ------------------------------------------------------------------ */

/** "C", "F♯" — sharp spelling, consistent with the rest of ear training. */
export const noteName = pitchClassName;
