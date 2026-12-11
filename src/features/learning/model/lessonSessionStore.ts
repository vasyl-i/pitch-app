/**
 * Today's guided practice: a per-day snapshot of the generated lesson plus
 * which steps are already done. Persisted so closing the app mid-lesson
 * resumes at the same step.
 *
 * The plan is snapshotted once per day rather than regenerated on every
 * render: the generator's inputs (novelty, fatigue, mastery) shift as steps
 * complete, and the plan a user is halfway through must not reshuffle under
 * them.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import type { RoundScore } from '@/features/ear-training';
import { activityById, CATALOG } from '../lib/catalog';
import { carryProgress } from '../lib/carryProgress';
import type { ActivityKind, DailyLesson, LessonFinale, LessonSlot } from './types';

/**
 * Display title of a step in the current language. The persisted `title` is
 * a snapshot from when the plan was built, so prefer the live catalog entry.
 */
export function guidedStepTitle(step: Pick<GuidedStep, 'kind' | 'activityId' | 'title'>): string {
  return activityById(step.kind, step.activityId)?.title ?? step.title;
}

/** slots of steps the singer added to today from the library (`extra-1`, `extra-2`…) */
const EXTRA_PREFIX = 'extra-';
export const isExtraSlot = (slot: LessonSlot): boolean => slot.startsWith(EXTRA_PREFIX);

/** `extra` placed before the day's finale (the finale stays last), or at the end */
function insertBeforeFinale(steps: GuidedStep[], extra: GuidedStep[]): GuidedStep[] {
  if (extra.length === 0) return steps;
  const at = steps.findIndex((s) => s.finale || s.slot === 'finale');
  return at < 0 ? [...steps, ...extra] : [...steps.slice(0, at), ...extra, ...steps.slice(at)];
}

/** saved mid-exercise round progress for resumption */
export interface PartialProgress {
  completedRounds: number;
  results: RoundScore[];
  lastAnswerPc: number | undefined;
  savedAt: number;
}

/** one serialized lesson step — everything the guided flow needs to run it */
export interface GuidedStep {
  slot: LessonSlot;
  kind: ActivityKind;
  activityId: string;
  difficultyId?: string;
  title: string;
  reason: string;
  estMinutes: number;
  /** average seconds at the fitted repetitions; absent on plans saved before it existed */
  estSeconds?: number;
  /** repetitions fitted to the day: ear rounds, or melody sung passes */
  totalRounds: number;
  /** on the daily program's last step: how the finale is sung (absent on older plans) */
  finale?: LessonFinale;
}

interface LessonSessionState {
  /** the plan's snapshot key: date plus the inputs it was generated from (see `planKey`) */
  dayKey: string | null;
  /** local calendar day (`YYYY-MM-DD`) the plan was generated for */
  planDate: string | null;
  steps: GuidedStep[];
  estMinutes: number;
  completedSlots: LessonSlot[];
  /** the step the user is currently inside, null between steps */
  activeSlot: LessonSlot | null;
  /** epoch ms of last completedSlots mutation (for sync conflict resolution) */
  updatedAt: number;
  /** partial round progress for exercises exited mid-session, keyed by LessonSlot */
  partialProgress: Record<string, PartialProgress>;

  /**
   * snapshot a fresh plan when the key changes; no-op for the same key.
   * Regenerating on the same date keeps progress on steps that survive it.
   */
  ensureDay(dayKey: string, generate: () => DailyLesson): void;
  /**
   * add an exercise to today only (never to the program): it runs before the
   * finale, and stays for the rest of the day. False when today's plan already
   * has it still to do.
   */
  addStep(step: Omit<GuidedStep, 'slot'>): boolean;
  begin(slot: LessonSlot): void;
  /** mark the active step done and clear it */
  completeActive(): void;
  clearActive(): void;
  /** remove a slot from completedSlots (for redo) */
  removeCompleted(slot: LessonSlot): void;
  /** save mid-exercise round progress for later resumption */
  savePartial(slot: LessonSlot, progress: PartialProgress): void;
  /** clear partial progress (on full completion or redo) */
  clearPartial(slot: LessonSlot): void;
}

/**
 * Whether the singer has begun the plan snapshotted for `day` (`YYYY-MM-DD`):
 * a step finished, a step part-done, or a step open right now.
 */
export function lessonStartedOn(day: string): boolean {
  const { planDate, completedSlots, partialProgress, activeSlot } = useLessonSessionStore.getState();
  if (planDate !== day) return false;
  return completedSlots.length > 0 || activeSlot !== null || Object.keys(partialProgress).length > 0;
}

