import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { acquireMic, DIAGNOSTICS_AVAILABLE, MicPermissionError, NO_HISS, type HissFeatures, type MicLease } from '@/features/pitch-detection';
import { micActive, micRms } from '@/shared/lib/micRmsBus';
import { hapticMicReady } from '@/shared/audio';
import { t } from '@/shared/i18n';
import { createHissTracker, type HissPhase } from '../lib/hissTracker';
import { useBreathStore } from './breathStore';

/** the screen's stage: before starting, one of the tracker's phases, or a mic failure */
export type HissStage = 'intro' | HissPhase | 'error';

/** the live timer and meter redraw at most this often; a phase change shows at once */
const UI_UPDATE_MS = 33;

export interface HissResult {
  seconds: number;
  isNewBest: boolean;
  /** the best before this try, null if it was the first */
  previousBest: number | null;
}

interface LiveState {
  stage: HissStage;
  elapsedMs: number;
  waitingMs: number;
  strength: number;
}

const INTRO: LiveState = { stage: 'intro', elapsedMs: 0, waitingMs: 0, strength: 0 };

/** a hiss's length as stored and shown: seconds to a tenth */
const toSeconds = (ms: number) => Math.round(ms / 100) / 10;

/**
 * One long-"sss" attempt: takes the mic with hiss features on, runs the
 * tracker on every frame, and saves the result when the hiss ends. A breath
 * cannot be paused, so anything that takes the mic away mid-attempt (a call,
 * the app going to the background) abandons it and returns to the intro.
 *
 * The audio is only measured, never kept, and never leaves the device.
 */
export function useHissSession() {
  const [live, setLive] = useState<LiveState>(INTRO);
  const [result, setResult] = useState<HissResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  /** dev builds only: the latest raw features, for tuning thresholds on a phone */
  const [debug, setDebug] = useState<HissFeatures>(NO_HISS);

  const leaseRef = useRef<MicLease | null>(null);
  const runRef = useRef(0);

  const releaseMic = useCallback(() => {
    void leaseRef.current?.release();
    leaseRef.current = null;
    micRms.value = 0;
    micActive.value = false;
  }, []);

  /** back to the intro, abandoning any attempt in progress */
  const reset = useCallback(() => {
    runRef.current++;
    releaseMic();
    setResult(null);
    setLive(INTRO);
  }, [releaseMic]);

  const start = useCallback(() => {
    if (leaseRef.current) return;
    const run = ++runRef.current;
    const tracker = createHissTracker();
    let lastUiAt = 0;
    let lastStage: HissStage = 'calibrating';
    setErrorMessage(null);
    setResult(null);
    setLive({ ...INTRO, stage: 'calibrating' });
    micActive.value = true;

    acquireMic({
      iosMode: 'measurement',
      hissFeatures: true,
      onInterruption: (phase) => {
        if (phase === 'began' && run === runRef.current) reset();
      },
      onFrame: (frame) => {
        if (run !== runRef.current || !frame.hiss) return;
        const state = tracker.push(frame.hiss, frame.when * 1000);
        micRms.value = frame.rms;

        if (state.phase === 'done') {
          runRef.current++;
          releaseMic();
          const seconds = toSeconds(state.elapsedMs);
          const previousBest = useBreathStore.getState().best;
          const isNewBest = useBreathStore.getState().record(seconds);
          setResult({ seconds, isNewBest, previousBest });
          setLive({ stage: 'done', elapsedMs: state.elapsedMs, waitingMs: 0, strength: 0 });
          return;
        }
        if (state.phase === 'tooNoisy') {
          runRef.current++;
          releaseMic();
          setLive({ ...INTRO, stage: 'tooNoisy' });
          return;
        }

        const now = Date.now();
        if (state.phase === lastStage && now - lastUiAt < UI_UPDATE_MS) return;
        lastUiAt = now;
        lastStage = state.phase;
        setLive({ stage: state.phase, elapsedMs: state.elapsedMs, waitingMs: state.waitingMs, strength: state.strength });
        if (DIAGNOSTICS_AVAILABLE) setDebug(frame.hiss);
      },
    })
      .then((lease) => {
        if (run !== runRef.current) {
          void lease.release();
          return;
        }
        leaseRef.current = lease;
        hapticMicReady();
      })
      .catch((err: unknown) => {
        if (run !== runRef.current) return;
        leaseRef.current = null;
        micActive.value = false;
        setLive({ ...INTRO, stage: 'error' });
        setErrorMessage(
          err instanceof MicPermissionError ? t('vocalRange.mic.required') : err instanceof Error ? err.message : t('breath.couldNotStart'),
        );
      });
  }, [releaseMic, reset]);

  // a breath can't be paused: leaving the app abandons the attempt
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next !== 'active' && leaseRef.current) reset();
    });
    return () => sub.remove();
  }, [reset]);

  useEffect(
    () => () => {
      runRef.current++;
      releaseMic();
    },
    [releaseMic],
  );

  return { ...live, result, errorMessage, debug, start, reset };
}
