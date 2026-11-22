import { useMemo } from 'react';
import type { Exercise } from '@/entities/exercise';
import { useStaffStore } from '@/features/staff-practice';

/**
 * How far through the run the playhead is, 0–1. A run sounds the phrase up to
 * three times (listen, sing along, on your own; a whole song only the
 * sing-along), each an equal share of the bar; within a pass it follows the
 * playhead's position in the phrase.
 */
export function useRunProgress(exercise: Exercise, singAlongOnly: boolean): number {
  const phraseSec = useMemo(() => exercise.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0), [exercise.notes]);
  return useStaffStore((s) => {
    if (s.status === 'finished') return 1;
    const within = phraseSec > 0 ? Math.min(1, Math.max(0, s.position / phraseSec)) : 0;
    if (singAlongOnly) return s.status === 'accompanied' ? within : 0;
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
  });
}
