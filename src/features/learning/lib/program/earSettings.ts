/**
 * Which difficulty an ear drill runs at for each level. Drills whose
 * difficulty ids are not levels (pitch memory's hold times, odd-one-out's
 * content types) get an explicit choice; any other drill, including one added
 * later, maps by position: a newbie gets its easiest form, a headliner its
 * hardest, a rising star the one in between.
 */
import type { Activity } from '../../model/types';
import type { SingingLevel } from '../level';

/** per drill and level: the ids to rotate through by program day */
const EXPLICIT: Partial<Record<string, Record<SingingLevel, readonly string[]>>> = {
  // 3–4 notes until headliner; 5–8 note phrases are for headliners only
  'melody-echo': { newbie: ['intermediate'], 'rising-star': ['intermediate'], headliner: ['advanced'] },
  // hold the note 5 s, 10 s, then 10 or 20 s
  'pitch-memory': { newbie: ['easy'], 'rising-star': ['medium'], headliner: ['medium', 'hard'] },
  // content types rather than levels: intervals are the gentlest
  'odd-one-out': { newbie: ['intervals'], 'rising-star': ['intervals', 'chords'], headliner: ['chords', 'scales'] },
};

const LEVEL_POSITION: Record<SingingLevel, number> = { newbie: 0, 'rising-star': 0.5, headliner: 1 };

/** the difficulty id `drill` runs at for `level` on program day `day`; undefined for a one-form drill */
export function earDifficultyFor(drill: Activity, level: SingingLevel, day: number): string | undefined {
  const tiers = drill.difficulties;
  if (!tiers?.length) return undefined;
  const explicit = EXPLICIT[drill.id]?.[level]?.filter((id) => tiers.includes(id));
  if (explicit?.length) return explicit[day % explicit.length];
  return tiers[Math.round(LEVEL_POSITION[level] * (tiers.length - 1))];
}
