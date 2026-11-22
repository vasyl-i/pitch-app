/**
 * Vocal technique exercises: the gentle sounds a voice lesson opens with, the
 * long notes that build breath and steadiness, and the soft slides it ends on.
 *
 * All original material. Each one is an ordinary note-target exercise — the
 * pitch is graded exactly like a scale — and the *technique* lives in the
 * hint, which is shown before the exercise starts. That is deliberate: a lip
 * trill and an "ah" on the same five notes are the same pitches, and what
 * matters to the app is that they were sung in tune.
 *
 * Slides are written as their two end notes. A note is graded by the median
 * pitch over its length, so the glide on the way in or out does not count
 * against it as long as most of the note sits on the target.
 */
import { seq } from './sequence';
import type { Exercise } from './types';

const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72;

// ---- lip trills, humming, semi-occluded sounds ---------------------------
// All `easy`: this family opens a lesson, and a warm-up is never a challenge.

const lipTrillFive: Exercise = {
  id: 'lip-trill-five',
  title: 'Lip trill, five notes',
  source: 'Warm-up · lip trill',
  key: 'C major',
  bpm: 96,
  category: 'sovt',
  difficulty: 'easy',
  hint: 'Let your lips flutter loosely, like a motorboat, and carry the tune on that sound. Keep the air steady and the jaw relaxed.',
  notes: seq(96, [
    [C4, 1, 'Brr'], [D4, 1], [E4, 1], [F4, 1], [G4, 1], [F4, 1], [E4, 1], [D4, 1], [C4, 2],
  ]),
};

const hummingFive: Exercise = {
  id: 'humming-five',
  title: 'Humming, five notes',
  source: 'Warm-up · humming',
  key: 'C major',
  bpm: 92,
  category: 'sovt',
  difficulty: 'easy',
  hint: 'Lips closed, teeth apart. Hum gently and feel a buzz around your lips and nose. Stay quiet, there is no need to push.',
  notes: seq(92, [
    [C4, 1, 'Mm'], [D4, 1], [E4, 1], [F4, 1], [G4, 1], [F4, 1], [E4, 1], [D4, 1], [C4, 2],
  ]),
};

const lipTrillSlide: Exercise = {
  id: 'lip-trill-slide',
  title: 'Lip trill slide',
  source: 'Warm-up · lip trill',
  key: 'C major',
  bpm: 72,
  category: 'sovt',
  difficulty: 'easy',
  hint: 'On a lip trill, slide smoothly up to the higher note and back down, like a slow siren. Let the pitch glide without stepping.',
  notes: seq(72, [
    [C4, 2, 'Brr'], [G4, 2], [C4, 3],
  ]),
};

const ngSiren: Exercise = {
  id: 'ng-siren',
  title: 'Siren on "ng"',
  source: 'Warm-up · siren',
  key: 'C major',
  bpm: 66,
  category: 'sovt',
  difficulty: 'easy',
  hint: 'Hold the "ng" from the end of "sing" and glide up an octave and back, like a quiet siren. Keep it light all the way to the top.',
  notes: seq(66, [
    [C4, 2, 'Ng'], [C5, 2], [C4, 3],
  ]),
};

const strawThirds: Exercise = {
  id: 'straw-thirds',
  title: 'Straw thirds',
  source: 'Warm-up · straw',
  key: 'C major',
  bpm: 88,
  category: 'sovt',
  difficulty: 'easy',
  hint: 'Sing through a drinking straw, or round your lips as if around one. The narrow opening does the work, so keep the sound small and easy.',
  notes: seq(88, [
    [C4, 1, 'Ooh'], [E4, 1], [D4, 1], [F4, 1], [E4, 1], [G4, 1], [E4, 1], [C4, 2],
  ]),
};

// ---- long notes and breath ----------------------------------------------

const oneLongNote: Exercise = {
  id: 'one-long-note',
  title: 'One long note',
  source: 'Breath · sustained note',
  key: 'C major',
  bpm: 60,
  category: 'sustain',
  difficulty: 'easy',
  hint: 'Breathe low, into your belly, then hold one comfortable note. Keep it as steady as a straight line, from the first moment to the last.',
  notes: seq(60, [
    [E4, 8, 'Ah'],
  ]),
};

const longNoteSteps: Exercise = {
  id: 'long-note-steps',
  title: 'Three long notes',
  source: 'Breath · sustained notes',
  key: 'C major',
  bpm: 60,
  category: 'sustain',
  difficulty: 'easy',
  hint: 'Take a calm breath before each note. Land on the pitch straight away and keep it level until the end.',
  notes: seq(60, [
    [C4, 4, 'Ah'], [D4, 4, 'Ah'], [E4, 4, 'Ah'],
  ]),
};

