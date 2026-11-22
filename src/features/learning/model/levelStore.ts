/**
 * The singer's level and their first practice day.
 *
 * `choice` is what they answered on the level screen (null: never asked —
 * someone who onboarded before the question existed is asked once). Someone
 * who was not sure gets `detected` from how their first day went.
 *
 * `firstDay` runs from the end of onboarding until all its exercises are
 * done: until then Today shows the first-day list (again, the next day, if
 * it is left unfinished), and the weekly plan is built when it ends.
 *
 * Synced with the learning preferences (one row on the server): every change
 * here marks the preferences as edited, so they are pushed together and the
 * newer side wins as a whole.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import type { LevelChoice, SingingLevel } from '../lib/level';
import type { PlanFit } from '../lib/weeklyPlan';
import { usePreferencesStore } from './preferencesStore';

export interface FirstDayState {
  status: 'pending' | 'done';
  /** epoch ms the first day began: only scores from then on count toward the level */
  startedAt: number;
  /** local day (`YYYY-MM-DD`) it was finished; that day keeps showing the first-day list */
  finishedOn: string | null;
}

interface LevelState {
  choice: LevelChoice | null;
  /** measured on the first day, for a singer who was not sure */
  detected: SingingLevel | null;
  firstDay: FirstDayState | null;
  choose: (choice: LevelChoice) => void;
  setDetected: (level: SingingLevel) => void;
  startFirstDay: () => void;
  finishFirstDay: (day: string) => void;
  /** take the server's copy as-is, without marking anything as edited */
  importLevel: (remote: Pick<LevelState, 'choice' | 'detected' | 'firstDay'>) => void;
  reset: () => void;
}

/** a level change is a preferences change: bump their timestamp so sync pushes both */
function touchPreferences() {
  usePreferencesStore.getState().setPreferences({});
}

export const useLevelStore = create<LevelState>()(
  persist(
    (set) => ({
      choice: null,
      detected: null,
      firstDay: null,
      choose: (choice) => {
        set({ choice });
        touchPreferences();
      },
      setDetected: (detected) => {
        set({ detected });
        touchPreferences();
      },
      startFirstDay: () => {
        set({ firstDay: { status: 'pending', startedAt: Date.now(), finishedOn: null } });
        touchPreferences();
      },
      finishFirstDay: (day) => {
        set((s) => (s.firstDay ? { firstDay: { ...s.firstDay, status: 'done', finishedOn: day } } : {}));
        touchPreferences();
      },
      importLevel: ({ choice, detected, firstDay }) => set({ choice, detected, firstDay }),
      reset: () => set({ choice: null, detected: null, firstDay: null }),
    }),
    {
      name: 'pitch-coach-level',
      storage: createJSONStorage(() => mmkvStorage),
      version: 1,
    },
  ),
);

/** the level the singer has: the one they chose, or the one their first day measured */
export function currentLevel(state: Pick<LevelState, 'choice' | 'detected'> = useLevelStore.getState()): SingingLevel | null {
  if (state.choice && state.choice !== 'unsure') return state.choice;
  return state.detected;
}

/** whether Today runs the first-day list on `day` (`YYYY-MM-DD`): still unfinished, or finished that same day */
export function firstDayActiveOn(day: string, firstDay: FirstDayState | null = useLevelStore.getState().firstDay): boolean {
  if (!firstDay) return false;
  return firstDay.status === 'pending' || firstDay.finishedOn === day;
}

/** the first day is still to finish, and it is measuring the level */
export function detectingLevel(state: Pick<LevelState, 'choice' | 'detected' | 'firstDay'> = useLevelStore.getState()): boolean {
  return state.firstDay?.status === 'pending' && state.choice === 'unsure' && state.detected === null;
}

/** what a rebuilt weekly plan is fitted to: the singer's level and their goals */
export function currentPlanFit(): PlanFit {
  return { level: currentLevel(), goals: usePreferencesStore.getState().preferences?.improvementGoals };
}
