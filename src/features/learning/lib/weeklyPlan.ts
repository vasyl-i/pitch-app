/**
 * Pure helpers for the user's custom weekly exercise plan.
 *
 * All functions are side-effect-free — they take data and return data.
 * The UI and stores compose them; nothing here touches React or Zustand.
 */
import { capacitySeconds, fitLessonToBudget, maxReps } from './budget';
import { formatDate, t } from '@/shared/i18n';
import type { PitchRange } from '@/shared/lib/music';
import { activityById, catalogForTier, isCoreWork, sessionSeconds } from './catalog';
import { LEVEL_CHALLENGE, type SingingLevel } from './level';
import { GOAL_SKILLS } from './skillMap';
import type {
  Activity,
  DailyLesson,
  DailyMinutes,
  ImprovementGoal,
  LearningGoal,
  LessonStep,
  SkillId,
  WeekdayIndex,
  WeeklyExerciseEntry,
  WeeklyPlan,
} from '../model/types';

export const MIN_DAILY_MINUTES = 5;

/**
 * The exercise timing model's version. Bump it when timings are re-estimated:
 * every stored plan is rebuilt once to the new lengths (see WeeklyPlanSync).
 * v2 (Nov 2026): melody runs counted at three passes, per-exercise overhead.
 */
export const PLAN_TIMING_VERSION = 2;

/** Short weekday names, Monday first, in the current app language (index getters, read lazily). */
export const WEEKDAY_LABELS: readonly string[] = (() => {
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    // 2024-01-01 was a Monday
    Object.defineProperty(labels, i, { enumerable: true, get: () => formatDate(new Date(2024, 0, 1 + i), { weekday: 'short' }) });
  }
  return labels;
})();

/** Resolve an entry to its catalog Activity, returning null if the id is stale. */
function resolveOne(entry: WeeklyExerciseEntry): Activity | null {
  return activityById(entry.kind, entry.activityId) ?? null;
}

/** Resolve a day's entries, silently dropping any whose catalog id no longer exists. */
export function resolveEntries(entries: WeeklyExerciseEntry[]): { entry: WeeklyExerciseEntry; activity: Activity }[] {
  const result: { entry: WeeklyExerciseEntry; activity: Activity }[] = [];
  for (const entry of entries) {
    const activity = resolveOne(entry);
    if (activity) result.push({ entry, activity });
  }
  return result;
}

/** A day's plan entries as an (unfitted) lesson, in the order the user arranged them. */
export function lessonFromWeeklyPlan(dayKey: string, entries: WeeklyExerciseEntry[]): DailyLesson {
  const steps: LessonStep[] = resolveEntries(entries).map(({ entry, activity }, i) => ({
    slot: `step-${i}`,
    activity,
    difficultyId: entry.difficultyId,
    reason: t('learning.reasons.weeklyPlan'),
    estMinutes: activity.minutes,
  }));
  return { dayKey, focus: null, steps, estMinutes: steps.reduce((sum, s) => sum + s.estMinutes, 0) };
}

/**
 * A plan day as Today will actually run it: repetitions fitted to the
 * singer's daily minutes (see `fitLessonToBudget`). Each resolved entry with
 * its fitted rounds and average seconds, plus the day's total — the numbers
 * the plan editor shows, so they match Home.
 */
export function fitWeeklyDay(
  entries: WeeklyExerciseEntry[],
  dailyMinutes: number,
  range: PitchRange | null = null,
): { items: { entry: WeeklyExerciseEntry; activity: Activity; rounds: number; seconds: number }[]; totalSeconds: number } {
  const resolved = resolveEntries(entries);
  const fit = fitLessonToBudget(lessonFromWeeklyPlan('', entries), dailyMinutes, range);
  const items = resolved.map(({ entry, activity }, i) => {
    const step = fit.steps[i];
    const rounds = step.rounds ?? activity.rounds;
    return { entry, activity, rounds, seconds: step.estSeconds ?? sessionSeconds(activity, rounds) };
  });
  return { items, totalSeconds: fit.estSeconds ?? items.reduce((sum, i) => sum + i.seconds, 0) };
}

