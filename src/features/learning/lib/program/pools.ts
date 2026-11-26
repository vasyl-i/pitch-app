/**
 * What may fill each place of a program day, read from the catalog's own
 * metadata (category, difficulty, pattern, tier), so a new exercise joins the
 * right slot without any change here:
 *
 * - `sovt` (lip trills, humming) warms up, `sustain` is breath work,
 *   `cooldown` closes, `melody` songs are finales, everything else sung is
 *   technique. An exercise's own `slot` overrides its category.
 * - Level decides the difficulties (see `LEVEL_DIFFICULTIES`); a pool too
 *   small to rotate widens one difficulty at a time, never across tiers.
 * - Range runs are built from any scale or arpeggio the singer may sing.
 *
 * Pure: no stores, no React.
 */
import { categoryMeta } from '../../../../entities/exercise/categories';
import { melodyById } from '../../../../entities/exercise/library';
import { canRangeRun } from '../../../../entities/exercise/rangeRun';
import type { Difficulty, Exercise, ExerciseSlot } from '../../../../entities/exercise/types';
import type { Activity } from '../../model/types';
import { catalogForTier } from '../catalog';
import type { SingingLevel } from '../level';
import { GATED_CATEGORIES, LEVEL_DIFFICULTIES, MIN_SLOT_POOL, type ProgramTier } from './template';

const ALL_DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

/** a sung exercise's place in the lesson; `song` for a tune (finale material) */
export function programSlotOf(e: Exercise): ExerciseSlot | 'song' {
  if (e.slot) return e.slot;
  if (e.category === 'melody') return 'song';
  const role = categoryMeta(e.category).lessonRole;
  if (role === 'warmup') return 'warmUp';
  if (role === 'cooldown') return 'cooldown';
  if (e.category === 'sustain') return 'breath';
  return 'technique';
}

export interface PoolContext {
  tier: ProgramTier;
  level: SingingLevel;
}

export interface SungEntry {
  activity: Activity;
  exercise: Exercise;
}

/** the tier's sung activities with their exercises (ids that don't resolve are left out) */
function sung(tier: ProgramTier): SungEntry[] {
  return catalogForTier(tier).flatMap((activity) => {
    if (activity.kind !== 'melody') return [];
    const exercise = melodyById(activity.id);
    return exercise ? [{ activity, exercise }] : [];
  });
}

/**
 * The entries whose difficulty suits `level`, widened one difficulty at a time
 * (harder first, then easier) until at least `MIN_SLOT_POOL` remain or nothing
 * is left to add.
 */
function byLevel(entries: SungEntry[], level: SingingLevel): SungEntry[] {
  const allowed = new Set<Difficulty>(LEVEL_DIFFICULTIES[level]);
  const pick = () => entries.filter((e) => allowed.has(e.exercise.difficulty));
  let pool = pick();
  const lowest = ALL_DIFFICULTIES.indexOf(LEVEL_DIFFICULTIES[level][0]);
  const highest = ALL_DIFFICULTIES.indexOf(LEVEL_DIFFICULTIES[level][LEVEL_DIFFICULTIES[level].length - 1]);
  const widenings = [
    ...ALL_DIFFICULTIES.slice(highest + 1),
    ...ALL_DIFFICULTIES.slice(0, Math.max(0, lowest)).reverse(),
  ];
  for (const next of widenings) {
    if (pool.length >= MIN_SLOT_POOL) break;
    allowed.add(next);
    pool = pick();
  }
  return pool;
}

/** gated categories (belt) only for headliners */
function gateFor(level: SingingLevel) {
  return (e: SungEntry) => level === 'headliner' || !GATED_CATEGORIES.has(e.exercise.category);
}

export function isGated(e: Exercise): boolean {
  return GATED_CATEGORIES.has(e.category);
}

export interface ProgramPools {
  warmUp: Activity[];
  breath: Activity[];
  technique: Activity[];
  /** technique that only Premium opens: a Premium day always has one */
  premiumTechnique: Activity[];
  ear: Activity[];
  /** short songs (their lesson excerpt) */
  songs: Activity[];
  /** songs that have a whole version longer than the excerpt */
  wholeSongs: Activity[];
  /** scales and arpeggios a range run can be built from */
  rangeRunBases: SungEntry[];
  cooldown: Activity[];
}

export function programPools({ tier, level }: PoolContext): ProgramPools {
  const all = sung(tier);
  const inSlot = (slot: ExerciseSlot | 'song') => all.filter((e) => programSlotOf(e.exercise) === slot);
  const activities = (entries: SungEntry[]) => entries.map((e) => e.activity);
  const gate = gateFor(level);

  // warm-ups and cool-downs stay easy for everyone
  const warmUp = byLevel(inSlot('warmUp'), 'newbie');
  const technique = byLevel(inSlot('technique').filter(gate), level);
  const songs = byLevel(inSlot('song'), level);
  return {
    warmUp: activities(warmUp),
    breath: activities(byLevel(inSlot('breath'), level)),
    technique: activities(technique),
    premiumTechnique: tier === 'premium' ? activities(technique.filter((e) => e.activity.tier === 'premium')) : [],
    ear: catalogForTier(tier).filter((a) => a.kind === 'ear'),
    songs: activities(songs),
    wholeSongs: activities(byLevel(inSlot('song').filter((e) => !!e.exercise.fullNotes), level)),
    rangeRunBases: byLevel(all.filter((e) => programSlotOf(e.exercise) === 'technique' && canRangeRun(e.exercise)).filter(gate), level),
    cooldown: activities(inSlot('cooldown')),
  };
}
