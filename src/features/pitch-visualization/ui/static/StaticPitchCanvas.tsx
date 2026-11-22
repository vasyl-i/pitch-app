import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Group, Line, rect, useFont, vec } from '@shopify/react-native-skia';
import { whiteAlpha } from '@/shared/theme';
import { midiToName } from '@/shared/lib/music';
import { currentLanguage, formatLyric } from '@/shared/i18n';
import { useCanvasFont } from '@/shared/ui';
import { useLinearTransform, usePhraseClock, useScrollTransform } from '../../lib/usePhraseClock';
import { LABEL_MARGIN, usePianoRollLayout } from './usePianoRollLayout';
import { useTargetRects } from './useTargetRects';
import type { SharedValue } from 'react-native-reanimated';
import { useLiveTrailPaths, type LiveTrailFeed } from './useTrailPaths';
import { BeatLines, GuideTrailPaths, labelledPillWidth, PianoRollGrid, TargetBlocks } from './PianoRollLayers';
import { NOTE_GAP } from './useTargetRects';
import { LiveDot, type LivePitchValues } from './LiveDot';

export type { LivePitchValues };

/**
 * Piano roll for an exercise's melody.
 *
 * A short melody is on screen at once — fitted across the width, zoomed in
 * vertically on its pitches, its notes as pills filled once sung well — with a playhead sweeping across on the UI thread, the
 * sung trail drawn where it was sung, and the live pitch as a glowing dot.
 * One longer than `windowSec` (a whole song), or too dense for every pill to
 * hold its note name and sound, shows only part of itself and scrolls, on the UI thread too, keeping the playhead a little way in; the
 * pitch labels down the left stay put.
 */
export function StaticPitchCanvas({ live, currentTime, targets, sungNotes, rate = 1, bpm = 100, running = true, showNoteLabels = true, fitMidi, windowSec }: {
  /** the live pitch and the sung trail, as shared values: neither re-renders the canvas */
  live: LivePitchValues & {
    /** the newest sung samples, drawn as the trail on the UI thread (see useLiveTrailPaths) */
    trail: SharedValue<LiveTrailFeed>;
  };
  currentTime: number;
  targets: { start: number; duration: number; midi: number; lyric?: string }[];
  /** indices of the targets sung well so far, drawn filled */
  sungNotes?: ReadonlySet<number>;
  rate?: number;
  bpm?: number;
  running?: boolean;
  showNoteLabels?: boolean;
  /**
   * Pitches the vertical axis must cover besides the targets. Pin it across
   * runs of one pattern in different keys (a scale climbing a semitone per
   * round): fitted to the targets alone, every key would look identical.
   */
  fitMidi?: { low: number; high: number };
  /** the most phrase seconds shown at once; a longer melody scrolls */
  windowSec?: number;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = useCallback((e: { nativeEvent: { layout: { width: number; height: number } } }) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
  }, []);

  const { font: targetFont, fontFor: targetFontFor } = useCanvasFont(require('../../../../../assets/fonts/Satoshi-Medium.ttf'), 14, '500');
  const noteFont = useFont(require('../../../../../assets/fonts/Satoshi-Bold.ttf'), 11);
  const labelFont = useFont(require('../../../../../assets/fonts/Satoshi-Regular.ttf'), 9);

  // every pill wide enough for its note's name and sound: a melody too dense
  // to fit so scrolls, like a whole song
  const language = currentLanguage();
  const minNotePx = useMemo(() => {
    if (!showNoteLabels || !noteFont || !targetFont) return 0;
    let widest = 0;
    for (const n of targets) {
      const syllable = n.lyric ? formatLyric(n.lyric) : null;
      const sylFont = syllable ? (targetFontFor(syllable) ?? targetFont) : null;
      widest = Math.max(widest, labelledPillWidth(midiToName(n.midi, 'ascii'), syllable, noteFont, sylFont));
    }
    return widest + NOTE_GAP;
  }, [targets, showNoteLabels, noteFont, targetFont, targetFontFor, language]); // eslint-disable-line react-hooks/exhaustive-deps

  const layout = usePianoRollLayout({ targets, fitMidi, width: size.width, height: size.height, bpm, windowSec, minNotePx });
  // a scrolling roll builds only what is near the playhead, in steps of half
  // a window so the set changes a few times a window, not every frame
  const page = layout.scrolls ? Math.floor(Math.max(currentTime, 0) / (layout.shownDuration / 2)) : 0;
  const visible = useMemo(() => {
    if (!layout.scrolls) return undefined;
    const half = layout.shownDuration / 2;
    return { from: (page - 2) * half, to: (page + 3) * half };
  }, [layout.scrolls, layout.shownDuration, page]);
  const rects = useTargetRects(targets, layout, currentTime, visible, sungNotes);
  const openRects = useMemo(() => rects.filter((r) => !r.sung), [rects]);
  const sungRects = useMemo(() => rects.filter((r) => r.sung), [rects]);
  const beatLines = useMemo(
    () => (visible ? layout.beatLines.filter((b) => b.t >= visible.from && b.t <= visible.to) : layout.beatLines),
    [layout.beatLines, visible],
  );
  const paths = useLiveTrailPaths(live.trail, layout);
  // the playhead advances `rate` phrase-seconds per second: x = left margin + t · pxPerSec
  const time = usePhraseClock({ currentTime, rate, running, ready: layout.W > 0 });
  const playhead = useLinearTransform(time, layout.xOfTime(0), layout.pxPerSec);
  const scroll = useScrollTransform(time, {
    scrolls: layout.scrolls,
    totalSec: layout.totalDuration,
    shownSec: layout.shownDuration,
    pxPerSec: layout.pxPerSec,
  });
  return (
    <View style={styles.container} onLayout={onLayout}>
      {layout.H > 0 && (
        <Canvas style={StyleSheet.absoluteFill}>
          <PianoRollGrid rows={layout.rows} beatLines={NO_BEATS} W={layout.W} H={layout.H} semiH={layout.semiH} font={labelFont} />
          {/* everything on the time axis moves together; a scrolling roll is
              clipped so notes passing out never draw over the labels (a fitted
              one isn't, so the live dot's glow can spill at the very start) */}
          <Group clip={layout.scrolls ? rect(LABEL_MARGIN, 0, layout.W - LABEL_MARGIN, layout.H) : undefined}>
            <Group transform={scroll}>
              <BeatLines beatLines={beatLines} H={layout.H} />
              {/* notes still to sing sit under the sung line, so it shows over them;
                  notes sung well sit on top of it, so the reward isn't scribbled over */}
              <TargetBlocks rects={openRects} font={targetFont} fontFor={targetFontFor} noteFont={noteFont} showLabels={showNoteLabels} />
              <GuideTrailPaths paths={paths} />
              <TargetBlocks rects={sungRects} font={targetFont} fontFor={targetFontFor} noteFont={noteFont} showLabels={showNoteLabels} />
              {running && (
                <Group transform={playhead}>
                  <Line p1={vec(0, 0)} p2={vec(0, layout.H)} color={PLAYHEAD} strokeWidth={1.5} />
                </Group>
              )}
              <LiveDot live={live} transform={playhead} H={layout.H} midCenter={layout.midCenter} semiH={layout.semiH} />
            </Group>
          </Group>
        </Canvas>
      )}
    </View>
  );
}

const PLAYHEAD = whiteAlpha(0.3);
const NO_BEATS: never[] = [];

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 200 },
});
