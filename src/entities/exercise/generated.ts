/**
 * Exercise families built from data rather than written out note by note:
 * scales in several shapes, arpeggios, and interval drills.
 *
 * A family is a table of musical facts (the steps of a scale, the tones of a
 * chord) run through a small set of shapes. Adding a scale is one row; adding
 * a shape gives every scale a new exercise. Titles are still plain English
 * here and translated per id like the rest of the library, so each exercise
 * reads naturally in every language.
 *
 * Roots are chosen so the accidentals are sharps, because the staff renderer
 * spells every black key as a sharp (see shared/lib/staff).
 */
import type { ExerciseCategory } from './categories';
import { seq } from './sequence';
import type { Difficulty, Exercise } from './types';

type Pair = readonly [number, number, string?];

const C4 = 60;
const A3 = 57;
const E4 = 64;
const B3 = 59;
const G3 = 55;
const D4 = 62;

/** up and back down, one beat a note, the last one held */
function upAndBack(midis: readonly number[]): Pair[] {
  const down = midis.slice(0, -1).reverse();
  return [...midis, ...down].map((midi, i, all) => [midi, i === all.length - 1 ? 2 : 1] as const);
}

/** broken thirds climbing the scale (1-3, 2-4, 3-5 …), half a beat a note, top note held */
function brokenThirds(midis: readonly number[]): Pair[] {
  const pairs: Pair[] = [];
  for (let i = 0; i + 2 < midis.length; i++) pairs.push([midis[i], 0.5], [midis[i + 2], 0.5]);
  pairs.push([midis[midis.length - 1], 2]);
  return pairs;
}

const from = (root: number, steps: readonly number[]) => steps.map((s) => root + s);

interface Built {
  id: string;
  title: string;
  source: string;
  key: string;
  bpm: number;
  category: ExerciseCategory;
  difficulty: Difficulty;
  pattern?: Exercise['pattern'];
  hint?: string;
  pairs: readonly Pair[];
}

const build = ({ pairs, ...rest }: Built): Exercise => ({ ...rest, notes: seq(rest.bpm, pairs) });

// ---- free: more shapes for the everyday scales and triads ----------------

const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
const MINOR = [0, 2, 3, 5, 7, 8, 10, 12];

export const generatedBasicExercises: Exercise[] = [
  build({
    id: 'major-five-note', title: 'Major five-note scale', source: 'Warm-up · five notes', key: 'C major',
    bpm: 100, category: 'warmup', difficulty: 'easy', pattern: 'scale', pairs: upAndBack(from(C4, MAJOR.slice(0, 5))),
  }),
  build({
    id: 'minor-five-note', title: 'Minor five-note scale', source: 'Warm-up · five notes', key: 'A minor',
    bpm: 100, category: 'warmup', difficulty: 'easy', pattern: 'scale', pairs: upAndBack(from(A3, MINOR.slice(0, 5))),
  }),
  build({
    id: 'major-triad-short', title: 'Major triad', source: 'Warm-up · triad', key: 'C major',
    bpm: 92, category: 'warmup', difficulty: 'easy', pattern: 'arpeggio', pairs: upAndBack(from(C4, [0, 4, 7])),
  }),
  build({
    id: 'minor-triad-short', title: 'Minor triad', source: 'Warm-up · triad', key: 'A minor',
    bpm: 92, category: 'warmup', difficulty: 'easy', pattern: 'arpeggio', pairs: upAndBack(from(A3, [0, 3, 7])),
  }),
  build({
    id: 'fifth-jump', title: 'Fifth jump', source: 'Warm-up · leap', key: 'C major',
    bpm: 84, category: 'warmup', difficulty: 'easy', pattern: 'arpeggio',
    pairs: [[C4, 1], [C4 + 7, 1], [C4, 1], [C4 + 7, 1], [C4, 2]],
  }),
  build({
    id: 'octave-jump', title: 'Octave jump', source: 'Warm-up · leap', key: 'C major',
    bpm: 80, category: 'warmup', difficulty: 'medium', pattern: 'arpeggio',
    hint: 'Hear the top note in your head before you leave the bottom one.',
    pairs: [[C4, 1], [C4 + 12, 1], [C4, 1], [C4 + 12, 1], [C4, 2]],
  }),
  build({
    id: 'major-pentatonic-scale', title: 'Major pentatonic scale', source: 'Warm-up · five-tone scale', key: 'C major',
    bpm: 96, category: 'warmup', difficulty: 'easy', pattern: 'scale', pairs: upAndBack(from(C4, [0, 2, 4, 7, 9, 12])),
  }),
  build({
    id: 'minor-pentatonic-scale', title: 'Minor pentatonic scale', source: 'Warm-up · five-tone scale', key: 'A minor',
    bpm: 96, category: 'warmup', difficulty: 'medium', pattern: 'scale', pairs: upAndBack(from(A3, [0, 3, 5, 7, 10, 12])),
  }),
  build({
    id: 'major-scale-thirds', title: 'Major scale in thirds', source: 'Warm-up · broken thirds', key: 'C major',
    bpm: 92, category: 'warmup', difficulty: 'hard', pattern: 'scale',
    hint: 'Each pair skips a note. Keep the small steps between pairs as clean as the leaps.',
    pairs: brokenThirds(from(C4, MAJOR)),
  }),
  build({
    id: 'minor-scale-thirds', title: 'Minor scale in thirds', source: 'Warm-up · broken thirds', key: 'A minor',
    bpm: 92, category: 'warmup', difficulty: 'hard', pattern: 'scale', pairs: brokenThirds(from(A3, MINOR)),
  }),
];

