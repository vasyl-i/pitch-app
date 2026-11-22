/**
 * The singer's clean range: the lowest and highest notes they have sung in
 * tune, and how that has grown.
 *
 * "In tune" is a note graded perfect at least `MIN_CLEAN_HITS` times, so one
 * lucky frame at the edge of the voice does not move the range. Only sessions
 * that recorded true MIDI pitches count (`notesByMidi`); ear-training rounds
 * store a pitch class and would invent a register.
 *
 * Built from the stored session list, which is capped, so this is the range
 * over recent practice rather than a lifetime record.
 */
import type { SessionRecord } from '../model/progressStore';

/** perfect verdicts on a note before it counts as part of the range */
export const MIN_CLEAN_HITS = 2;
/** how far back the "before" range ends, for measuring growth */
export const RANGE_GROWTH_DAYS = 30;

const DAY_MS = 86_400_000;

export interface CleanRange {
  lowMidi: number;
  highMidi: number;
}

export interface RangeGrowth {
  /** the range over every stored session */
  now: CleanRange;
  /** semitones gained at the top since `RANGE_GROWTH_DAYS` ago; null without earlier data */
  higherBy: number | null;
  /** semitones gained at the bottom; null without earlier data */
  lowerBy: number | null;
}

type RangeSession = Pick<SessionRecord, 'at' | 'notesByMidi'>;

/** the clean range over `sessions`, or null when no note qualifies */
export function cleanRange(sessions: readonly RangeSession[]): CleanRange | null {
  const hits = new Map<number, number>();
  for (const session of sessions) {
    for (const [midi, tally] of Object.entries(session.notesByMidi ?? {})) {
      if (tally.perfect > 0) hits.set(Number(midi), (hits.get(Number(midi)) ?? 0) + tally.perfect);
    }
  }
  let low = Infinity;
  let high = -Infinity;
  for (const [midi, count] of hits) {
    if (count < MIN_CLEAN_HITS) continue;
    if (midi < low) low = midi;
    if (midi > high) high = midi;
  }
  return Number.isFinite(low) ? { lowMidi: low, highMidi: high } : null;
}

/** today's clean range and how it compares with the range as it stood a month ago */
export function rangeGrowth(sessions: readonly RangeSession[], now = Date.now()): RangeGrowth | null {
  const current = cleanRange(sessions);
  if (!current) return null;
  const before = cleanRange(sessions.filter((s) => s.at < now - RANGE_GROWTH_DAYS * DAY_MS));
  return {
    now: current,
    higherBy: before ? Math.max(0, current.highMidi - before.highMidi) : null,
    lowerBy: before ? Math.max(0, before.lowMidi - current.lowMidi) : null,
  };
}
