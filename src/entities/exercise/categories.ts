/**
 * The exercise category registry — the extension point for practice content.
 *
 * Adding a whole new family of exercises (say, "Riffs & runs" or "Vibrato
 * control") means one entry here plus the exercises themselves. The library
 * screen, the learning catalog, tier gating and the section ordering all read
 * from this registry, so none of them need editing.
 *
 * Tier lives on the *category*, not the exercise: "advanced material is
 * Premium" is a product rule, and pinning it per-exercise is how you end up
 * with one accidentally-free jazz arpeggio.
 *
 * Skill mappings are deliberately absent — those belong to the learning layer
 * (`features/learning/lib/catalog`), which sits above entities and may not be
 * imported from here.
 */
import { localizeContent } from '../../shared/i18n';

export type ExerciseCategory =
  // ---- free -----------------------------------------------------------
  | 'sovt'
  | 'warmup'
  | 'sustain'
  | 'melody'
  | 'cooldown'
  // ---- premium: the advanced practice library --------------------------
  | 'modes'
  | 'scales'
  | 'jazz'
  | 'intervals'
  | 'chromatic'
  | 'agility'
  | 'belt'
  | 'harmony';

export type ExerciseTier = 'free' | 'premium';

export interface ExerciseCategoryMeta {
  id: ExerciseCategory;
  /** section header in the practice library */
  label: string;
  /** one line on what this family trains */
  tagline: string;
  tier: ExerciseTier;
  /** ascending display order in the library */
  order: number;
  /**
   * Its fixed place in a lesson, when it has one: a `warmup` family opens a
   * day and a `cooldown` family closes it, and neither is used as core work.
   */
  lessonRole?: 'warmup' | 'cooldown';
  /**
   * How a guided lesson repeats it to fill the day's time: `once` — a single
   * run (listen, then sing it alone), since a tune belongs in its own key;
   * `ladder` — round after round, each a semitone higher, climbing through
   * the singer's range like a warm-up at the piano (see `keyLadder`).
   */
  repeats: ExerciseRepeat;
}

export type ExerciseRepeat = 'once' | 'ladder';

export const EXERCISE_CATEGORIES: readonly ExerciseCategoryMeta[] = localizeContent('exerciseCategory', [
  {
    id: 'sovt',
    label: 'Lip trills & humming',
    tagline: 'Gentle sounds that wake the voice up without strain.',
    tier: 'free',
    order: 5,
    repeats: 'ladder',
    lessonRole: 'warmup',
  },
  {
    id: 'sustain',
    label: 'Long notes & breath',
    tagline: 'Hold a note steady and make one breath last.',
    tier: 'free',
    order: 15,
    repeats: 'ladder',
  },
  {
    id: 'cooldown',
    label: 'Cool-down',
    tagline: 'Soft descending sounds to finish relaxed.',
    tier: 'free',
    order: 25,
    repeats: 'once',
    lessonRole: 'cooldown',
  },
  {
    id: 'scales',
    label: 'Advanced scales',
    tagline: 'Harmonic and melodic minor, blues, whole-tone and pentatonic patterns.',
    tier: 'premium',
    order: 35,
    repeats: 'ladder',
  },
  {
    id: 'intervals',
    label: 'Intervals',
    tagline: 'Every interval from a half step to an octave, rising and falling.',
    tier: 'premium',
    order: 45,
    repeats: 'ladder',
  },
  {
    id: 'warmup',
    label: 'Scales, arpeggios & warm-ups',
    tagline: 'Major and minor scales, triads, and gentle range openers.',
    tier: 'free',
    order: 10,
    repeats: 'ladder',
  },
  {
    id: 'melody',
    label: 'Melodies',
    tagline: 'Full tunes to practise pitch and rhythm together.',
    tier: 'free',
    order: 20,
    repeats: 'once',
  },
  {
    id: 'modes',
    label: 'Modes',
    tagline: 'Dorian, Lydian and Mixolydian — the colours beyond major and minor.',
    tier: 'premium',
    order: 30,
    repeats: 'ladder',
  },
  {
    id: 'jazz',
    label: 'Jazz & extended chords',
    tagline: 'Sevenths, ninths and the arpeggios that make jazz lines sit right.',
    tier: 'premium',
    order: 40,
    repeats: 'ladder',
  },
  {
    id: 'chromatic',
    label: 'Chromatic exercises',
    tagline: 'Half-step precision — the hardest intervals to pitch cleanly.',
    tier: 'premium',
    order: 50,
    repeats: 'ladder',
  },
  {
    id: 'agility',
    label: 'Agility, runs & melismas',
    tagline: 'Fast passages, riffs and runs that build a flexible voice.',
    tier: 'premium',
    order: 60,
    repeats: 'ladder',
  },
  {
    id: 'belt',
    label: 'Belt & mix voice',
    tagline: 'Power in the upper register, and a smooth path through the break.',
    tier: 'premium',
    order: 70,
    repeats: 'ladder',
  },
  {
    id: 'harmony',
    label: 'Harmony',
    tagline: 'Hold your line while another part moves against it.',
    tier: 'premium',
    order: 80,
    repeats: 'ladder',
  },
], (c) => c.id, ['label', 'tagline']);

const BY_ID = new Map(EXERCISE_CATEGORIES.map((c) => [c.id, c]));

export function categoryMeta(id: ExerciseCategory): ExerciseCategoryMeta {
  const meta = BY_ID.get(id);
  if (!meta) throw new Error(`Unknown exercise category: ${id}`);
  return meta;
}

export function categoryTier(id: ExerciseCategory): ExerciseTier {
  return categoryMeta(id).tier;
}

export function categoryRepeats(id: ExerciseCategory): ExerciseRepeat {
  return categoryMeta(id).repeats;
}

/** categories in display order, optionally limited to one tier */
export function categoriesInOrder(tier?: ExerciseTier): ExerciseCategoryMeta[] {
  return EXERCISE_CATEGORIES.filter((c) => tier === undefined || c.tier === tier).sort((a, b) => a.order - b.order);
}