// ---- premium: advanced scales --------------------------------------------

const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11, 12];
const MELODIC_MINOR = [0, 2, 3, 5, 7, 9, 11, 12];

const advancedScales: Exercise[] = [
  build({
    id: 'harmonic-minor-scale', title: 'A harmonic minor', source: 'Scale · minor with a raised 7th', key: 'A minor',
    bpm: 92, category: 'scales', difficulty: 'medium', pattern: 'scale',
    hint: 'The wide step between the 6th and the raised 7th gives this scale its colour. Sing it boldly.',
    pairs: upAndBack(from(A3, HARMONIC_MINOR)),
  }),
  build({
    id: 'harmonic-minor-thirds', title: 'Harmonic minor in thirds', source: 'Scale · broken thirds', key: 'A minor',
    bpm: 88, category: 'scales', difficulty: 'hard', pattern: 'scale', pairs: brokenThirds(from(A3, HARMONIC_MINOR)),
  }),
  build({
    id: 'melodic-minor-scale', title: 'A melodic minor', source: 'Scale · minor with raised 6th and 7th', key: 'A minor',
    bpm: 92, category: 'scales', difficulty: 'medium', pattern: 'scale', pairs: upAndBack(from(A3, MELODIC_MINOR)),
  }),
  build({
    id: 'blues-scale', title: 'A blues scale', source: 'Scale · minor pentatonic with a blue note', key: 'A minor',
    bpm: 88, category: 'scales', difficulty: 'medium', pattern: 'scale',
    hint: 'The blue note sits between the 4th and the 5th. Lean into it, then move on.',
    pairs: upAndBack(from(A3, [0, 3, 5, 6, 7, 10, 12])),
  }),
  build({
    id: 'whole-tone-scale', title: 'Whole-tone scale', source: 'Scale · whole steps only', key: 'C major',
    bpm: 84, category: 'scales', difficulty: 'hard', pattern: 'scale',
    hint: 'Every step is the same size and there is no home note to lean on. Count each one.',
    pairs: upAndBack(from(C4, [0, 2, 4, 6, 8, 10, 12])),
  }),
  build({
    id: 'major-pentatonic-thirds', title: 'Pentatonic skips', source: 'Scale · pentatonic pattern', key: 'C major',
    bpm: 92, category: 'scales', difficulty: 'medium', pattern: 'scale', pairs: brokenThirds(from(C4, [0, 2, 4, 7, 9, 12])),
  }),
  build({
    id: 'minor-pentatonic-thirds', title: 'Minor pentatonic skips', source: 'Scale · pentatonic pattern', key: 'A minor',
    bpm: 92, category: 'scales', difficulty: 'hard', pattern: 'scale', pairs: brokenThirds(from(A3, [0, 3, 5, 7, 10, 12])),
  }),
];

// ---- premium: more modes ---------------------------------------------------

