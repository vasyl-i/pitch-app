/**
 * The daily program's fixed shape, shaped like a voice lesson: warm the voice
 * up, steady the breath, do the technique work, rest the voice with ear
 * training, and finish with a song or a long run through the range. A
 * cool-down is offered after the finale but is not part of the plan.
 *
 * Every knob the program has lives here. Pure: no stores, no React.
 */
import type { Difficulty } from '../../../../entities/exercise/types';
import type { DailyMinutes, FinaleMode } from '../../model/types';
import type { SingingLevel } from '../level';

export type ProgramTier = 'free' | 'premium';

/** the places of a program day, in lesson order */
export type ProgramSlot = 'warmUp' | 'breath' | 'technique' | 'ear' | 'finale';

/** how many exercises each place holds, per tier (Premium gets a second technique exercise) */
export const PROGRAM_TEMPLATE: Record<ProgramTier, readonly { slot: ProgramSlot; count: number }[]> = {
  free: [
    { slot: 'warmUp', count: 2 },
    { slot: 'breath', count: 1 },
    { slot: 'technique', count: 1 },
    { slot: 'ear', count: 2 },
    { slot: 'finale', count: 1 },
  ],
  premium: [
    { slot: 'warmUp', count: 2 },
    { slot: 'breath', count: 1 },
    { slot: 'technique', count: 2 },
    { slot: 'ear', count: 2 },
    { slot: 'finale', count: 1 },
  ],
};

/**
 * Minutes a program day aims for. The template fixes how many exercises a day
 * has; these only decide how many rounds and keys each one gets. Premium runs
 * a little longer for its second technique exercise. First estimates, to be
 * checked against real sessions.
 */
export const LEVEL_SESSION_MINUTES: Record<SingingLevel, Record<ProgramTier, DailyMinutes>> = {
  newbie: { free: 8, premium: 10 },
  'rising-star': { free: 10, premium: 12 },
  headliner: { free: 12, premium: 15 },
};

/** the exercise difficulties each level sings, easiest first */
export const LEVEL_DIFFICULTIES: Record<SingingLevel, readonly Difficulty[]> = {
  newbie: ['easy'],
  'rising-star': ['easy', 'medium'],
  headliner: ['easy', 'medium', 'hard'],
};

/**
 * A slot whose level-filtered pool is smaller than this widens to the next
 * difficulty. Two is enough to alternate day to day (breath work for newbies
 * has exactly two easy exercises), and keeps a newbie on easy material.
 */
export const MIN_SLOT_POOL = 2;

/** most keys a range run climbs through before turning back, by level */
export const RANGE_RUN_MAX_KEYS: Record<SingingLevel, number> = {
  newbie: 3,
  'rising-star': 4,
  headliner: 5,
};

/**
 * Days in one program cycle. Rotation restarts each cycle (with a new
 * shuffle), so a cycle never repeats the previous one exactly.
 */
export const PROGRAM_CYCLE_DAYS = 30;

/** categories that need a safety gate: advanced singers only, never two days running */
export const GATED_CATEGORIES: ReadonlySet<string> = new Set(['belt']);

/**
 * Which finale a day ends with. A newbie always finishes with a short song;
 * from rising star on, range runs and whole songs take turns.
 */
export function finaleModeFor(level: SingingLevel, day: number): FinaleMode {
  if (level === 'newbie') return 'song';
  return day % 2 === 0 ? 'range-run' : 'whole-song';
}

/** the minutes a singer's day aims for; before a level is known, a newbie's */
export function sessionMinutes(level: SingingLevel | null, tier: ProgramTier): DailyMinutes {
  return LEVEL_SESSION_MINUTES[level ?? 'newbie'][tier];
}
