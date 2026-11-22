/**
 * The singer's level and the first practice day that measures it.
 *
 * Every new singer starts with the same short first day (`FIRST_DAY_EXERCISES`).
 * Someone who said they are not sure of their level gets it from how that day
 * went (`levelForScore`); everyone gets a weekly plan fitted to their level
 * once the day is done (see `planVariedWeek`'s `level`).
 *
 * Pure: no stores, no React (runs under plain `node --test`).
 */
import type { DailyMinutes, ExperienceLevel, WeeklyExerciseEntry } from '../model/types';

/** the three levels, easiest first */
export type SingingLevel = 'newbie' | 'rising-star' | 'headliner';

/** what the singer answered: a level, or "I'm not sure" (measure it on the first day) */
export type LevelChoice = SingingLevel | 'unsure';

export const SINGING_LEVELS: readonly SingingLevel[] = ['newbie', 'rising-star', 'headliner'];

/** the first practice day, in order: warm up, sustain, leap, scale, cool down */
export const FIRST_DAY_EXERCISES: readonly string[] = [
  'lip-trill-five',
  'cool-down-hum',
  'vowel-chain',
  'octave-jump',
  'major-pentatonic-scale',
];

export const FIRST_DAY_ENTRIES: readonly WeeklyExerciseEntry[] = FIRST_DAY_EXERCISES.map((activityId) => ({
  activityId,
  kind: 'melody' as const,
}));

/** below this total score (0–100) the singer is a newbie */
export const RISING_STAR_SCORE = 60;
/** at or above this, a headliner */
export const HEADLINER_SCORE = 85;

/** the level a first day's total score (0–100) shows */
export function levelForScore(score: number): SingingLevel {
  if (score >= HEADLINER_SCORE) return 'headliner';
  if (score >= RISING_STAR_SCORE) return 'rising-star';
  return 'newbie';
}

/**
 * The first day's total: the mean of each exercise's latest score. Exercises
 * with no score (skipped) are left out; none at all reads as a newbie's 0.
 */
export function firstDayScore(scores: readonly number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}

/** the `experience` preference a level stands for (what the lesson generators read) */
export const LEVEL_EXPERIENCE: Record<SingingLevel, ExperienceLevel> = {
  newbie: 'complete-beginner',
  'rising-star': 'intermediate',
  headliner: 'advanced',
};

/**
 * How long a practice day is, by level: a few minutes for a newcomer, a
 * little longer as the exercises get harder. A first estimate, to be tuned.
 */
export const LEVEL_DAILY_MINUTES: Record<SingingLevel, DailyMinutes> = {
  newbie: 5,
  'rising-star': 6,
  headliner: 8,
};

/**
 * Which core exercises suit a level, by intrinsic challenge (0–1; easy melodies
 * sit at 0.2, medium 0.4, hard 0.6, advanced categories 0.5–0.8). Warm-ups
 * and cool-downs are easy for everyone and are not filtered.
 */
export const LEVEL_CHALLENGE: Record<SingingLevel, { min: number; max: number }> = {
  newbie: { min: 0, max: 0.45 },
  'rising-star': { min: 0.2, max: 0.65 },
  headliner: { min: 0.4, max: 1 },
};
