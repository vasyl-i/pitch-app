/**
 * The daily program: one deterministic lesson per program day, in the fixed
 * shape of `PROGRAM_TEMPLATE`, filled from the slot pools for the singer's
 * level and tier.
 *
 * Determinism: the same input always gives the same day, on every device,
 * without storing the plan. Variety: each pool is a least-recently-used
 * rotation over a seeded shuffle, so a cycle works through everything before
 * repeating, nothing repeats within a day, and yesterday's picks are avoided
 * while the pool allows. Rotation state is rebuilt by replaying the cycle
 * from its first day (cheap: a few hundred picks at most).
 *
 * Pure: no stores, no React.
 */
import {
  buildRangeRun,
  planRangeRun,
  demoSeconds,
  rangeRunSeconds,
  type RangeRunShape,
} from '../../../../entities/exercise/rangeRun';
import { melodyById, wholeSong } from '../../../../entities/exercise/library';
import { t } from '../../../../shared/i18n';
import type { PitchRange } from '../../../../shared/lib/music';
import {
  SKILL_LABELS,
  type Activity,
  type DailyLesson,
  type ImprovementGoal,
  type LessonFinale,
  type LessonStep,
  type SkillId,
} from '../../model/types';
import { fitLessonToBudget } from '../budget';
import { displayMinutes } from '../catalog';
import type { SingingLevel } from '../level';
import { hashSeed, mulberry32 } from '../seeded';
import { GOAL_SKILLS } from '../skillMap';
import { earDifficultyFor } from './earSettings';
import { isGated, programPools, type ProgramPools, type SungEntry } from './pools';
import {
  finaleModeFor,
  LEVEL_SESSION_MINUTES,
  PROGRAM_CYCLE_DAYS,
  PROGRAM_TEMPLATE,
  RANGE_RUN_MAX_KEYS,
  type ProgramTier,
} from './template';

export interface ProgramInput {
  /** stable per singer (their user id, or a device id when signed out) */
  seed: string;
  level: SingingLevel;
  tier: ProgramTier;
  goals?: readonly ImprovementGoal[];
  /** skills to train more often, weakest first (Premium's adaptive weighting) */
  weakSkills?: readonly SkillId[];
  /** the singer's training range: range runs are planned inside it */
  range: PitchRange | null;
}

/** the learning goal each onboarding improvement goal trains (as in the weekly plan) */
const IMPROVEMENT_GOAL_SKILLS = {
  'sing-in-tune': 'sing-in-tune',
  'hit-notes': 'train-ear',
  'feel-confident': 'performance',
} as const satisfies Record<ImprovementGoal, keyof typeof GOAL_SKILLS>;

/** seconds a sing-along finale adds beyond its phrase: count-in, tail, reading the result */
const SING_ALONG_OVERHEAD_SEC = 1.5 + 5 + 15;
/** around a range run's listen step: its lead-in and tail, then the "your turn" card */
const LISTEN_OVERHEAD_SEC = 2.7 + 1.6;

interface Rotation<T> {
  next(excluded: (item: T) => boolean, avoided: (item: T) => boolean): T | undefined;
}

/** least-recently-used rotation over a seeded shuffle; picks go to the back of the line */
function rotation<T>(pool: readonly T[], rand: () => number): Rotation<T> {
  const queue = [...pool];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  const take = (skip: (item: T) => boolean): T | undefined => {
    const index = queue.findIndex((item) => !skip(item));
    if (index < 0) return undefined;
    const [picked] = queue.splice(index, 1);
    queue.push(picked);
    return picked;
  };
  return {
    next: (excluded, avoided) => take((x) => excluded(x) || avoided(x)) ?? take(excluded),
  };
}

/** items training any of `skills` go into the rotation twice, so they come round about twice as often */
function weighted(pool: readonly Activity[], skills: ReadonlySet<SkillId>): Activity[] {
  if (skills.size === 0) return [...pool];
  return pool.flatMap((a) => (a.skills.some((s) => skills.has(s)) ? [a, a] : [a]));
}

interface DayPick {
  slot: string;
  activity: Activity;
  difficultyId?: string;
  reason: string;
  finale?: LessonFinale;
}

/** each slot's rotation for one cycle */
function cycleRotations(pools: ProgramPools, input: ProgramInput, cycle: number) {
  const rand = mulberry32(
    hashSeed([input.seed, input.level, input.tier, [...(input.goals ?? [])].sort().join('+'), cycle].join('|')),
  );
  const goalSkills = new Set<SkillId>((input.goals ?? []).flatMap((g) => GOAL_SKILLS[IMPROVEMENT_GOAL_SKILLS[g]]));
  const weakSkills = new Set<SkillId>(input.tier === 'premium' ? (input.weakSkills ?? []) : []);
  return {
    warmUp: rotation(pools.warmUp, rand),
    breath: rotation(pools.breath, rand),
    technique: rotation(weighted(pools.technique, goalSkills), rand),
    premiumTechnique: rotation(weighted(weighted(pools.premiumTechnique, goalSkills), weakSkills), rand),
    ear: rotation(weighted(pools.ear, goalSkills), rand),
    songs: rotation(pools.songs, rand),
    wholeSongs: rotation(pools.wholeSongs, rand),
    rangeRunBases: rotation(pools.rangeRunBases, rand),
    weakSkills,
  };
}

