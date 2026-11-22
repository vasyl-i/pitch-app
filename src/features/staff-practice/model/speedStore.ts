/**
 * The singer's chosen tempo for each piano-roll exercise, and the direction
 * each scale sweeps through the keys when practised on its own.
 *
 * A speed is a playback-rate multiple of the exercise's authored tempo; the
 * preview and the sung pass both run at it (the run's `rate`), so the phrase
 * is heard exactly as fast as it is to be sung. Picked per exercise in the
 * practice library and remembered on this device, so it applies however the
 * exercise is opened — from the library or as a step of the daily plan.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import type { TargetNote } from '@/entities/exercise';

/**
 * Two slower speeds, the authored tempo and five faster ones; the last two
 * are Premium. The authored tempo is the default and sits in the middle of
 * what the free tier offers, so a singer can go either way from it. The steps
 * are finer at the slow end, where a singer first builds speed.
 */
export const SPEED_LEVELS = [0.7, 0.85, 1, 1.15, 1.3, 1.5, 1.75, 2] as const;
export type SpeedLevel = (typeof SPEED_LEVELS)[number];

/**
 * The shortest note worth asking a singer for. A faster speed is offered only
 * while every note of the exercise still lasts this long, so a song with
 * quick notes (a dotted rhythm's short pickup, a run of eighths) tops out
 * sooner than one in plain quarter notes.
 */
const MIN_SINGABLE_NOTE_SEC = 0.13;

/** the speeds an exercise offers: the authored tempo, the slower ones, and each faster one its quickest note survives */
export function speedLevelsFor(notes: readonly TargetNote[]): SpeedLevel[] {
  const shortest = notes.reduce((m, n) => Math.min(m, n.duration), Infinity);
  return SPEED_LEVELS.filter((level) => level <= 1 || shortest / level >= MIN_SINGABLE_NOTE_SEC - 1e-6);
}

/**
 * The speed actually run, given a pick: the fastest offered level not above
 * it (a pick from before a cap, or a level that no longer exists, slows to the
 * nearest one below), and no Premium speed without Premium.
 */
export function resolveSpeed(picked: number | undefined, levels: readonly SpeedLevel[], premium: boolean): SpeedLevel {
  if (picked === undefined) return 1;
  // nothing offered at or below the pick: the slowest there is
  let best: SpeedLevel = levels[0] ?? 1;
  for (const level of levels) {
    if (level <= picked + 1e-6 && (premium || !isPremiumSpeed(level))) best = level;
  }
  return best;
}

/** the fastest speed the free tier gets */
export const MAX_FREE_SPEED: SpeedLevel = 1.5;

export function isPremiumSpeed(rate: number): boolean {
  return rate > MAX_FREE_SPEED;
}

/** the tempo a speed plays an exercise at, for labelling, e.g. 100 → 125 */
export function speedBpm(bpm: number, rate: number): number {
  return Math.round(bpm * rate);
}

/** which way a scale practised on its own sweeps through the keys first */
export type ScaleDirection = 'up' | 'down';

interface SpeedState {
  /** exercise id → rate; absent means the authored tempo */
  speeds: Record<string, SpeedLevel>;
  /** scale id → sweep direction; absent means up (lowest key first) */
  directions: Record<string, ScaleDirection>;
  /** a light haptic tap on every beat of a piano-roll run, for all exercises */
  metronome: boolean;
  setSpeed: (exerciseId: string, rate: SpeedLevel) => void;
  setDirection: (exerciseId: string, direction: ScaleDirection) => void;
  setMetronome: (on: boolean) => void;
}

export const useSpeedStore = create<SpeedState>()(
  persist(
    (set) => ({
      speeds: {},
      directions: {},
      metronome: false,
      setSpeed: (exerciseId, rate) => set((s) => ({ speeds: { ...s.speeds, [exerciseId]: rate } })),
      setDirection: (exerciseId, direction) =>
        set((s) => ({ directions: { ...s.directions, [exerciseId]: direction } })),
      setMetronome: (on) => set({ metronome: on }),
    }),
    {
      name: 'pitch-coach-melody-speeds',
      storage: createJSONStorage(() => mmkvStorage),
      version: 2,
      // v2 replaced the 1.25 step with 1.15 and 1.3: keep such a pick on the step just above
      migrate: (persisted, version) => {
        const state = persisted as Partial<SpeedState>;
        if (version < 2 && state.speeds) {
          const speeds = Object.fromEntries(
            Object.entries(state.speeds).map(([id, rate]) => [id, (rate as number) === 1.25 ? 1.3 : rate]),
          ) as Record<string, SpeedLevel>;
          return { ...state, speeds } as SpeedState;
        }
        return state as SpeedState;
      },
    },
  ),
);

export function directionFor(exerciseId: string): ScaleDirection {
  return useSpeedStore.getState().directions[exerciseId] === 'down' ? 'down' : 'up';
}

/**
 * The rate to run an exercise at: the singer's pick, else the authored
 * tempo, held to the speeds this exercise offers. A Premium speed picked
 * while subscribed drops to the fastest free one once Premium lapses — the
 * choice is kept for if they come back.
 */
export function speedFor(exerciseId: string, premium: boolean, notes: readonly TargetNote[]): SpeedLevel {
  return resolveSpeed(useSpeedStore.getState().speeds[exerciseId], speedLevelsFor(notes), premium);
}
