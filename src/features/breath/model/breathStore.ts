/**
 * The long-"sss" results, kept on this device only: the personal best and
 * the most recent tries. Not synced and not part of progress stats — the
 * breath exercise lives in the library on its own.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';

export interface BreathAttempt {
  /** when it was done, epoch ms */
  at: number;
  /** the hiss's length, seconds, to a tenth */
  seconds: number;
}

/** how many recent tries are kept */
const MAX_ATTEMPTS = 20;

interface BreathState {
  /** newest first */
  attempts: BreathAttempt[];
  /** the longest hiss ever, seconds; null before the first try */
  best: number | null;
  /** saves a try; returns whether it beat the previous best */
  record: (seconds: number, at?: number) => boolean;
}

export const useBreathStore = create<BreathState>()(
  persist(
    (set, get) => ({
      attempts: [],
      best: null,
      record: (seconds, at = Date.now()) => {
        const { best, attempts } = get();
        const isBest = best === null || seconds > best;
        set({
          attempts: [{ at, seconds }, ...attempts].slice(0, MAX_ATTEMPTS),
          best: isBest ? seconds : best,
        });
        return isBest;
      },
    }),
    {
      name: 'pitch-coach-breath',
      storage: createJSONStorage(() => mmkvStorage),
      version: 1,
      partialize: (s) => ({ attempts: s.attempts, best: s.best }),
    },
  ),
);

/** the personal best, seconds, or null */
export const useBreathBest = () => useBreathStore((s) => s.best);