type Rotations = ReturnType<typeof cycleRotations>;

/** the finale for `day`: its mode's pool, falling back to whatever finale material there is */
function pickFinale(
  day: number,
  input: ProgramInput,
  rotations: Rotations,
  today: Set<string>,
  yesterday: ReadonlySet<string>,
): DayPick | undefined {
  const excluded = (id: string) => today.has(id);
  const avoided = (id: string) => yesterday.has(id);
  const mode = finaleModeFor(input.level, day);
  const order = mode === 'range-run' ? (['range-run', 'whole-song', 'song'] as const) : mode === 'whole-song' ? (['whole-song', 'range-run', 'song'] as const) : (['song'] as const);

  for (const m of order) {
    if (m === 'range-run') {
      const base = rotations.rangeRunBases.next((e) => excluded(e.activity.id), (e) => avoided(e.activity.id) || (isGated(e.exercise) && yesterdayGated(yesterday)));
      if (base) return rangeRunPick(base, input);
    } else {
      const rot = m === 'whole-song' ? rotations.wholeSongs : rotations.songs;
      const song = rot.next((a) => excluded(a.id), (a) => avoided(a.id));
      if (song) {
        return {
          slot: 'finale',
          activity: m === 'whole-song' ? wholeSongActivity(song) : song,
          reason: t(m === 'whole-song' ? 'learning.program.reasons.finaleWholeSong' : 'learning.program.reasons.finaleSong'),
          finale: { mode: m },
        };
      }
    }
  }
  return undefined;
}

const GATED_MARK = '#gated';
function yesterdayGated(yesterday: ReadonlySet<string>): boolean {
  return yesterday.has(GATED_MARK);
}

/** a whole song timed as the single sing-along it is sung as */
function wholeSongActivity(song: Activity): Activity {
  const exercise = melodyById(song.id);
  const whole = exercise ? wholeSong(exercise) : null;
  if (!whole) return song;
  const phrase = whole.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);
  const secondsPerRep = Math.round(phrase + SING_ALONG_OVERHEAD_SEC);
  return { ...song, secondsPerRep, rounds: 1, minutes: displayMinutes(secondsPerRep) };
}

function rangeRunPick(base: SungEntry, input: ProgramInput): DayPick {
  const shape: RangeRunShape = planRangeRun(base.exercise, input.range, RANGE_RUN_MAX_KEYS[input.level]);
  const run = buildRangeRun(base.exercise, shape);
  const secondsPerRep = Math.round(rangeRunSeconds(base.exercise, shape) + demoSeconds(run) + LISTEN_OVERHEAD_SEC + SING_ALONG_OVERHEAD_SEC);
  return {
    slot: 'finale',
    activity: {
      ...base.activity,
      id: run.id,
      title: run.title,
      secondsPerRep,
      rounds: 1,
      minutes: displayMinutes(secondsPerRep),
    },
    reason: t('learning.program.reasons.finaleRangeRun'),
    finale: { mode: 'range-run', shape },
  };
}

/** one day's picks, advancing the cycle's rotations */
function pickDay(day: number, input: ProgramInput, rotations: Rotations, yesterday: ReadonlySet<string>): { picks: DayPick[]; used: Set<string> } {
  const today = new Set<string>();
  const picks: DayPick[] = [];
  const excluded = (a: Activity) => today.has(a.id);
  const avoided = (a: Activity) => yesterday.has(a.id);
  const avoidedGated = (a: Activity) => avoided(a) || (yesterdayGated(yesterday) && isGatedActivity(a));
  const add = (pick: DayPick | undefined) => {
    if (!pick) return;
    today.add(pick.activity.id);
    if (isGatedActivity(pick.activity)) today.add(GATED_MARK);
    picks.push(pick);
  };

  for (const { slot, count } of PROGRAM_TEMPLATE[input.tier]) {
    for (let i = 0; i < count; i++) {
      const name = count > 1 ? `${slot}-${i + 1}` : slot;
      if (slot === 'warmUp') {
        const a = rotations.warmUp.next(excluded, avoided);
        add(a && { slot: name, activity: a, reason: t('learning.program.reasons.warmUp') });
      } else if (slot === 'breath') {
        const a = rotations.breath.next(excluded, avoided);
        add(a && { slot: name, activity: a, reason: t('learning.program.reasons.breath') });
      } else if (slot === 'technique') {
        // a Premium day's first technique exercise is always one only Premium opens
        const premiumFirst = input.tier === 'premium' && i === 0;
        const a = (premiumFirst ? rotations.premiumTechnique.next(excluded, avoidedGated) : undefined) ?? rotations.technique.next(excluded, avoidedGated);
        add(a && { slot: name, activity: a, reason: techniqueReason(a, rotations.weakSkills) });
      } else if (slot === 'ear') {
        // two different drills, never both listening-only: the second sings when the first didn't
        const firstListening = picks.some((p) => p.activity.kind === 'ear' && p.activity.listeningOnly);
        const a = rotations.ear.next((x) => excluded(x) || (firstListening && !!x.listeningOnly), avoided);
        add(
          a && {
            slot: name,
            activity: a,
            difficultyId: earDifficultyFor(a, input.level, day),
            reason: t(a.listeningOnly ? 'learning.program.reasons.earListening' : 'learning.program.reasons.ear'),
          },
        );
      } else {
        add(pickFinale(day, input, rotations, today, yesterday));
      }
    }
  }
  return { picks, used: today };
}

