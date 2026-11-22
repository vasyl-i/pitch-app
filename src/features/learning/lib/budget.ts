/**
 * Fitting a day's lesson to the time the user said they want to practise.
 *
 * Every generator — the weekly plan, the free fixed progression, the adaptive
 * lesson — picks *which* exercises a day holds. This decides *how much* of
 * each: exercises are short (an ear drill is under a minute, a melody run
 * about half that), so a day reaches its budget by repeating them — more
 * rounds of a drill, more keys of a scale or arpeggio — rather than by
 * cramming in more different exercises than the catalog can supply. A song is
 * never repeated: it is heard once and sung once, in one key.
 *
 * Pure — runs under `node --test`.
 */
import { categoryRepeats } from '../../../entities/exercise/categories';
import { melodyById } from '../../../entities/exercise/library';
import { ladderRoom } from '../../../entities/exercise/transpose';
import type { PitchRange } from '../../../shared/lib/music';
import type { Activity, DailyLesson } from '../model/types';
import { displayMinutes, sessionSeconds } from './catalog';

/** most rounds an ear drill stretches to, as a multiple of its default */
export const MAX_EAR_ROUND_FACTOR = 3;
/** most keys a scale or arpeggio climbs through in one session */
export const MAX_LADDER_ROUNDS = 4;
/** most rounds any exercise runs in one session, however long the day's budget */
export const MAX_ROUNDS = 6;

/**
 * The most repetitions one session of `activity` may be stretched to. A
 * scale or arpeggio climbs a semitone per round, so the singer's range
 * (`trainingRange`) bounds it too; without one it may take every round.
 */
export function maxReps(activity: Activity, range: PitchRange | null = null): number {
  if (activity.kind === 'ear') return Math.min(activity.rounds * MAX_EAR_ROUND_FACTOR, activity.maxRounds ?? Infinity, MAX_ROUNDS);
  const exercise = melodyById(activity.id);
  if (!exercise || categoryRepeats(exercise.category) === 'once') return 1;
  return Math.min(MAX_LADDER_ROUNDS, MAX_ROUNDS, ladderRoom(exercise, range));
}

/**
 * Keys a planner counts on a scale or arpeggio climbing through, before the
 * singer's range is known: a scale spans an octave, so a typical training
 * range leaves room for two or three.
 */
const PLANNING_LADDER_ROUNDS = 2;

/**
 * The most seconds `activity` can be counted on to fill once stretched —
 * what a planner needs to know to put enough exercises in a day. A song only
 * ever fills one run.
 */
export function capacitySeconds(activity: Activity): number {
  const cap = maxReps(activity);
  return sessionSeconds(activity, activity.kind === 'melody' ? Math.min(cap, PLANNING_LADDER_ROUNDS) : cap);
}

/** fewest rounds an ear drill is trimmed to when a day runs over: fewer isn't a real drill */
export const MIN_EAR_ROUNDS = 3;

/** the fewest repetitions a day may trim `activity` to */
export function minReps(activity: Activity): number {
  return activity.kind === 'ear' ? Math.min(activity.rounds, MIN_EAR_ROUNDS) : 1;
}

/**
 * Fit each step's repetitions so the day lands as close to `dailyMinutes` as
 * repetitions allow — the time the singer chose is a promise, in both
 * directions. Starting from the defaults, a short day gains a rep at a time
 * on whichever step is currently shortest (time spreads evenly), and a long
 * day loses one at a time from whichever is longest; each change is made
 * only if it brings the day closer to the budget. Reps stay between
 * `minReps` and the cap, so a day of capped exercises stays short and a day
 * with more exercises than fit stays long rather than gutting them.
 */
export function fitLessonToBudget(
  lesson: DailyLesson,
  dailyMinutes: number,
  range: PitchRange | null = null,
): DailyLesson {
  const budgetSec = dailyMinutes * 60;
  const caps = lesson.steps.map((s) => maxReps(s.activity, range));
  const floors = lesson.steps.map((s, i) => Math.min(minReps(s.activity), caps[i]));
  const reps = lesson.steps.map((s, i) => Math.min(s.activity.rounds, caps[i]));
  const seconds = (i: number) => sessionSeconds(lesson.steps[i].activity, reps[i]);
  const total = () => reps.reduce((sum, _, i) => sum + seconds(i), 0);
  const perRep = (i: number) => lesson.steps[i].activity.secondsPerRep;

  // too short: add to the shortest step while that gets closer to the budget
  for (;;) {
    const gap = budgetSec - total();
    let pick = -1;
    for (let i = 0; i < reps.length; i++) {
      if (reps[i] >= caps[i]) continue;
      if (pick < 0 || seconds(i) < seconds(pick)) pick = i;
    }
    if (pick < 0 || perRep(pick) - gap >= gap) break;
    reps[pick] += 1;
  }
  // too long: take from the longest step while that gets closer to the budget
  for (;;) {
    const over = total() - budgetSec;
    let pick = -1;
    for (let i = 0; i < reps.length; i++) {
      if (reps[i] <= floors[i]) continue;
      if (pick < 0 || seconds(i) > seconds(pick)) pick = i;
    }
    if (pick < 0 || perRep(pick) - over >= over) break;
    reps[pick] -= 1;
  }

  const steps = lesson.steps.map((step, i) => ({
    ...step,
    rounds: reps[i],
    estSeconds: seconds(i),
    estMinutes: displayMinutes(seconds(i)),
  }));
  return { ...lesson, steps, estSeconds: total(), estMinutes: displayMinutes(total()) };
}
