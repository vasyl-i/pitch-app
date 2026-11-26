import { categoryMeta, demoSeconds, type Exercise } from '@/entities/exercise';
import { useTranslation } from '@/shared/i18n';

/** a round's time beyond singing the phrase: the preview's lead-in, the "your turn" card, the solo's wait */
const ROUND_OVERHEAD_SEC = 6;

/** about how long the exercise takes, in whole minutes (at least one) */
export function estimateMinutes(exercise: Exercise, rate: number, rounds: number, whole: boolean): number {
  const phraseSec = exercise.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0) / rate;
  // the preview and the unaided pass; a whole song is sung along once, a range
  // run too, after hearing its first key
  const listenSec = exercise.demoNoteCount === undefined ? 0 : demoSeconds(exercise) / rate + ROUND_OVERHEAD_SEC;
  const roundSec = whole ? phraseSec + listenSec : phraseSec * 2 + ROUND_OVERHEAD_SEC;
  // an endless sweep has no end: quote one round
  return Math.max(1, Math.round((roundSec * (Number.isFinite(rounds) ? rounds : 1)) / 60));
}

/** "Warm-up  ·  1 min  ·  Easy": the exercise's family, length and difficulty */
export function useExerciseMeta(exercise: Exercise, minutes: number): string {
  const { t } = useTranslation();
  return [
    categoryMeta(exercise.category).label,
    t('common.minutesShort', { count: minutes }),
    t(`exercise.difficulty.${exercise.difficulty}`),
  ].join('  ·  ');
}
