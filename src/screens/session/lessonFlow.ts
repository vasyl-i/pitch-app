/**
 * The guided daily-practice flow. Home shows one CTA; this module turns it
 * into a coached sequence: snapshot today's lesson, launch the next step as a
 * full-screen session, and advance step → step → summary as each finishes.
 * The user never picks an exercise.
 */
import {
  activityById,
  sessionSeconds,
  currentLevel,
  generateProgramDay,
  lessonStartedOn,
  nextGuidedStep,
  programDayFor,
  useLearningStore,
  useLessonSessionStore,
  usePreferencesStore,
  useLevelStore,
  lessonFromWeeklyPlan,
  firstDayActiveOn,
  FIRST_DAY_ENTRIES,
  GOAL_SKILLS,
  type ProgramInput,
  type ProgramTier,
  type SkillId,
} from '@/features/learning';
import type { GuidedStep } from '@/features/learning';
import { useProgressStore } from '@/features/progress';
import { isPremium, useSubscriptionStore } from '@/features/subscription';
import { useProfileStore } from '@/entities/profile';
import { t } from '@/shared/i18n';

export function todayKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** the tier today's program is built for */
export function programTier(): ProgramTier {
  return isPremium(useSubscriptionStore.getState().subscription) ? 'premium' : 'free';
}

/** weakest skills Premium's program trains more often: practised, goal-aligned, lowest mastery first */
const WEAK_SKILL_COUNT = 2;

function weakSkills(): SkillId[] {
  const { skills } = useLearningStore.getState();
  const prefs = usePreferencesStore.getState().preferences;
  const goal = new Set<SkillId>(prefs ? GOAL_SKILLS[prefs.primaryGoal] : []);
  return (Object.entries(skills) as [SkillId, (typeof skills)[SkillId]][])
    .filter(([id, state]) => state.exercisesCompleted > 0 && (goal.size === 0 || goal.has(id)))
    .sort(([, a], [, b]) => a.mastery - b.mastery)
    .slice(0, WEAK_SKILL_COUNT)
    .map(([id]) => id);
}

/** everything the program reads from the live stores */
export function programInput(): ProgramInput {
  const { firstDay } = useLevelStore.getState();
  const tier = programTier();
  // scales and arpeggios climb a key per round, only as far as the voice goes
  const { profile, autoTranspose } = useProfileStore.getState();
  return {
    // synced with the level, so every device builds the same program
    seed: firstDay ? String(firstDay.startedAt) : 'pitch-coach',
    level: currentLevel() ?? 'newbie',
    tier,
    goals: usePreferencesStore.getState().preferences?.improvementGoals,
    weakSkills: tier === 'premium' ? weakSkills() : [],
    range: autoTranspose ? (profile?.trainingRange ?? null) : null,
  };
}

/** today's program day (from 1) */
export function programDayToday(now = new Date()): number {
  return programDayFor(todayKey(now), useLevelStore.getState().firstDay?.finishedOn ?? null);
}

/**
 * The key today's plan is snapshotted under.
 *
 * Once a day is started it stays as it is: a level or goal change applies
 * from the next day, so practice is never reshuffled mid-session. The tier
 * is the exception — someone who just paid sees Premium today (steps still
 * in the new plan keep their progress, see `ensureDay`). Before the day is
 * started, any change rebuilds it.
 */
export function planKey(now = new Date()): string {
  const today = todayKey(now);
  // the first day is the same fixed list whatever the preferences
  if (firstDayActiveOn(today)) return `${today}:first-day`;
  const input = programInput();
  const prefix = `${today}:program:${input.tier}:`;
  const current = useLessonSessionStore.getState().dayKey;
  // A started day keeps its snapshot whatever its key looks like: an app
  // update may build keys (or plans) differently, and rebuilding would show
  // today's finished steps as not started. Only a tier change rebuilds it.
  if (current?.startsWith(`${today}:`) && lessonStartedOn(today)) {
    const otherTier: ProgramTier = input.tier === 'premium' ? 'free' : 'premium';
    if (!current.startsWith(`${today}:program:${otherTier}:`)) return current;
  }
  return `${prefix}${input.level}:${[...(input.goals ?? [])].sort().join('+')}`;
}

/** Generate today's lesson from the live stores (deterministic per day). */
function generateToday() {
  // the first day runs each exercise once
  if (firstDayActiveOn(todayKey())) return lessonFromWeeklyPlan(todayKey(), [...FIRST_DAY_ENTRIES]);
  return generateProgramDay(programInput(), programDayToday(), todayKey());
}

