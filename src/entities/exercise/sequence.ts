import type { TargetNote } from './types';

/** Build sequential notes from [midi, beats, lyric?] triples at a given tempo. */
export function seq(bpm: number, pairs: readonly (readonly [number, number, string?])[]): TargetNote[] {
  const beat = 60 / bpm;
  let t = 0;
  return pairs.map(([midi, beats, lyric]) => {
    const note: TargetNote = { midi, start: +t.toFixed(3), duration: +(beats * beat).toFixed(3), lyric };
    t += beats * beat;
    return note;
  });
}
