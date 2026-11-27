import type { Exercise } from '@/entities/exercise';

export interface RunMode {
  /** sung once, with the melody sounding; no unaided pass */
  singAlongOnly: boolean;
  /** opens with the listen step */
  listenFirst: boolean;
}

/**
 * Which stages a run has. Every piano-roll run is heard, then sung along
 * with: the melody keeps sounding while the singer sings, so a beginner is
 * never left without the line. A whole song is too long to hear through
 * first, so it is only sung along with.
 */
export function runMode(exercise: Pick<Exercise, 'demoNoteCount'>, whole: boolean): RunMode {
  return {
    singAlongOnly: true,
    listenFirst: !whole || exercise.demoNoteCount !== undefined,
  };
}