/**
 * Snapshot today's plan once every persisted store is hydrated — snapshotting
 * from empty stores would freeze a junk plan for the whole day. Calls `ready`
 * (immediately when already hydrated) once the plan for today exists.
 */
export function ensureTodaysLesson(ready?: () => void) {
  // the subscription store is in this list for the same reason as the others:
  // generating before it hydrates would snapshot a *free* plan for a paying
  // user and freeze it there for the rest of the day
  const stores = [
    useLevelStore,
    useProgressStore,
    useLearningStore,
    usePreferencesStore,
    useLessonSessionStore,
    useSubscriptionStore,
    useProfileStore,
  ] as const;
  let remaining = stores.length;
  const arrive = () => {
    remaining -= 1;
    if (remaining > 0) return;
    useLessonSessionStore.getState().ensureDay(planKey(), generateToday);
    ready?.();
  };
  for (const store of stores) {
    if (store.persist.hasHydrated()) arrive();
    else store.persist.onFinishHydration(arrive);
  }
}

/**
 * Add a library exercise to today's practice only — the program itself is
 * untouched, so it is gone tomorrow. Resolves to false when it is already
 * waiting in today's plan (or isn't a lesson activity).
 */
export function addToToday(kind: GuidedStep['kind'], activityId: string, difficultyId?: string): Promise<boolean> {
  return new Promise((resolve) =>
    ensureTodaysLesson(() => {
      const activity = activityById(kind, activityId);
      if (!activity) return resolve(false);
      resolve(
        useLessonSessionStore.getState().addStep({
          kind,
          activityId,
          difficultyId,
          title: activity.title,
          reason: t('learning.slots.added'),
          estMinutes: activity.minutes,
          estSeconds: sessionSeconds(activity),
          totalRounds: activity.rounds,
        }),
      );
    }),
  );
}

/** the navigation calls the flow makes, structurally (any root-composite prop fits) */
interface FlowNavigation {
  navigate(screen: 'EarSession', params: { exerciseId: string; difficultyId?: string; guided: boolean }): void;
  navigate(screen: 'MelodyPractice', params: { exerciseId: string; guided: boolean }): void;
}

interface FlowReplaceNavigation {
  replace(screen: 'EarSession', params: { exerciseId: string; difficultyId?: string; guided: boolean }): void;
  replace(screen: 'MelodyPractice', params: { exerciseId: string; guided: boolean }): void;
  replace(screen: 'PracticeComplete'): void;
}

/** Start a specific step of today's plan — used by both the primary CTA and tapping a plan row directly */
export function beginStep(step: GuidedStep, navigation: FlowNavigation) {
  useLessonSessionStore.getState().begin(step.slot);
  if (step.kind === 'melody') {
    navigation.navigate('MelodyPractice', { exerciseId: step.activityId, guided: true });
  } else {
    navigation.navigate('EarSession', { exerciseId: step.activityId, difficultyId: step.difficultyId, guided: true });
  }
}

/** Redo a completed step: remove it from completedSlots then launch it */
export function redoStep(step: GuidedStep, navigation: FlowNavigation) {
  useLessonSessionStore.getState().removeCompleted(step.slot);
  beginStep(step, navigation);
}

/** Home's CTA: start (or resume) today's practice at the next unfinished step */
export function continuePractice(navigation: FlowNavigation) {
  const step = nextGuidedStep(useLessonSessionStore.getState());
  if (!step) return;
  beginStep(step, navigation);
}

/** a guided session finished: mark the step done and roll into the next one */
export function advanceAfterStep(navigation: FlowReplaceNavigation) {
  const store = useLessonSessionStore.getState();
  store.completeActive();
  const step = nextGuidedStep(useLessonSessionStore.getState());
  if (!step) {
    navigation.replace('PracticeComplete');
    return;
  }
  useLessonSessionStore.getState().begin(step.slot);
  if (step.kind === 'melody') {
    navigation.replace('MelodyPractice', { exerciseId: step.activityId, guided: true });
  } else {
    navigation.replace('EarSession', { exerciseId: step.activityId, difficultyId: step.difficultyId, guided: true });
  }
}

/** "Step 2 of 5 · Warm-up" — the guided header line for the active step */
export function activeStepLabel(): string | null {
  const { steps, activeSlot } = useLessonSessionStore.getState();
  if (!activeSlot) return null;
  const index = steps.findIndex((s) => s.slot === activeSlot);
  if (index < 0) return null;
  // return `Step ${index + 1} of ${steps.length} · ${SLOT_LABELS[activeSlot] ?? 'Practice'}`;
  return t('session.stepLabel', { step: index + 1, total: steps.length });
}
