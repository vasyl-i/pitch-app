/**
 * Keeping today's progress when the day's plan is rebuilt on the same day
 * (a tier change, or a newer app version generating the plan differently).
 */
import type { ActivityKind, LessonSlot } from '../model/types';

interface StepId {
  slot: LessonSlot;
  kind: ActivityKind;
  activityId: string;
}

const sameExercise = (a: StepId, b: StepId) => a.kind === b.kind && a.activityId === b.activityId;

/**
 * Which old step each new step takes its progress from (new slot → old
 * slot). The same slot with the same exercise first, then any old step with
 * progress on the same exercise, since a rebuild may move an exercise to
 * another slot. Each old step is used once, so a repeated exercise keeps only
 * as many finishes as it had.
 */
export function carryProgress(
  prev: { steps: StepId[]; completedSlots: LessonSlot[]; partialProgress: Record<string, unknown> },
  steps: StepId[],
): Map<LessonSlot, LessonSlot> {
  const carried = new Map<LessonSlot, LessonSlot>();
  const used = new Set<LessonSlot>();
  for (const step of steps) {
    const old = prev.steps.find((o) => o.slot === step.slot && sameExercise(o, step));
    if (!old) continue;
    carried.set(step.slot, old.slot);
    used.add(old.slot);
  }
  const hasProgress = (slot: LessonSlot) => prev.completedSlots.includes(slot) || !!prev.partialProgress[slot];
  for (const step of steps) {
    if (carried.has(step.slot)) continue;
    const old = prev.steps.find((o) => !used.has(o.slot) && sameExercise(o, step) && hasProgress(o.slot));
    if (!old) continue;
    carried.set(step.slot, old.slot);
    used.add(old.slot);
  }
  return carried;
}