const vowelChain: Exercise = {
  id: 'vowel-chain',
  title: 'Vowel chain',
  source: 'Breath · one pitch, five vowels',
  key: 'C major',
  bpm: 60,
  category: 'sustain',
  difficulty: 'medium',
  hint: 'One note, five vowels, one breath. Change the vowel with your tongue and lips only, and keep the pitch exactly where it is.',
  notes: seq(60, [
    [E4, 2, 'Ee'], [E4, 2, 'Eh'], [E4, 2, 'Ah'], [E4, 2, 'Oh'], [E4, 2, 'Ooh'],
  ]),
};

const longFifth: Exercise = {
  id: 'long-fifth',
  title: 'Long fifth',
  source: 'Breath · leap and hold',
  key: 'C major',
  bpm: 60,
  category: 'sustain',
  difficulty: 'medium',
  hint: 'Step up to the higher note and hold it. Keep the same easy volume on both notes, and do not let the long one drift flat.',
  notes: seq(60, [
    [C4, 3, 'Ah'], [G4, 6, 'Ah'],
  ]),
};

const slowPhrase: Exercise = {
  id: 'slow-phrase',
  title: 'One-breath phrase',
  source: 'Breath · slow five-note phrase',
  key: 'C major',
  bpm: 60,
  category: 'sustain',
  difficulty: 'medium',
  hint: 'Sing the whole phrase on a single breath. Spend the air evenly, so the last note is as steady as the first.',
  notes: seq(60, [
    [C4, 2, 'Ah'], [D4, 2], [E4, 2], [F4, 2], [G4, 2], [E4, 2], [C4, 3],
  ]),
};

// ---- cool-down -----------------------------------------------------------

const coolDownSigh: Exercise = {
  id: 'cool-down-sigh',
  title: 'Descending sigh',
  source: 'Cool-down · descending',
  key: 'C major',
  bpm: 76,
  category: 'cooldown',
  difficulty: 'easy',
  hint: 'Sing softly downwards on "ooh", like a relaxed sigh. Let each note be a little quieter than the one before.',
  notes: seq(76, [
    [G4, 2, 'Ooh'], [F4, 2], [E4, 2], [D4, 2], [C4, 3],
  ]),
};

const coolDownHum: Exercise = {
  id: 'cool-down-hum',
  title: 'Humming slide down',
  source: 'Cool-down · humming',
  key: 'C major',
  bpm: 66,
  category: 'cooldown',
  difficulty: 'easy',
  hint: 'Hum gently and slide down from the higher note to the lower one. Keep your shoulders and jaw loose.',
  notes: seq(66, [
    [G4, 3, 'Mm'], [C4, 4],
  ]),
};

const coolDownTrill: Exercise = {
  id: 'cool-down-trill',
  title: 'Lip trill descent',
  source: 'Cool-down · lip trill',
  key: 'C major',
  bpm: 84,
  category: 'cooldown',
  difficulty: 'easy',
  hint: 'A quiet lip trill down the scale to finish. This lets the voice settle after the harder work.',
  notes: seq(84, [
    [C5, 1, 'Brr'], [B4, 1], [A4, 1], [G4, 1], [F4, 1], [E4, 1], [D4, 1], [C4, 3],
  ]),
};

/** the sounds sung through closed or narrowed lips: lip trill, hum, "ng" */
const OCCLUDED_SOUNDS = new Set(['Brr', 'Mm', 'Ng']);

/**
 * Whether an exercise is sung on a semi-occluded sound — the `sovt` family,
 * or a note on a lip trill or hum anywhere else (the cool-down trill). Pitch
 * detection loosens for these: a lip trill's flutter and air bursts would
 * otherwise drop many of its frames.
 */
export function isSemiOccluded(exercise: Pick<Exercise, 'category' | 'notes'>): boolean {
  return exercise.category === 'sovt' || exercise.notes.some((n) => n.lyric !== undefined && OCCLUDED_SOUNDS.has(n.lyric));
}

export const techniqueExercises: Exercise[] = [
  lipTrillFive,
  hummingFive,
  lipTrillSlide,
  ngSiren,
  strawThirds,
  oneLongNote,
  longNoteSteps,
  vowelChain,
  longFifth,
  slowPhrase,
  coolDownSigh,
  coolDownHum,
  coolDownTrill,
];
