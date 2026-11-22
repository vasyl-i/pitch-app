/**
 * Pitch accuracy in words, for the free tier, which never sees raw cents
 * (hard constraint 6). Bands are the shared tolerance bands in `music.ts`.
 */
import { t } from '@/shared/i18n';
import { NOTICEABLE_CENTS, PERFECT_CENTS, SLIGHT_CENTS } from './music';

/** an average deviation ("Slightly off pitch"); direction is ignored */
export function offPitchWords(cents: number): string {
  const a = Math.abs(cents);
  if (a <= PERFECT_CENTS) return t('music.offPitch.onPitch');
  if (a <= SLIGHT_CENTS) return t('music.offPitch.slight');
  if (a <= NOTICEABLE_CENTS) return t('music.offPitch.noticeable');
  return t('music.offPitch.far');
}

/** one note's signed offset ("a little sharp"); positive cents = sharp */
export function noteOffsetWords(cents: number): string {
  const a = Math.abs(cents);
  if (a <= PERFECT_CENTS) return t('music.noteOffset.onPitch');
  if (a <= SLIGHT_CENTS) return t(cents > 0 ? 'music.noteOffset.slightSharp' : 'music.noteOffset.slightFlat');
  return t(cents > 0 ? 'music.noteOffset.sharp' : 'music.noteOffset.flat');
}

/** the average deviation as the viewer may see it: the figure for Premium, words otherwise */
export function avgOffLabel(cents: number, precise: boolean): string {
  return precise ? t('music.avgCentsOff', { cents: Math.round(cents) }) : offPitchWords(cents);
}
