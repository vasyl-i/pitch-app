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

/** a live trail: every sample of the phrase so far, only ever appended to; `epoch` moves on a clear */
export interface LiveTrailFeed {
  epoch: number;
  samples: PitchSample[];
}

/** a point closer than this to the last one drawn adds nothing visible, only stroking work */
const MIN_STEP_PX = 1.5;

/**
 * The trail is drawn in chunks of this much phrase time. Only the open chunk
 * (the newest) grows and is copied on each update; a closed chunk is never
 * touched again, and one that has scrolled out of view is dropped from what
 * is drawn. So a long phrase (a 90 s range run) costs about what a short one
 * does: the per-update copy stays a few seconds of line, not the whole run.
 */
const CHUNK_SEC = 4;

interface TrailBuild {
  epoch: number;
  key: string;
  /** how many of the feed's samples are drawn */
  drawn: number;
  /** the open chunk's index (floor(t / CHUNK_SEC)) and its paths */
  chunk: number;
  close: SkPath;
  far: SkPath;
  /** closed chunks still in view, oldest first */
  settled: { chunk: number; close: SkPath; far: SkPath }[];
  /** the previous sample's time: a gap after it breaks the line */
  prevT: number;
  /** the last point drawn and its colour, where the next segment starts */
  tip: { x: number; y: number; close: boolean } | null;
  /** where each path's current contour ends, so a run continues it instead of starting a new one */
  ends: { close: { x: number; y: number } | null; far: { x: number; y: number } | null };
}

const EMPTY_PATH = Skia.Path.Make();

/**
 * The sung trail as two colours, near the note and not (see guideColorForCents),
 * built on the UI thread from `feed`: each new sample extends the line the
 * frame it arrives, with no React render. A run of samples in one colour is
 * one contour (one stroke with joins, not a capped segment per sample), and
 * points under MIN_STEP_PX apart are skipped. The feed keeps every sample of
 * the phrase, so a new layout redraws it all; a new `epoch` (a new
 * stage) starts it over.
 *
 * Returned as the open chunk (`close`, `far`: updated with every sample) and
 * the closed chunks still on screen (`settledClose`, `settledFar`: updated
 * only when a chunk closes) — see CHUNK_SEC.
 */
export function useLiveTrailPaths(feed: SharedValue<LiveTrailFeed>, layout: PianoRollLayout) {
  const geometry = () => ({
    key: layout.key,
    H: layout.H,
    midCenter: layout.midCenter,
    semiH: layout.semiH,
    pxPerSec: layout.pxPerSec,
    // phrase seconds on screen at once: older chunks can't be seen
    shownSec: layout.shownDuration,
  });
  const geo = useSharedValue(geometry());
  if (geo.value.key !== layout.key || geo.value.shownSec !== layout.shownDuration) geo.value = geometry();
  const close = useSharedValue<SkPath>(EMPTY_PATH);
  const far = useSharedValue<SkPath>(EMPTY_PATH);
  const settledClose = useSharedValue<SkPath>(EMPTY_PATH);
  const settledFar = useSharedValue<SkPath>(EMPTY_PATH);
  const build = useSharedValue<TrailBuild | null>(null);

  useAnimatedReaction(
    () => ({ f: feed.value, g: geo.value }),
    ({ f, g }) => {
      if (g.H <= 0) return;
      let b = build.value;
      const fresh = !b || b.epoch !== f.epoch;
      // a new stage starts empty; a new layout redraws every sample kept
      let from = 0;
      let settledChanged = false;
      if (!b || fresh || b.key !== g.key) {
        b = {
          epoch: f.epoch,
          key: g.key,
          drawn: 0,
          chunk: -1,
          close: Skia.Path.Make(),
          far: Skia.Path.Make(),
          settled: [],
          prevT: -Infinity,
          tip: null,
          ends: { close: null, far: null },
        };
        build.value = b;
        settledChanged = true;
      } else {
        from = b.drawn;
      }
      const all = f.samples;
      if (!settledChanged && all.length === from) return;
      b.drawn = all.length;
      for (let i = from; i < all.length; i++) {
        const s = all[i];
        const chunk = Math.floor(s.t / CHUNK_SEC);
        if (chunk !== b.chunk) {
          // close the open chunk (if it drew anything) and open a new one;
          // the line carries on from the tip, as a new contour
          if (b.chunk >= 0 && (!b.close.isEmpty() || !b.far.isEmpty())) b.settled.push({ chunk: b.chunk, close: b.close, far: b.far });
          b.chunk = chunk;
          b.close = Skia.Path.Make();
          b.far = Skia.Path.Make();
          b.ends = { close: null, far: null };
          // keep what can still be on screen: a window back from the newest sample, plus a chunk of slack
          const oldest = Math.floor((s.t - g.shownSec) / CHUNK_SEC) - 1;
          while (b.settled.length > 0 && b.settled[0].chunk < oldest) b.settled.shift();
          settledChanged = true;
        }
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
      if (settledChanged) {
        // rare (once per chunk): join the closed chunks in view into one path per colour
        const sc = Skia.Path.Make();
        const sf = Skia.Path.Make();
        for (const c of b.settled) {
          sc.addPath(c.close);
          sf.addPath(c.far);
        }
        settledClose.value = sc;
        settledFar.value = sf;
      }
      // a new object, so the canvas sees the change; only the open chunk is copied
      close.value = b.close.copy();
      far.value = b.far.copy();
    },
  );
  return { close, far, settledClose, settledFar };
}