const moreModes: Exercise[] = [
  build({
    id: 'e-phrygian-mode', title: 'E Phrygian', source: 'Mode · minor with a lowered 2nd', key: 'E phrygian',
    bpm: 92, category: 'modes', difficulty: 'hard', pattern: 'scale',
    hint: 'The very first step is a half step. Keep it small.',
    pairs: upAndBack(from(E4, [0, 1, 3, 5, 7, 8, 10, 12])),
  }),
  build({
    id: 'b-locrian-mode', title: 'B Locrian', source: 'Mode · lowered 2nd and 5th', key: 'B locrian',
    bpm: 88, category: 'modes', difficulty: 'hard', pattern: 'scale',
    pairs: upAndBack(from(B3, [0, 1, 3, 5, 6, 8, 10, 12])),
  }),
  build({
    id: 'd-dorian-thirds', title: 'Dorian in thirds', source: 'Mode · broken thirds', key: 'D dorian',
    bpm: 88, category: 'modes', difficulty: 'hard', pattern: 'scale', pairs: brokenThirds(from(D4, [0, 2, 3, 5, 7, 9, 10, 12])),
  }),
  build({
    id: 'g-mixolydian-thirds', title: 'Mixolydian in thirds', source: 'Mode · broken thirds', key: 'G mixolydian',
    bpm: 88, category: 'modes', difficulty: 'hard', pattern: 'scale', pairs: brokenThirds(from(G3, [0, 2, 4, 5, 7, 9, 10, 12])),
  }),
];

// ---- premium: jazz arpeggios ----------------------------------------------

const JAZZ_CHORDS: readonly { id: string; title: string; chord: string; key: string; root: number; tones: number[]; difficulty: Difficulty }[] = [
  { id: 'dominant-seventh-arpeggio', title: 'Dominant 7th arpeggio', chord: 'G7', key: 'G mixolydian', root: G3, tones: [0, 4, 7, 10, 12], difficulty: 'medium' },
  { id: 'half-diminished-arpeggio', title: 'Half-diminished arpeggio', chord: 'Bm7♭5', key: 'B locrian', root: B3, tones: [0, 3, 6, 10, 12], difficulty: 'hard' },
  { id: 'diminished-seventh-arpeggio', title: 'Diminished 7th arpeggio', chord: 'Bdim7', key: 'B locrian', root: B3, tones: [0, 3, 6, 9, 12], difficulty: 'hard' },
  { id: 'major-sixth-arpeggio', title: 'Major 6th arpeggio', chord: 'C6', key: 'C major', root: C4, tones: [0, 4, 7, 9, 12], difficulty: 'medium' },
  { id: 'minor-sixth-arpeggio', title: 'Minor 6th arpeggio', chord: 'Am6', key: 'A minor', root: A3, tones: [0, 3, 7, 9, 12], difficulty: 'medium' },
  { id: 'minor-ninth-arpeggio', title: 'Minor 9th arpeggio', chord: 'Am9', key: 'A minor', root: A3, tones: [0, 3, 7, 10, 14], difficulty: 'hard' },
  { id: 'dominant-ninth-arpeggio', title: 'Dominant 9th arpeggio', chord: 'G9', key: 'G mixolydian', root: G3, tones: [0, 4, 7, 10, 14], difficulty: 'hard' },
];

const jazzArpeggios: Exercise[] = JAZZ_CHORDS.map((c) =>
  build({
    id: c.id, title: c.title, source: `Jazz · ${c.chord}`, key: c.key,
    bpm: 88, category: 'jazz', difficulty: c.difficulty, pattern: 'arpeggio', pairs: upAndBack(from(c.root, c.tones)),
  }),
);

// ---- premium: intervals, up and down ---------------------------------------

const INTERVALS: readonly { slug: string; name: string; semitones: number; difficulty: Difficulty }[] = [
  { slug: 'minor-second', name: 'Minor second', semitones: 1, difficulty: 'medium' },
  { slug: 'major-second', name: 'Major second', semitones: 2, difficulty: 'easy' },
  { slug: 'minor-third', name: 'Minor third', semitones: 3, difficulty: 'easy' },
  { slug: 'major-third', name: 'Major third', semitones: 4, difficulty: 'easy' },
  { slug: 'perfect-fourth', name: 'Perfect fourth', semitones: 5, difficulty: 'easy' },
  { slug: 'tritone', name: 'Tritone', semitones: 6, difficulty: 'hard' },
  { slug: 'perfect-fifth', name: 'Perfect fifth', semitones: 7, difficulty: 'easy' },
  { slug: 'minor-sixth', name: 'Minor sixth', semitones: 8, difficulty: 'hard' },
  { slug: 'major-sixth', name: 'Major sixth', semitones: 9, difficulty: 'medium' },
  { slug: 'minor-seventh', name: 'Minor seventh', semitones: 10, difficulty: 'hard' },
  { slug: 'major-seventh', name: 'Major seventh', semitones: 11, difficulty: 'hard' },
  { slug: 'octave', name: 'Octave', semitones: 12, difficulty: 'medium' },
];

