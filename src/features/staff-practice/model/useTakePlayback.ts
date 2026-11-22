/**
 * Listen back to the take just sung.
 *
 * The take is the in-memory buffer kept by the pitch feature's take recorder
 * (see `takeRecorder`): never a file, never uploaded. This hook only plays it
 * through the shared audio context and reports whether it is sounding.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioManager } from 'react-native-audio-api';
import { lastTake, micSettled, renderTake } from '@/features/pitch-detection';
import { audioContext } from '@/shared/audio';
import { track } from '@/shared/lib/analytics';

/** shorter than this is a cough, not a take worth offering */
const MIN_TAKE_SEC = 1;

interface Stoppable {
  stop(): void;
  onEnded: (() => void) | null | undefined | ((event: never) => void);
}

export function useTakePlayback(): { available: boolean; playing: boolean; toggle: () => void } {
  const [playing, setPlaying] = useState(false);
  const sourceRef = useRef<Stoppable | null>(null);
  const take = lastTake();
  const available = !!take && take.samples.length / take.sampleRate >= MIN_TAKE_SEC;

  const stop = useCallback(() => {
    const source = sourceRef.current;
    sourceRef.current = null;
    if (source) {
      source.onEnded = null;
      try {
        source.stop();
      } catch {
        // already ended
      }
    }
    setPlaying(false);
  }, []);

  const play = useCallback(async () => {
    const current = lastTake();
    if (!current) return;
    try {
      // the mic has just been released: wait for that to land, then take the
      // session back for playback at full volume (as the preview stage does)
      await micSettled();
      AudioManager.setAudioSessionOptions({ iosCategory: 'playback', iosMode: 'default' });
      await AudioManager.setAudioSessionActivity(true);
      const ctx = audioContext();
      if (ctx.state === 'suspended') await ctx.resume();

      const rendered = renderTake(current, ctx.sampleRate);
      const buffer = ctx.createBuffer(1, rendered.length, ctx.sampleRate);
      buffer.copyToChannel(rendered, 0);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onEnded = () => {
        if (sourceRef.current === source) {
          sourceRef.current = null;
          setPlaying(false);
        }
      };
      sourceRef.current = source;
      source.start(ctx.currentTime);
      setPlaying(true);
      track('take_listened', { seconds: Math.round(current.samples.length / current.sampleRate) });
    } catch {
      sourceRef.current = null;
      setPlaying(false);
    }
  }, []);

  // leaving the results, or the next run starting, silences the take
  useEffect(() => stop, [stop]);

  return { available, playing, toggle: () => (sourceRef.current ? stop() : void play()) };
}