function isGatedActivity(a: Activity): boolean {
  const exercise = a.kind === 'melody' ? melodyById(a.id) : undefined;
  return !!exercise && isGated(exercise);
}

function techniqueReason(a: Activity, weakSkills: ReadonlySet<SkillId>): string {
  const weak = a.skills.find((s) => weakSkills.has(s));
  return weak ? t('learning.program.reasons.techniqueWeak', { skill: SKILL_LABELS[weak] }) : t('learning.program.reasons.technique');
}

/** the cycle a program day falls in, and its place in that cycle (both from 1) */
function cyclePosition(day: number) {
  const d = Math.max(1, Math.floor(day));
  return { cycle: Math.floor((d - 1) / PROGRAM_CYCLE_DAYS), inCycle: ((d - 1) % PROGRAM_CYCLE_DAYS) + 1 };
}

/** picks for consecutive program days `from`…`from + count - 1` */
function pickDays(input: ProgramInput, from: number, count: number): DayPick[][] {
  const pools = programPools(input);
  const result: DayPick[][] = [];
  let cycle = -1;
  let rotations: Rotations | null = null;
  let yesterday: ReadonlySet<string> = new Set();
  let reached = 0;
  for (let day = Math.max(1, from); day < from + count; day++) {
    const pos = cyclePosition(day);
    if (pos.cycle !== cycle || !rotations) {
      cycle = pos.cycle;
      rotations = cycleRotations(pools, input, cycle);
      yesterday = new Set();
      reached = 0;
    }
    // replay the cycle up to the day before, so rotations stand where they would have
    while (reached < pos.inCycle - 1) {
      reached++;
      yesterday = pickDay(reached, input, rotations, yesterday).used;
    }
    const { picks, used } = pickDay(pos.inCycle, input, rotations, yesterday);
    reached = pos.inCycle;
    yesterday = used;
    result.push(picks);
  }
  return result;
}

/**
 * Fit a day's picks to the level's minutes: the finale keeps its own length,
 * the rest share what is left (see `fitLessonToBudget`).
 */
function toLesson(dayKey: string, picks: DayPick[], input: ProgramInput): DailyLesson {
  const steps: LessonStep[] = picks.map((p) => ({
    slot: p.slot,
    activity: p.activity,
    difficultyId: p.difficultyId,
    reason: p.reason,
    estMinutes: p.activity.minutes,
    ...(p.finale && { finale: p.finale }),
  }));
  const finale = steps.filter((s) => s.finale);
  const rest = steps.filter((s) => !s.finale);
  const finaleSec = finale.reduce((sum, s) => sum + 15 + s.activity.secondsPerRep, 0);
  const budgetMin = Math.max(1, LEVEL_SESSION_MINUTES[input.level][input.tier] - finaleSec / 60);
  const fitted = fitLessonToBudget({ dayKey, focus: null, steps: rest, estMinutes: 0 }, budgetMin, input.range);
  const finaleSteps = finale.map((s) => {
    const seconds = 15 + s.activity.secondsPerRep;
    return { ...s, rounds: 1, estSeconds: seconds, estMinutes: displayMinutes(seconds) };
  });
  const estSeconds = (fitted.estSeconds ?? 0) + finaleSec;
  return { dayKey, focus: null, steps: [...fitted.steps, ...finaleSteps], estSeconds, estMinutes: displayMinutes(estSeconds) };
}

/** The lesson for program day `day` (from 1), keyed by the calendar day it is sung on. */
export function generateProgramDay(input: ProgramInput, day: number, dayKey: string): DailyLesson {
  return toLesson(dayKey, pickDays(input, day, 1)[0], input);
}

/** Lessons for the `count` program days from `from`, e.g. the "Coming up" preview. */
export function previewProgramDays(input: ProgramInput, from: number, dayKeys: readonly string[]): DailyLesson[] {
  return pickDays(input, from, dayKeys.length).map((picks, i) => toLesson(dayKeys[i], picks, input));
}

/**
 * The cool-down offered after a day's finale: optional, so not part of the
 * plan and never counted toward finishing the day. Rotates by program day.
 */
export function programCoolDown(input: Pick<ProgramInput, 'tier' | 'level'>, day: number): Activity | undefined {
  const { cooldown } = programPools(input);
  return cooldown.length > 0 ? cooldown[Math.max(0, Math.floor(day)) % cooldown.length] : undefined;
}
