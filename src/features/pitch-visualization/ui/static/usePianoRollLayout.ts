import { useMemo } from 'react';
import { midiToName, pitchClassOf } from '@/shared/lib/music';

type Target = { start: number; duration: number; midi: number };

/** the classic fit: padding round the notes, and never less than an octave tall */
const VERTICAL_PADDING_SEMITONES = 3;
const MIN_SPAN = 12;
/** how much closer than the classic fit the roll is drawn — bigger notes, easier to aim at */
const ZOOM = 2;
/** however close the zoom, the outermost notes keep this much room from the edges */
const FIT_MARGIN_SEMITONES = 1;
/** a row never grows taller than this, however few notes there are */
const MAX_SEMI_H = 44;
const BLACK_KEY_PCS = new Set([1, 3, 6, 8, 10]);
/** room for the note names down the left edge */
export const LABEL_MARGIN = 32;
const BEATS_PER_BAR = 4;

/**
 * The piano roll's geometry for its size: every target (and `fitMidi`) on
 * screen, a row per semitone drawn ZOOM× closer than a padded fit (capped so
 * every note still fits, and rows filling the height beyond the notes), and the whole phrase
 * across the width — or, given `windowSec` and a phrase longer than that,
 * that many seconds of it across the width, the rest scrolling past
 * (`scrolls`; see `useScrollTransform`). It scrolls too when fitting it all
 * would squeeze the shortest note under `minNotePx`.
 *
 * Everything is in *phrase* time — the seconds the melody is authored in —
 * because that is what the playhead and trail carry (players report
 * `elapsed × rate`). The rate only sets how fast the playhead travels.
 */
export function usePianoRollLayout({ targets, fitMidi, width: W, height: H, bpm, windowSec, minNotePx = 0 }: {
  targets: Target[];
  fitMidi?: { low: number; high: number };
  width: number;
  height: number;
  bpm: number;
  /** the most phrase seconds shown across the width at once */
  windowSec?: number;
  /**
   * The fewest px the shortest note may span. Where fitting the whole phrase
   * would draw it narrower, the roll zooms in and scrolls instead.
   */
  minNotePx?: number;
}) {
  const { fitLow, fitHigh } = useMemo(() => {
    if (!targets.length) return { fitLow: 54, fitHigh: 66 };
    const mids = targets.map((n) => n.midi);
    if (fitMidi) mids.push(fitMidi.low, fitMidi.high);
    return { fitLow: Math.min(...mids), fitHigh: Math.max(...mids) };
  }, [targets, fitMidi?.low, fitMidi?.high]); // eslint-disable-line react-hooks/exhaustive-deps

  const midCenter = (fitLow + fitHigh) / 2;
  // ZOOM× the classic fit (every note plus padding, at least an octave), but
  // never so close that a note leaves the screen, nor so close a row is huge
  const classicSpan = Math.max(MIN_SPAN, fitHigh - fitLow + VERTICAL_PADDING_SEMITONES * 2);
  const semiH = H > 0 ? Math.min((H / classicSpan) * ZOOM, H / (fitHigh - fitLow + FIT_MARGIN_SEMITONES * 2), MAX_SEMI_H) : 1;
  // rows to fill the height, however far that reaches past the notes
  const lowMidi = Math.floor(midCenter - H / semiH / 2);
  const highMidi = Math.ceil(midCenter + H / semiH / 2);

  const totalDuration = useMemo(() => (targets.length ? targets.reduce((end, n) => Math.max(end, n.start + n.duration), 0) : 1), [targets]);

  const shortest = useMemo(() => (targets.length ? Math.min(...targets.map((n) => n.duration)) : 0), [targets]);

  const usableW = W - LABEL_MARGIN - W * 0.03;
  // the window that keeps the shortest note at least minNotePx wide
  const roomyWindow = usableW > 0 && shortest > 0 && minNotePx > 0 ? (usableW * shortest) / minNotePx : Infinity;
  const shownMax = Math.min(windowSec ?? Infinity, roomyWindow);
  const scrolls = totalDuration > shownMax;
  const shownDuration = scrolls ? shownMax : totalDuration;
  const pxPerSec = usableW > 0 ? usableW / shownDuration : 1;
  const yOfMidi = (midi: number) => H / 2 - (midi - midCenter) * semiH;
  const xOfTime = (t: number) => LABEL_MARGIN + t * pxPerSec;

  const rows = useMemo(() => {
    if (!H || !W) return [];
    return Array.from({ length: highMidi - lowMidi + 1 }, (_, i) => {
      const midi = highMidi - i;
      const pc = pitchClassOf(midi);
      return { y: H / 2 - (midi - midCenter) * semiH - semiH / 2, height: semiH, isBlack: BLACK_KEY_PCS.has(pc), label: midiToName(midi, 'ascii'), isC: pc === 0 };
    });
  }, [H, W, lowMidi, highMidi, semiH, midCenter]);

  const beatLines = useMemo(() => {
    if (!W || !H) return [];
    const beatSec = 60 / bpm;
    return Array.from({ length: Math.floor(totalDuration / beatSec) + 1 }, (_, beat) => ({
      t: beat * beatSec,
      x: LABEL_MARGIN + beat * beatSec * pxPerSec,
      isBar: beat % BEATS_PER_BAR === 0,
    }));
  }, [W, H, bpm, pxPerSec, totalDuration]);

  // the layout's identity for caches built on it (the trail paths)
  const key = `${W}:${H}:${midCenter}:${semiH}:${pxPerSec}`;

  return { W, H, semiH, midCenter, pxPerSec, yOfMidi, xOfTime, rows, beatLines, key, scrolls, totalDuration, shownDuration };
}

export type PianoRollLayout = ReturnType<typeof usePianoRollLayout>;