/** home, away, home, away, home — the same interval twice, so the second try can correct the first */
const there = (home: number, away: number): Pair[] => [[home, 1], [away, 1], [home, 1], [away, 1], [home, 2]];

const intervalDrills: Exercise[] = INTERVALS.flatMap((i) => [
  build({
    id: `interval-up-${i.slug}`, title: `${i.name} up`, source: 'Intervals · rising', key: 'C major',
    bpm: 80, category: 'intervals', difficulty: i.difficulty, pairs: there(C4, C4 + i.semitones),
  }),
  build({
    id: `interval-down-${i.slug}`, title: `${i.name} down`, source: 'Intervals · falling', key: 'C major',
    bpm: 80, category: 'intervals', difficulty: i.difficulty, pairs: there(C4 + 12, C4 + 12 - i.semitones),
  }),
]);

// ---- premium: agility, chromatic, belt, harmony ----------------------------

const moreAdvanced: Exercise[] = [
  build({
    id: 'five-note-run', title: 'Five-note run', source: 'Agility · fast scale', key: 'C major',
    bpm: 120, category: 'agility', difficulty: 'hard',
    hint: 'Light and quick. Think of the run as one gesture, not nine separate notes.',
    pairs: [...from(C4, [0, 2, 4, 5, 7, 5, 4, 2]).map((m) => [m, 0.5] as const), [C4, 2]],
  }),
  build({
    id: 'pentatonic-run', title: 'Pentatonic run', source: 'Agility · riff shape', key: 'A minor',
    bpm: 112, category: 'agility', difficulty: 'hard',
    pairs: [...from(A3, [12, 10, 7, 5, 3, 5, 7, 10]).map((m) => [m, 0.5] as const), [A3 + 12, 2]],
  }),
  build({
    id: 'turn-figure', title: 'Turns', source: 'Agility · ornament', key: 'C major',
    bpm: 104, category: 'agility', difficulty: 'hard',
    hint: 'A turn circles its main note: above, on, below, on. Keep all four even.',
    pairs: [
      ...from(C4, [5, 4, 2, 4]).map((m) => [m, 0.5] as const), [C4 + 4, 2],
      ...from(C4, [8, 7, 5, 7]).map((m) => [m, 0.5] as const), [C4 + 7, 2],
    ],
  }),
  build({
    id: 'chromatic-descent', title: 'Chromatic descent', source: 'Chromatic · half steps down', key: 'C chromatic',
    bpm: 84, category: 'chromatic', difficulty: 'hard',
    hint: 'Going down, half steps tend to shrink and the line ends up sharp. Take each one fully.',
    pairs: [...from(C4, [7, 6, 5, 4, 3, 2, 1]).map((m) => [m, 1] as const), [C4, 2]],
  }),
  build({
    id: 'belt-octave-call', title: 'Octave call', source: 'Belt · leap to a held note', key: 'C major',
    bpm: 66, category: 'belt', difficulty: 'hard',
    hint: 'Call the top note as if to someone across the street, supported from the ribs. Stop if your throat tightens.',
    pairs: [[C4, 1, 'Hey'], [C4 + 12, 3, 'Hey'], [D4, 1, 'Hey'], [D4 + 12, 4, 'Hey']],
  }),
  build({
    id: 'harmony-sixths', title: 'Sixths above', source: 'Harmony · sing the upper line', key: 'C major',
    bpm: 84, category: 'harmony', difficulty: 'hard',
    hint: 'You sing a sixth above the melody. Hold your own line while the other one moves.',
    pairs: [[C4 + 9, 2, 'Ah'], [C4 + 11, 2, 'Ah'], [C4 + 12, 2, 'Ah'], [C4 + 11, 2, 'Ah'], [C4 + 9, 4, 'Ah']],
  }),
  build({
    id: 'harmony-thirds-below', title: 'Thirds below', source: 'Harmony · sing the lower line', key: 'C major',
    bpm: 88, category: 'harmony', difficulty: 'hard',
    hint: 'The lower harmony is harder to hear than the upper one. Keep listening to yourself.',
    pairs: [[C4, 2, 'Ah'], [D4, 2, 'Ah'], [E4, 2, 'Ah'], [D4, 2, 'Ah'], [C4, 4, 'Ah']],
  }),
];

export const generatedAdvancedExercises: Exercise[] = [
  ...advancedScales,
  ...moreModes,
  ...jazzArpeggios,
  ...intervalDrills,
  ...moreAdvanced,
];
