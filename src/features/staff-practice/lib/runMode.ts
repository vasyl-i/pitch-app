import { singsAlong, type Exercise } from '@/entities/exercise';

export interface RunMode {
  /** sung once, with the melody sounding; no unaided pass */
  singAlongOnly: boolean;
  /** opens with the listen step */
  listenFirst: boolean;
}

/**
 * Which stages a run has. A song or a range run is heard, then sung along
 * with; anything else is heard, then sung unaided. A whole song is too long to
 * hear through first, so it is only sung along with.
 */
export function runMode(exercise: Pick<Exercise, 'category' | 'demoNoteCount'>, whole: boolean): RunMode {
  return {
    singAlongOnly: whole || singsAlong(exercise),
    listenFirst: !whole || exercise.demoNoteCount !== undefined,
  };
}
