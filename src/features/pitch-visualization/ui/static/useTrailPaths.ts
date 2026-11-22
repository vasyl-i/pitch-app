import { Skia, type SkPath } from '@shopify/react-native-skia';
import { useAnimatedReaction, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { CLOSE_CENTS, NOTICEABLE_CENTS, PERFECT_CENTS, SLIGHT_CENTS } from '@/shared/lib/music';
import { LABEL_MARGIN, type PianoRollLayout } from './usePianoRollLayout';

interface PitchSample {
  t: number;
  midi: number;
  cents: number | null;
}

export type BandPaths = Record<'lime' | 'yellow' | 'orange' | 'red' | 'gray', SkPath>;
/** the practice canvas's two colours (see guideColorForCents) */
export type GuidePaths = Record<'close' | 'far', SkPath>;

/** a gap longer than this in the samples breaks the line */
const MAX_JOIN_SEC = 0.25;

export const emptyPaths = (): BandPaths => ({
  lime: Skia.Path.Make(),
  yellow: Skia.Path.Make(),
  orange: Skia.Path.Make(),
  red: Skia.Path.Make(),
  gray: Skia.Path.Make(),
});

export function bandOf(paths: BandPaths, cents: number | null): SkPath {
  if (cents === null) return paths.gray;
  const a = Math.abs(cents);
  return a <= PERFECT_CENTS ? paths.lime : a <= SLIGHT_CENTS ? paths.yellow : a <= NOTICEABLE_CENTS ? paths.orange : paths.red;
}

/** a live trail as `publishTrail` writes it: the newest samples, `epoch` moving on a clear */
export interface LiveTrailFeed {
  epoch: number;
  samples: readonly PitchSample[];
}

/** a point closer than this to the last one drawn adds nothing visible, only stroking work */
const MIN_STEP_PX = 1.5;

interface TrailBuild {
  epoch: number;
  key: string;
  /** every sample of the phrase, kept for a rebuild on a new layout */
  all: PitchSample[];
  lastT: number;
  close: SkPath;
  far: SkPath;
  /** the previous sample's time: a gap after it breaks the line */
  prevT: number;
  /** the last point drawn and its colour, where the next segment starts */
  tip: { x: number; y: number; close: boolean } | null;
  /** where each path's current contour ends, so a run continues it instead of starting a new one */
  ends: { close: { x: number; y: number } | null; far: { x: number; y: number } | null };
}

const EMPTY_PATH = Skia.Path.Make();

/**
 * The sung trail as two paths, near the note and not (see guideColorForCents),
 * built on the UI thread from `feed`: each new sample extends the line the
 * frame it arrives, with no React render. A run of samples in one colour is
 * one contour (one stroke with joins, not a capped segment per sample), and
 * points under MIN_STEP_PX apart are skipped. Every sample is kept here for
 * the whole phrase, so a new layout redraws it all; a new `epoch` (a new
 * stage) starts it over.
 */
export function useLiveTrailPaths(feed: SharedValue<LiveTrailFeed>, layout: PianoRollLayout) {
  const geo = useSharedValue({ key: layout.key, H: layout.H, midCenter: layout.midCenter, semiH: layout.semiH, pxPerSec: layout.pxPerSec });
  if (geo.value.key !== layout.key) {
    geo.value = { key: layout.key, H: layout.H, midCenter: layout.midCenter, semiH: layout.semiH, pxPerSec: layout.pxPerSec };
  }
  const close = useSharedValue<SkPath>(EMPTY_PATH);
  const far = useSharedValue<SkPath>(EMPTY_PATH);
  const build = useSharedValue<TrailBuild | null>(null);

  useAnimatedReaction(
    () => ({ f: feed.value, g: geo.value }),
    ({ f, g }) => {
      if (g.H <= 0) return;
      let b = build.value;
      const fresh = !b || b.epoch !== f.epoch;
      // a new stage starts empty; a new layout redraws every sample kept
      let from = 0;
      if (!b || fresh || b.key !== g.key) {
        const keep = b && !fresh ? b : null;
        b = { epoch: f.epoch, key: g.key, all: keep ? keep.all : [], lastT: keep ? keep.lastT : -Infinity, close: Skia.Path.Make(), far: Skia.Path.Make(), prevT: -Infinity, tip: null, ends: { close: null, far: null } };
        build.value = b;
      } else {
        from = b.all.length;
      }
      for (const s of f.samples) {
        if (s.t > b.lastT) {
          b.all.push({ t: s.t, midi: s.midi, cents: s.cents });
          b.lastT = s.t;
        }
      }
      if (from > 0 && b.all.length === from) return;
      for (let i = from; i < b.all.length; i++) {
        const s = b.all[i];
        // y as in usePianoRollLayout's yOfMidi, x as its xOfTime
        const x = LABEL_MARGIN + s.t * g.pxPerSec;
        const y = g.H / 2 - (s.midi - g.midCenter) * g.semiH;
        const isClose = s.cents !== null && Math.abs(s.cents) <= CLOSE_CENTS;
        const tip = b.tip;
        const joined = s.t - b.prevT <= MAX_JOIN_SEC;
        b.prevT = s.t;
        if (!tip || !joined) {
          // a gap: nothing to join, the line starts afresh here
          b.tip = { x, y, close: isClose };
          continue;
        }
        if (isClose === tip.close && Math.abs(x - tip.x) < MIN_STEP_PX && Math.abs(y - tip.y) < MIN_STEP_PX) continue;
        const band = isClose ? 'close' : 'far';
        const path = b[band];
        const end = b.ends[band];
        if (!end || end.x !== tip.x || end.y !== tip.y) path.moveTo(tip.x, tip.y);
        path.lineTo(x, y);
        b.ends[band] = { x, y };
        b.tip = { x, y, close: isClose };
      }
      // a new object, so the canvas sees the change; the copy is cheap next to stroking
      close.value = b.close.copy();
      far.value = b.far.copy();
    },
  );
  return { close, far };
}