export const useLessonSessionStore = create<LessonSessionState>()(
  persist(
    (set, get) => ({
      dayKey: null,
      planDate: null,
      steps: [],
      estMinutes: 0,
      completedSlots: [],
      activeSlot: null,
      updatedAt: 0,
      partialProgress: {},

      ensureDay(dayKey, generate) {
        const prev = get();
        if (prev.dayKey === dayKey) return;
        const lesson = generate();
        const generated: GuidedStep[] = lesson.steps.map((s) => ({
          slot: s.slot,
          kind: s.activity.kind,
          activityId: s.activity.id,
          difficultyId: s.difficultyId,
          title: s.activity.title,
          reason: s.reason,
          estMinutes: s.estMinutes,
          estSeconds: s.estSeconds,
          totalRounds: s.rounds ?? s.activity.rounds,
          ...(s.finale && { finale: s.finale }),
        }));

        // Same day, different inputs (tier change, preference edit): a step
        // that is still in the plan keeps its completion and partial progress
        const sameDay = prev.planDate === lesson.dayKey;
        // what the singer added today stays through a rebuild
        const steps = insertBeforeFinale(generated, sameDay ? prev.steps.filter((s) => isExtraSlot(s.slot)) : []);
        // new slot → the old slot whose progress it inherits. Matched by
        // exercise, not only by slot: a rebuild (tier change, or a newer app
        // version generating differently) may move an exercise to another slot
        const carried = sameDay ? carryProgress(prev, steps) : new Map<LessonSlot, LessonSlot>();
        const completedSlots = steps
          .filter((s) => {
            const from = carried.get(s.slot);
            return from !== undefined && prev.completedSlots.includes(from);
          })
          .map((s) => s.slot);
        const partialProgress: Record<string, PartialProgress> = {};
        for (const s of steps) {
          const from = carried.get(s.slot);
          const partial = from && prev.partialProgress[from];
          if (partial && !completedSlots.includes(s.slot)) partialProgress[s.slot] = partial;
        }

        set({
          dayKey,
          planDate: lesson.dayKey,
          steps,
          estMinutes: lesson.estMinutes,
          completedSlots,
          activeSlot: null,
          partialProgress,
        });
      },

      addStep(step) {
        const { steps, completedSlots } = get();
        const pending = steps.some(
          (s) => s.kind === step.kind && s.activityId === step.activityId && s.difficultyId === step.difficultyId && !completedSlots.includes(s.slot),
        );
        if (pending) return false;
        const taken = new Set(steps.map((s) => s.slot));
        let n = 1;
        while (taken.has(`${EXTRA_PREFIX}${n}`)) n++;
        set({ steps: insertBeforeFinale(steps, [{ ...step, slot: `${EXTRA_PREFIX}${n}` }]), updatedAt: Date.now() });
        return true;
      },

      begin: (slot) => set({ activeSlot: slot }),

      completeActive() {
        const { activeSlot, completedSlots, partialProgress } = get();
        if (!activeSlot) return;
        const { [activeSlot]: _, ...rest } = partialProgress;
        set({
          activeSlot: null,
          completedSlots: completedSlots.includes(activeSlot) ? completedSlots : [...completedSlots, activeSlot],
          partialProgress: rest,
          updatedAt: Date.now(),
        });
      },

      clearActive: () => set({ activeSlot: null }),

      removeCompleted(slot) {
        const { [slot]: _, ...rest } = get().partialProgress;
        set({
          completedSlots: get().completedSlots.filter((s) => s !== slot),
          partialProgress: rest,
          updatedAt: Date.now(),
        });
      },

      savePartial(slot, progress) {
        set({
          partialProgress: { ...get().partialProgress, [slot]: progress },
          updatedAt: Date.now(),
        });
      },

      clearPartial(slot) {
        const { [slot]: _, ...rest } = get().partialProgress;
        set({ partialProgress: rest, updatedAt: Date.now() });
      },
    }),
    {
      name: 'lesson-session-v1',
      version: 2,
      storage: createJSONStorage(() => mmkvStorage),
      migrate(persisted: unknown) {
        const state = persisted as Record<string, unknown>;
        // Patch old steps that are missing totalRounds
        if (Array.isArray(state.steps)) {
          state.steps = (state.steps as GuidedStep[]).map((s) => {
            if (s.totalRounds) return s;
            const activity = CATALOG.find((a) => a.id === s.activityId && a.kind === s.kind);
            return { ...s, totalRounds: activity?.rounds ?? 1 };
          });
        }
        if (!state.partialProgress) state.partialProgress = {};
        // v2: planDate split out of dayKey, which starts with the date
        if (state.planDate === undefined) {
          state.planDate = typeof state.dayKey === 'string' ? state.dayKey.slice(0, 10) : null;
        }
        return state as unknown as LessonSessionState;
      },
    }
  )
);

/** the first step of the day's plan that isn't done yet, or null when finished */
export function nextGuidedStep(state: Pick<LessonSessionState, 'steps' | 'completedSlots'>): GuidedStep | null {
  return state.steps.find((s) => !state.completedSlots.includes(s.slot)) ?? null;
}
