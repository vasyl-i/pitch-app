import type { ExerciseCategory } from '@/entities/exercise';
import { translatedRecord } from '@/shared/i18n';

/**
 * How to sing an exercise that carries no technique note of its own: one line
 * per family, shown on the exercise's info screen. An exercise's own `hint` always
 * wins over this.
 */
export const HOW_TO_SING: Record<ExerciseCategory, string> = translatedRecord<ExerciseCategory>({
  sovt: 'staff.howTo.sovt',
  warmup: 'staff.howTo.warmup',
  sustain: 'staff.howTo.sustain',
  melody: 'staff.howTo.melody',
  cooldown: 'staff.howTo.cooldown',
  modes: 'staff.howTo.modes',
  scales: 'staff.howTo.scales',
  jazz: 'staff.howTo.jazz',
  intervals: 'staff.howTo.intervals',
  chromatic: 'staff.howTo.chromatic',
  agility: 'staff.howTo.agility',
  belt: 'staff.howTo.belt',
  harmony: 'staff.howTo.harmony',
});
