import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioManager } from 'react-native-audio-api';
import type { TargetNote } from '@/entities/exercise';
import { micSettled } from '@/features/pitch-detection';
import { audioContext } from '@/shared/audio';
import { createMelodyPlayer, type MelodyPlayer } from '../lib/melodyPlayer';

/** a short beat before the first note, so the tap doesn't cut into it */
const PREVIEW_LEAD_IN_SEC = 0.3;

/**
 * Plays an exercise's melody once, before the exercise starts (its info
 * screen): no mic, no grading, no staff. Stops on a second tap, at the end,
 * and when the screen goes.
 */
export function useMelodyPreview(notes: TargetNote[], rate: number) {
  const [playing, setPlaying] = useState(false);
  const playerRef = useRef<MelodyPlayer | null>(null);
  /** bumped on every play and stop, so a play still setting up the session can tell it was cancelled */
  const runRef = useRef(0);

  const stop = useCallback(() => {
    runRef.current++;
    playerRef.current?.dispose();
    playerRef.current = null;
    setPlaying(false);
  }, []);

  const play = useCallback(async () => {
    stop();
    const run = runRef.current;
    setPlaying(true);
    try {
      // a mic release still landing would switch the session off under the melody
      await micSettled();
      AudioManager.setAudioSessionOptions({ iosCategory: 'playback', iosMode: 'default' });
      await AudioManager.setAudioSessionActivity(true);
      const ctx = audioContext();
      if (ctx.state === 'suspended') await ctx.resume();
    } catch {
      if (run === runRef.current) setPlaying(false);
      return;
    }
    if (run !== runRef.current) return;
    const player = createMelodyPlayer(
      notes,
      () => {
        if (playerRef.current !== player) return;
        player.dispose();
        playerRef.current = null;
        setPlaying(false);
      },
      { rate, leadIn: PREVIEW_LEAD_IN_SEC },
    );
    playerRef.current = player;
    player.start();
  }, [notes, rate, stop]);

  useEffect(() => stop, [stop]);

  return { playing, toggle: () => (playing ? stop() : void play()) };
}
