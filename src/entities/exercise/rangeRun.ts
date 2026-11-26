/**
 * A range run: one long, continuous piano-roll exercise built from a scale or
 * arpeggio. The pattern is sung in successive keys a semitone apart, climbing
 * from the bottom of the singer's comfortable range to the top and back down,
 * as a single phrase (the daily lesson's finale). Pure functions.
 *
 * The keys come from `keyLadder`, so a run never leaves the training range: a
 * narrow range simply gets fewer keys, it is never pushed past its top.
 */
import { t } from '@/shared/i18n';
import type { PitchRange } from '@/shared/lib/music';
import { keyLadder } from './transpose';
import type { Exercise, TargetNote } from './types';

/** range-run ids are the base exercise id behind this prefix */
export const RANGE_RUN_PREFIX = 'range-run-';

/** where a run starts and how many keys it climbs through before turning back */
export interface RangeRunShape {
  /** semitones the first (lowest) key is shifted from the authored key */
  startShift: number;
  /** keys on the way up, the top one included; the way down retraces them */
  keys: number;
}

/** the shape used when nothing better is known (a library or history lookup) */
export const DEFAULT_RANGE_RUN_SHAPE: RangeRunShape = { startShift: 0, keys: 3 };

/** a run needs a pattern that keeps its tonality in every key */
export function canRangeRun(e: Pick<Exercise, 'pattern'>): boolean {
  return e.pattern === 'scale' || e.pattern === 'arpeggio';
}

export function rangeRunId(baseId: string): string {
  return RANGE_RUN_PREFIX + baseId;
}

/** the base exercise id of a range-run id, or null for any other id */
export function rangeRunBaseId(id: string): string | null {
  return id.startsWith(RANGE_RUN_PREFIX) ? id.slice(RANGE_RUN_PREFIX.length) : null;
}

/**
 * The run's key shifts in singing order: up from `startShift` through `keys`
 * keys, then back down to the start (the top key is sung once).
 */
export function rangeRunShifts({ startShift, keys }: RangeRunShape): number[] {
  const count = Math.max(1, Math.floor(keys));
  const up = Array.from({ length: count }, (_, i) => startShift + i);
  const down = up.slice(0, -1).reverse();
  return [...up, ...down];
}

/** The shape that fits `range`: at most `maxKeys` keys, centred in the room the range leaves. */
export function planRangeRun(base: Exercise, range: PitchRange | null, maxKeys: number): RangeRunShape {
  const ladder = keyLadder(base, range, maxKeys);
  return { startShift: ladder[0], keys: ladder.length };
}

function phraseEnd(notes: readonly TargetNote[]): number {
  return notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);
}

/** beats between two keys, all of them filled by the preview of the next key's first note */
const PREVIEW_BEATS = 2;

function previewSec(base: Exercise): number {
  return (PREVIEW_BEATS * 60) / base.bpm;
}

/** Each key's shift and where its pass starts: one after another, the preview's length between. */
function passes(base: Exercise, shape: RangeRunShape): { shift: number; offset: number }[] {
  const strideSec = phraseEnd(base.notes) + previewSec(base);
  return rangeRunShifts(shape).map((shift, pass) => ({ shift, offset: pass * strideSec }));
}

/** The run's notes: the pattern once per key, `PREVIEW_BEATS` of rest between keys. */
export function rangeRunNotes(base: Exercise, shape: RangeRunShape): TargetNote[] {
  return passes(base, shape).flatMap(({ shift, offset }) =>
    base.notes.map((n) => ({ ...n, midi: n.midi + shift, start: n.start + offset })),
  );
}

/**
 * The next key's first note, sounded through the rest before it, as a
 * teacher would at the piano. The first key has no rest before it, so none.
 */
export function rangeRunPreviews(base: Exercise, shape: RangeRunShape): TargetNote[] {
  const first = base.notes[0];
  if (!first) return [];
  const duration = previewSec(base);
  return passes(base, shape)
    .slice(1)
    .map(({ shift, offset }) => ({ midi: first.midi + shift, start: offset + first.start - duration, duration }));
}

/** everything the guide sounds: the notes to sing and the previews between them */
export function soundedNotes({ notes, previewNotes }: Pick<Exercise, 'notes' | 'previewNotes'>): TargetNote[] {
  return previewNotes?.length ? [...notes, ...previewNotes].sort((a, b) => a.start - b.start) : notes;
}

/** The run as an exercise of its own, sung once straight through. */
export function buildRangeRun(base: Exercise, shape: RangeRunShape = DEFAULT_RANGE_RUN_SHAPE): Exercise {
  const { fullNotes: _ignored, ...rest } = base;
  return {
    ...rest,
    id: rangeRunId(base.id),
    title: t('exercise.rangeRun.title', { title: base.title }),
    source: t('exercise.rangeRun.source'),
    notes: rangeRunNotes(base, shape),
    previewNotes: rangeRunPreviews(base, shape),
    // the first key is enough to hear how it goes: the rest is the same, moved
    demoNoteCount: base.notes.length,
  };
}

/** what the listen step sounds: the section heard first, or everything */
export function demoNotes(exercise: Pick<Exercise, 'notes' | 'previewNotes' | 'demoNoteCount'>): TargetNote[] {
  return exercise.demoNoteCount === undefined ? soundedNotes(exercise) : exercise.notes.slice(0, exercise.demoNoteCount);
}

/** phrase seconds the listen step lasts */
export function demoSeconds(exercise: Pick<Exercise, 'notes' | 'previewNotes' | 'demoNoteCount'>): number {
  return phraseEnd(demoNotes(exercise));
}

/** seconds the run's phrase lasts */
export function rangeRunSeconds(base: Exercise, shape: RangeRunShape): number {
  return phraseEnd(rangeRunNotes(base, shape));
}
