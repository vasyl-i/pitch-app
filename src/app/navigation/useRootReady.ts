import { useEffect, useState } from 'react';
import { useProfileStore } from '@/entities/profile';
import { lessonStartedOn, useLessonSessionStore, useLevelStore } from '@/features/learning';
import { isoDay, useProgressStore } from '@/features/progress';
import { waitForSyncReady } from '@/features/auth';
import type { OnboardingStackParamList } from './types';

/** a persisted store the first screen depends on */
interface PersistedStore {
  persist: { hasHydrated(): boolean; onFinishHydration(fn: () => void): () => void };
}

/** whether every one of `stores` has loaded from disk */
function useHydrated(stores: readonly PersistedStore[]): boolean {
  const all = () => stores.every((s) => s.persist.hasHydrated());
  const [hydrated, setHydrated] = useState(all);
  useEffect(() => {
    if (hydrated) return;
    if (all()) return setHydrated(true);
    const unsubs = stores.map((s) => s.persist.onFinishHydration(() => all() && setHydrated(true)));
    return () => unsubs.forEach((u) => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);
  return hydrated;
}

const ROOT_STORES: readonly PersistedStore[] = [useProfileStore, useLevelStore, useLessonSessionStore, useProgressStore];

/** whether the singer has practised today: a step of today's plan begun, or anything sung */
function practisedToday(): boolean {
  const today = isoDay(Date.now());
  return lessonStartedOn(today) || useProgressStore.getState().sessions.some((s) => isoDay(s.at) === today);
}

/**
 * When the root can pick its first screen, and which. It waits for the
 * stores that decide it to hydrate (Zustand's persist can defer, and choosing
 * early would flash a returning user through onboarding). Someone not yet
 * onboarded locally also waits for the post-login server pull, which restores
 * whether they have. A user who quit mid-onboarding resumes at their step.
 *
 * Someone who onboarded before the level question existed is asked it at
 * launch — but only on a day they haven't practised yet: answering rebuilds
 * the weekly plan, today included, and that must not cost them today's
 * progress. A day already under way waits for the next launch.
 */
export function useRootReady() {
  const hydrated = useHydrated(ROOT_STORES);

  const [synced, setSynced] = useState(false);
  useEffect(() => {
    let cancelled = false;
    waitForSyncReady().then(() => !cancelled && setSynced(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const step = useProfileStore((s) => s.onboardingStep);
  const onboardingStart: keyof OnboardingStackParamList =
    step === 'reminder-complete'
      ? 'Level'
      : step === 'goals-complete'
        ? 'Reminder'
        : step === 'range-complete'
          ? 'Goals'
          : 'Welcome';
  const levelAsked = useLevelStore((s) => s.choice !== null);

  const onboarded = step === 'complete';
  // A user who already onboarded on this device doesn't need the server to
  // pick their screen — show it now and let the sync catch up in the background.
  // Only a fresh sign-in (nothing local yet) waits for the pull (bounded by
  // the sync gate's own timeout), since the server says whether they onboarded.
  const ready = hydrated && (onboarded || synced);
  return { ready, onboarded, onboardingStart, askLevel: ready && onboarded && !levelAsked && !practisedToday() };
}
