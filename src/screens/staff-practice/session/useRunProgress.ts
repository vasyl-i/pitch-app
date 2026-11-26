import { useMemo } from 'react';
import { demoSeconds, type Exercise } from '@/entities/exercise';
import { useStaffStore, type RunMode } from '@/features/staff-practice';

/**
 * How far through the run the playhead is, 0–1. A run sounds the phrase up to
 * three times (listen, sing along, on your own; a whole song only the
 * sing-along), each an equal share of the bar; within a pass it follows the
 * playhead's position in the phrase. A song or
 * range run is heard (a range run only its first key) and then sung along
 * with: those two passes share the bar by their lengths. Whole percents, the
 * finest step the bar draws, so its caller re-renders only when the bar moves.
 */
export function useRunProgress(exercise: Exercise, { singAlongOnly, listenFirst }: RunMode): number {
  const phraseSec = useMemo(() => exercise.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0), [exercise.notes]);
  const demoSec = useMemo(() => (listenFirst ? demoSeconds(exercise) : 0), [exercise, listenFirst]);
  const runProgress = (s: ReturnType<typeof useStaffStore.getState>): number => {
    if (s.status === 'finished') return 1;
    const within = phraseSec > 0 ? Math.min(1, Math.max(0, s.position / phraseSec)) : 0;
    if (singAlongOnly) {
      const total = demoSec + phraseSec;
      if (total <= 0) return 0;
      if (s.status === 'accompanied') return (demoSec + within * phraseSec) / total;
      if (s.status === 'transition') return demoSec / total;
      if (s.status === 'listen') return Math.min(demoSec, Math.max(0, s.position)) / total;
      return 0;
    }
    switch (s.status) {
      case 'listen':
        return within / 3;
      case 'accompanied':
        return (1 + within) / 3;
      case 'transition':
      case 'listening':
        return 2 / 3;
      case 'running':
        return (2 + within) / 3;
      default:
        return 0;
    }
  };
  return useStaffStore((s) => Math.round(runProgress(s) * 100) / 100);
}