/**
 * Whether the entry at `index` can go without the day falling under the
 * minimum: what is left, stretched as far as its exercises go, must still
 * fill `MIN_DAILY_MINUTES`. Clearing the whole day is always allowed.
 */
export function canRemoveExercise(entries: WeeklyExerciseEntry[], index: number, range: PitchRange | null = null): boolean {
  if (index < 0 || index >= entries.length) return false;
  const without = entries.filter((_, i) => i !== index);
  if (without.length === 0) return true;
  const longest = resolveEntries(without).reduce((sum, { activity }) => sum + sessionSeconds(activity, maxReps(activity, range)), 0);
  return longest >= MIN_DAILY_MINUTES * 60;
}

/**
 * Convert the JS Date weekday (0=Sun) to our ISO index (0=Mon).
 * Useful for looking up today's custom plan.
 */
export function jsDateToWeekdayIndex(date: Date): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const d = date.getDay(); // 0=Sun … 6=Sat
  return (d === 0 ? 6 : d - 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * How many different exercises a day holds at least, for its time budget.
 * Each one is then stretched with repetitions to fill the budget (see
 * `fitLessonToBudget`); a day whose picks can't stretch that far — songs run
 * once — gets more exercises (see `planVariedWeek`).
 */
function exerciseCountForBudget(minutes: number): number {
  if (minutes <= 5) return 3;
  if (minutes <= 10) return 5;
  if (minutes <= 15) return 7;
  if (minutes <= 20) return 8;
  return 9;
}

/** a day never holds more exercises than this, however short they are */
export const MAX_EXERCISES_PER_DAY = 12;

/** Warm-ups and cool-downs come from activities at or below this challenge. */
const EASY_CHALLENGE = 0.35;

export type VariedDayRole = 'warmup' | 'core' | 'cooldown';

/** who the week is for: their level and what they want to improve (both optional) */
export interface PlanFit {
  level?: SingingLevel | null;
  goals?: readonly ImprovementGoal[];
}

/** a level's band must leave at least this many core exercises, or the whole pool is used */
const MIN_LEVEL_POOL = 4;

/** the learning goal each onboarding improvement goal trains */
const IMPROVEMENT_GOAL_SKILLS: Record<ImprovementGoal, LearningGoal> = {
  'sing-in-tune': 'sing-in-tune',
  'hit-notes': 'train-ear',
  'feel-confident': 'performance',
};

/** the core work that suits a level: its challenge band, unless that leaves too little to rotate */
function coreForLevel(work: Activity[], level: SingingLevel | null | undefined): Activity[] {
  if (!level) return work;
  const { min, max } = LEVEL_CHALLENGE[level];
  const fitting = work.filter((a) => a.challenge >= min && a.challenge <= max);
  return fitting.length >= MIN_LEVEL_POOL ? fitting : work;
}

/**
 * The core pool weighted toward the singer's goals: an exercise that trains
 * a goal's skills goes into the rotation twice, so it comes round about
 * twice as often. Everything else still appears.
 */
function weightForGoals(work: Activity[], goals: readonly ImprovementGoal[] | undefined): Activity[] {
  if (!goals?.length) return work;
  const skills = new Set<SkillId>(goals.flatMap((g) => GOAL_SKILLS[IMPROVEMENT_GOAL_SKILLS[g]]));
  return work.flatMap((a) => (a.skills.some((sk) => skills.has(sk)) ? [a, a] : [a]));
}

/** Where each exercise sits in a day of `count` exercises: easy in, cores, easy out. */
function dayRoles(count: number): VariedDayRole[] {
  if (count <= 1) return ['warmup'];
  if (count === 2) return ['warmup', 'core'];
  return ['warmup', ...Array<VariedDayRole>(count - 2).fill('core'), 'cooldown'];
}

/**
 * Least-recently-used rotation over a seeded shuffle: every pick goes to the
 * back of the line, so the whole pool gets cycled through before anything
 * comes back round.
 */
function rotation(pool: readonly Activity[], rand: () => number) {
  const queue = [...pool];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  const take = (excluded: (a: Activity) => boolean): Activity | undefined => {
    const index = queue.findIndex((a) => !excluded(a));
    if (index < 0) return undefined;
    const [picked] = queue.splice(index, 1);
    queue.push(picked);
    return picked;
  };
  return {
    /** next activity not used today, preferring ones that weren't on yesterday's list either */
    next(today: ReadonlySet<string>, yesterday: ReadonlySet<string>): Activity | undefined {
      return take((a) => today.has(a.id) || yesterday.has(a.id)) ?? take((a) => today.has(a.id));
    },
  };
}

/**
 * A week of varied practice days (index 0 = Monday) from the tier's catalog.
 *
 * Each day is shaped like a voice lesson: it opens with a vocal warm-up,
 * fills the middle with core work, puts a song last among the cores when
 * there is room for one, and ends with a cool-down when the budget allows.
 * (Without dedicated warm-ups or cool-downs in the pool, any easy exercise
 * stands in.) Picks rotate through
 * the whole pool so the week covers everything available, and no exercise
 * repeats on consecutive days while the pool is big enough to avoid it. A
 * day whose exercises can't stretch to the budget (see `capacitySeconds`)
 * takes extra cores until they can.
 * A Premium day's first core comes from the Premium-only library, so every
 * Premium day shows it off — and a plan without any is recognisably a free
 * one; the rest of its cores draw on everything.
 *
 * `fit` tailors the week: a `level` keeps the core work to its challenge band
 * (see `LEVEL_CHALLENGE`), and `goals` make the exercises that train them
 * come round more often.
 */
export function planVariedWeek(
  dailyMinutes: number,
  tier: 'free' | 'premium',
  rand: () => number,
  fit: PlanFit = {},
): { role: VariedDayRole; activity: Activity }[][] {
  const pool = catalogForTier(tier);
  const allWork = pool.filter(isCoreWork);
  const work = coreForLevel(allWork, fit.level);
  // warm-up and cool-down stand-ins stay easy whatever the level
  const easy = allWork.filter((a) => a.challenge <= EASY_CHALLENGE);
  const easyFallback = easy.length > 0 ? easy : allWork;
  const ofRole = (role: Activity['role']) => pool.filter((a) => a.role === role);
  const premiumOnly = tier === 'premium' ? work.filter((a) => a.tier === 'premium') : [];
  const warmups = ofRole('warmup');
  const cooldowns = ofRole('cooldown');
  const songs = ofRole('song');
  const warmupRotation = rotation(warmups.length > 0 ? warmups : easyFallback, rand);
  const cooldownRotation = rotation(cooldowns.length > 0 ? cooldowns : easyFallback, rand);
  const songRotation = songs.length > 0 ? rotation(songs, rand) : null;
  const coreRotation = rotation(weightForGoals(work, fit.goals), rand);
  const premiumRotation = premiumOnly.length > 0 ? rotation(premiumOnly, rand) : null;
  const roles = dayRoles(exerciseCountForBudget(dailyMinutes));

  const week: { role: VariedDayRole; activity: Activity }[][] = [];
  let yesterday = new Set<string>();
  for (let day = 0; day < 7; day++) {
    const today = new Set<string>();
    const picks = new Map<number, Activity>();
    // easy slots first: cores may draw from the easy pool too, and a small
    // pool can't spare them for the cool-down afterwards
    const order = roles.map((role, i) => ({ role, i })).sort((a, b) => Number(a.role === 'core') - Number(b.role === 'core'));
    const firstCore = roles.indexOf('core');
    const lastCore = roles.lastIndexOf('core');
    // repertoire closes the core work, when the day has a second core to give it
    const songSlot = songRotation && lastCore > firstCore ? lastCore : -1;
    for (const { role, i } of order) {
      const rotationFor =
        role === 'warmup'
          ? warmupRotation
          : role === 'cooldown'
            ? cooldownRotation
            : i === songSlot && songRotation
              ? songRotation
              : i === firstCore && premiumRotation
                ? premiumRotation
                : coreRotation;
      const activity = rotationFor.next(today, yesterday);
      if (!activity) continue;
      today.add(activity.id);
      picks.set(i, activity);
    }
    const day = roles.flatMap((role, i) => (picks.has(i) ? [{ role, activity: picks.get(i)! }] : []));
    let capacity = day.reduce((sum, { activity }) => sum + capacitySeconds(activity), 0);
    while (capacity < dailyMinutes * 60 && day.length < MAX_EXERCISES_PER_DAY) {
      const activity = coreRotation.next(today, yesterday);
      if (!activity) break;
      today.add(activity.id);
      capacity += capacitySeconds(activity);
      // before the cool-down, which stays last
      const at = day[day.length - 1]?.role === 'cooldown' ? day.length - 1 : day.length;
      day.splice(at, 0, { role: 'core', activity });
    }
    week.push(day);
    yesterday = today;
  }
  return week;
}

/**
 * Generate a default weekly plan — after onboarding, on upgrading to Premium,
 * or to replace a legacy plan that repeated one list all week.
 *
 * Every day gets its own list (see `planVariedWeek`); users can then edit
 * individual days. Premium users get the full catalog; free users get free
 * exercises only. Unseeded by default: the plan is stored, not re-derived.
 */
export function generateDefaultWeeklyPlan(
  dailyMinutes: DailyMinutes = 10,
  tier: 'free' | 'premium' = 'free',
  rand: () => number = Math.random,
  fit: PlanFit = {},
): WeeklyPlan {
  const plan: WeeklyPlan = {};
  planVariedWeek(dailyMinutes, tier, rand, fit).forEach((steps, day) => {
    plan[day as WeekdayIndex] = steps.map(({ activity }) => ({
      activityId: activity.id,
      kind: activity.kind,
      difficultyId: activity.difficulties?.[0] ?? undefined,
    }));
  });
  return plan;
}

/**
 * A short fingerprint of the exercises a tier may use. It changes whenever an
 * app update adds or removes exercises (or the tier changes), which is the
 * signal to rebuild an auto-generated weekly plan so new material shows up.
 * Order-independent; ids are joined and hashed (FNV-1a) to keep it small.
 */
export function catalogFingerprint(tier: 'free' | 'premium'): string {
  const ids = catalogForTier(tier)
    .map((a) => `${a.kind}:${a.id}`)
    .sort()
    .join(',');
  let hash = 0x811c9dc5;
  for (let i = 0; i < ids.length; i++) {
    hash ^= ids.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `${tier}:${(hash >>> 0).toString(36)}`;
}

/** whether the user arranged this day by hand */
export function dayIsCustom(entries: readonly WeeklyExerciseEntry[] | undefined): boolean {
  return !!entries?.some((e) => e.custom);
}

/**
 * The plan with `day` set to `entries` as a manual edit: every entry of the
 * day is marked custom, so automatic rebuilds keep it. An empty day is removed.
 */
export function withEditedDay(plan: WeeklyPlan, day: WeekdayIndex, entries: readonly WeeklyExerciseEntry[]): WeeklyPlan {
  const next = { ...plan };
  if (entries.length === 0) delete next[day];
  else next[day] = entries.map((e) => ({ ...e, custom: true as const }));
  return next;
}

/**
 * Merge a freshly generated plan into the current one, day by day:
 *
 * - today, when the user has already started it, stays as it is, so their
 *   progress never vanishes under them — less any exercise they can no
 *   longer open (`available`);
 * - a day the user edited by hand stays theirs, less any exercise they can no
 *   longer open (`available`, as `kind:id`). If nothing usable is left, it
 *   takes the fresh list;
 * - every other day takes the fresh list.
 */
export function mergeRebuiltPlan(
  fresh: WeeklyPlan,
  current: WeeklyPlan,
  { today, todayStarted, available }: { today: WeekdayIndex; todayStarted: boolean; available: ReadonlySet<string> },
): WeeklyPlan {
  const merged: WeeklyPlan = {};
  for (let d = 0; d < 7; d++) {
    const day = d as WeekdayIndex;
    const mine = current[day];
    let pick = fresh[day];
    if (day === today && todayStarted && mine?.length) {
      // started: keep it, less anything that can no longer be opened
      const usable = mine.filter((e) => available.has(`${e.kind}:${e.activityId}`));
      if (usable.length > 0) pick = usable;
    }
    else if (dayIsCustom(mine)) {
      const usable = mine!.filter((e) => available.has(`${e.kind}:${e.activityId}`));
      if (usable.length > 0) pick = usable;
    }
    if (pick?.length) merged[day] = pick;
  }
  return merged;
}

/** every exercise a tier may open, as `kind:id` (see `mergeRebuiltPlan`) */
export function availableActivityKeys(tier: 'free' | 'premium'): Set<string> {
  return new Set(catalogForTier(tier).map((a) => `${a.kind}:${a.id}`));
}

/** Whether any day of the plan uses a Premium activity. */
export function planHasPremiumActivity(plan: WeeklyPlan): boolean {
  return Object.values(plan).some((entries) =>
    resolveEntries(entries ?? []).some(({ activity }) => activity.tier === 'premium'),
  );
}

/**
 * Everything a free plan could hold before the interval/chord ear drills and
 * the scale/arpeggio warm-ups were made free (Oct 2026).
 */
const LEGACY_FREE_ACTIVITY_IDS: ReadonlySet<string> = new Set([
  'note-echo', 'melody-echo', 'pitch-memory', 'chord-tones',
  'twinkle', 'mary-lamb', 'frere-jacques', 'ode-to-joy', 'c-major-scale',
]);

/**
 * Whether the plan was built from the old, smaller free catalog: it holds
 * exercises, all of them from that set. A plan with anything newer in it was
 * made (or edited) since, and is left alone.
 */
export function planPredatesFreeCatalogExpansion(plan: WeeklyPlan): boolean {
  const entries = Object.values(plan).flatMap((e) => e ?? []);
  return entries.length > 0 && entries.every((e) => LEGACY_FREE_ACTIVITY_IDS.has(e.activityId));
}

/**
 * Whether every day of the week holds the same exercise list — the shape the
 * old default plan (and `weeklyPlanFromSteps`) produced, which is what made
 * consecutive days feel identical.
 */
export function planRepeatsEveryDay(plan: WeeklyPlan): boolean {
  const days = Array.from({ length: 7 }, (_, d) =>
    (plan[d as WeekdayIndex] ?? []).map((e) => `${e.kind}:${e.activityId}`).join(','),
  );
  return days[0] !== '' && days.every((d) => d === days[0]);
}

/**
 * Build a weekly plan from the currently active lesson steps.
 * Used for existing users who already have a generated daily lesson —
 * populates every day with the same exercises shown in "Today's plan".
 */
export function weeklyPlanFromSteps(
  steps: readonly { kind: string; activityId: string; difficultyId?: string }[],
): WeeklyPlan {
  const entries: WeeklyExerciseEntry[] = steps.map((s) => ({
    activityId: s.activityId,
    kind: s.kind as WeeklyExerciseEntry['kind'],
    difficultyId: s.difficultyId,
  }));

  const plan: WeeklyPlan = {};
  for (let day = 0; day < 7; day++) {
    plan[day as WeekdayIndex] = [...entries];
  }
  return plan;
}
