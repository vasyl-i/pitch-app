import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useClock } from '@shopify/react-native-skia';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

/**
 * Where a run's playhead is, as its owner publishes it, read without
 * re-rendering on every tick: a canvas that re-renders re-records everything
 * it draws, so it must only do so when what it draws changes.
 */
export interface Playhead {
  /** phrase time, seconds, at `updatedAt` */
  position(): number;
  /** epoch ms the position was stamped at; 0 before any playback */
  updatedAt(): number;
  subscribe(listener: () => void): () => void;
}

/** something discrete about the playhead (the note under it, the page it is on): re-renders only when that changes */
export function usePlayheadValue<T extends string | number | boolean>(playhead: Playhead, select: (t: number) => T): T {
  return useSyncExternalStore(playhead.subscribe, () => select(playhead.position()));
}

/** a published position this far (seconds of phrase) from where the clock has run to is a jump, not jitter */
const JUMP_SEC = 0.1;

/**
 * Phrase time on the UI thread, at the display's frame rate whatever the JS
 * thread is doing: the Skia clock, anchored once to the playhead and advancing
 * `rate` phrase-seconds per real second. It re-anchors when the published
 * position leaves that line (a restart, a new stage) or the rate changes, and
 * holds the published position while not running. The anchor is worked out on
 * the UI thread from the position's time stamp, so a busy thread on the way
 * doesn't put the playhead behind the sound.
 */
export function usePlayheadClock(playhead: Playhead, { rate = 1, running, ready }: {
  rate?: number;
  running: boolean;
  /** laid out: the first anchor waits for a size */
  ready: boolean;
}) {
  const clock = useClock();
  const offsetSec = useSharedValue(0);
  const rateSV = useSharedValue(rate);
  const runningSV = useSharedValue(false);
  const pausedSV = useSharedValue(0);
  /** the JS side's own record of the line the clock is on, so it never has to read the UI thread's */
  const anchor = useRef<{ position: number; at: number } | null>(null);

  const hold = useCallback(
    (position: number) => {
      scheduleOnUI(() => {
        'worklet';
        runningSV.value = false;
        pausedSV.value = position;
      });
    },
    [runningSV, pausedSV],
  );
  const run = useCallback(
    (position: number, at: number) => {
      scheduleOnUI(() => {
        'worklet';
        const now = position + ((Date.now() - at) / 1000) * rate;
        rateSV.value = rate;
        offsetSec.value = now - (clock.value / 1000) * rate;
        runningSV.value = true;
      });
    },
    [rate, clock, offsetSec, rateSV, runningSV],
  );

  // before the frame is shown: the roll must not appear scrolled to the old place
  useLayoutEffect(() => {
    if (running && ready) return;
    anchor.current = null;
    let last: number | null = null;
    const follow = () => {
      const position = playhead.position();
      if (position === last) return;
      last = position;
      hold(position);
    };
    follow();
    return playhead.subscribe(follow);
  }, [playhead, running, ready, hold]);

  useLayoutEffect(() => {
    if (!running || !ready) return;
    anchor.current = null;
    let seenAt = -1;
    const follow = () => {
      const position = playhead.position();
      const at = playhead.updatedAt();
      if (at === seenAt) return;
      seenAt = at;
      const a = anchor.current;
      // not started (a reset between stages): hold until it is
      if (at === 0) {
        anchor.current = null;
        hold(position);
        return;
      }
      if (a && Math.abs(position - (a.position + ((at - a.at) / 1000) * rate)) <= JUMP_SEC) return;
      anchor.current = { position, at };
      run(position, at);
    };
    follow();
    return playhead.subscribe(follow);
  }, [playhead, running, ready, rate, hold, run]);

  return useDerivedValue(() => (runningSV.value ? (clock.value / 1000) * rateSV.value + offsetSec.value : pausedSV.value));
}
