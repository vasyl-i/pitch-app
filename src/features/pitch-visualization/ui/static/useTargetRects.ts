import { useMemo } from 'react';
import { midiToName } from '@/shared/lib/music';
import { currentLanguage, formatLyric } from '@/shared/i18n';
import type { PianoRollLayout } from './usePianoRollLayout';

type Target = { start: number; duration: number; midi: number; lyric?: string };

/** a note's pill height, as a share of its row */
export const PILL_HEIGHT = 0.8;
/** px between consecutive notes */
export const NOTE_GAP = 3;

/** the note sounding at phrase time `t`, -1 for none */
export function activeNoteIndex(notes: readonly Target[], t: number): number {
  return notes.findIndex((n) => t >= n.start && t < n.start + n.duration);
}

/**
 * Each target note's pill, the one at `activeIdx` marked active and the
 * ones sung well marked `sung`; rebuilt only when those change. With `visible` (a scrolling roll), only the
 * notes overlapping that stretch of phrase time are built — a whole song has
 * hundreds, and every block is a few Skia nodes.
 */
export function useTargetRects(
  targets: Target[],
  layout: PianoRollLayout,
  /** the note under the playhead (see activeNoteIndex), -1 for none */
  activeIdx: number,
  visible?: { from: number; to: number },
  /** indices of the notes already sung well, drawn filled */
  sungNotes?: ReadonlySet<number>,
) {
  const language = currentLanguage();
  return useMemo(() => {
    if (!targets.length || !layout.W) return [];
    return targets.flatMap((note, i) => {
      if (visible && (note.start + note.duration < visible.from || note.start > visible.to)) return [];
      const x = layout.xOfTime(note.start);
      // a pill a little shorter than its row, centred on the note's line
      const height = layout.semiH * PILL_HEIGHT;
      return [{
        x,
        // a hairline apart from the next note, so back-to-back pills read as two
        width: Math.max(2, layout.xOfTime(note.start + note.duration) - x - NOTE_GAP),
        y: layout.yOfMidi(note.midi) - height / 2,
        height,
        label: midiToName(note.midi, 'ascii'),
        // the sound to sing the note on ("la", "brr", a lyric), in the app language
        syllable: note.lyric ? formatLyric(note.lyric) : null,
        active: i === activeIdx,
        sung: sungNotes?.has(i) ?? false,
      }];
    });
  }, [targets, layout.key, activeIdx, visible?.from, visible?.to, language, sungNotes]); // eslint-disable-line react-hooks/exhaustive-deps
}

export type TargetRect = ReturnType<typeof useTargetRects>[number];
