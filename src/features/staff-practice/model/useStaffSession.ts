/**
 * React wiring for a staff-practice run.
 *
 * The run itself — the three stages, the handovers, the vocal onset, grading,
 * the silent-room timeout — lives in `runController`, which is plain and
 * testable. This hook only owns what React owns: building the three players,
 * tracking the output route, holding the mic lease for the screen's lifetime,
 * and tearing everything down on unmount.
 */
import { useEffect, useRef } from 'react';
import { InteractionManager, Platform } from 'react-native';
import { AudioManager } from 'react-native-audio-api';
import { categoryRepeats, demoNotes, isSemiOccluded, soundedNotes, type Exercise, type PhraseSummary } from '@/entities/exercise';
import { recordObservedNote } from '@/entities/profile';
import { acquireMic, clearTake, micSettled, MicPermissionError, startTake, stopTake, type MicLease } from '@/features/pitch-detection';
import { micActive, micGlowTier } from '@/shared/lib/micRmsBus';
import { hapticMicReady } from '@/shared/audio';
import { audioContext, audioNow, createToneGroup, watchOutputRoute } from '@/shared/audio';
import { createMelodyPlayer } from '../lib/melodyPlayer';
import { createRunController, TRANSITION_MS, type RunStage } from './runController';
import { useStaffStore } from './staffStore';
import type { RunMode } from '../lib/runMode';
import { t } from '@/shared/i18n';

export interface StaffSessionControls {
  restart: () => void;
  /** jump from the listen (preview) stage straight to singing */
  skipListen: () => void;
  /** a sing-along-only run left part-way: its score so far, if enough was sung (see `RunController.partialSummary`) */
  partialSummary: () => PhraseSummary | null;
}

/** the starting-note cue: a beat after the "your turn" card fades in */
const CUE_DELAY_SEC = 0.25;
/** long enough to lock onto, short enough to be gone well before the mic opens */
const CUE_DURATION_SEC = 0.9;

/**
 * How much louder the sing-along accompaniment plays on the iPhone speaker.
 * While the mic records, iOS runs the `playAndRecord` session, which is far
 * quieter on the speaker than the `playback` session the Listen stage uses.
 * This lifts it back to a little under the Listen level, not all the way, so
 * the mic hears less of the guide. Headphones need no lift.
 */
const SPEAKER_SING_ALONG_BOOST = 2;

/** the accompaniment's boost for the current output route */
const singAlongBoost = () =>
  Platform.OS === 'ios' && !useStaffStore.getState().outputIsolated ? SPEAKER_SING_ALONG_BOOST : 1;

/**
 * Whether the "your turn" card sounds the first note. Scales and arpeggios
 * move to a new key every round, so the singer needs to hear where this one
 * starts; a song is sung in the key just heard.
 */
export function cuesStartingNote(exercise: Exercise): boolean {
  return categoryRepeats(exercise.category) === 'ladder';
}

/**
 * The preview's silent lead-in. Its first `LISTEN_CARD_SEC` carry the
 * "Listen to the example" card over the roll (see `useListenIntro`), the
 * rest show the roll itself before the first note sounds.
 */
export const LISTEN_LEAD_IN_SEC = 2.4;
/** how long the "listen" card holds: as long as the "your turn" one */
export const LISTEN_CARD_SEC = TRANSITION_MS / 1000;

/**
 * Whether the "listen" card is up: from the run's mount, through loading,
 * and through the first part of the preview's lead-in. A selector, so the screen re-renders
 * when it flips, not with every playhead tick.
 */
export function useListenIntro(rate: number, enabled: boolean): boolean {
  return useStaffStore(
    (s) =>
      enabled &&
      // 'idle' too: the store passes through it as the run mounts and again as
      // `startRun` resets before the preview begins. Dropping the card there
      // made it unmount and fade back in twice — a double blink
      (s.status === 'idle' || s.status === 'loading' || (s.status === 'listen' && s.position < (LISTEN_CARD_SEC - LISTEN_LEAD_IN_SEC) * rate)),
  );
}

export function useStaffSession(exercise: Exercise, rate = 1, { singAlongOnly, listenFirst }: RunMode): StaffSessionControls {
  const restartRef = useRef<() => void>(() => {});
  const skipListenRef = useRef<() => void>(() => {});
  const partialRef = useRef<() => PhraseSummary | null>(() => null);
  const exerciseIdRef = useRef<string | null>(null);

  // the screen is leaving: drop its feedback. Not in the run's own cleanup,
  // which also runs on a speed change and must leave the screen as it is
  useEffect(() => () => useStaffStore.getState().reset(), []);

  useEffect(() => {
    const store = useStaffStore.getState();
    // A new speed picked during the preview rebuilds the players at it, but
    // restarts in place: the screen stays in its listening state rather than
    // blanking through 'loading', so only the playhead jumps back
    let warm = exerciseIdRef.current === exercise.id && store.status === 'listen';
    exerciseIdRef.current = exercise.id;
    if (!warm) {
      store.reset();
      store.setStatus('loading');
    }

    let lease: MicLease | null = null;
    let disposed = false;

    /**
     * Whether the app's output is currently inaudible to the microphone.
     *
     * No longer decides whether anything plays — the accompaniment is always
     * audible. It drives the screen's headphone hint only: on the built-in
     * speaker the mic hears the guide, so the assisted stage's score is
     * inflated, and the singer deserves to be told the cheap way to avoid it.
     */
    const unwatchRoute = watchOutputRoute((isPrivate) => {
      useStaffStore.getState().setOutputIsolated(isPrivate);
    });

    // Three timelines over one exercise, differing only in what they sound.
    //
    //   demo          — audible; grades nothing, so it gates the mic freely.
    //   accompaniment — audible, and deliberately *not* gating: stage 2 is a
    //                   sing-along, so playback and capture must overlap. See
    //                   `gatesMicrophone` for what that costs on a speaker.
    //   solo          — schedules nothing, ever. The unaided pass has no
    //                   oscillator to leak from at all.
    // A long exercise's demo is only its first section (see `demoNotes`).
    const demo = createMelodyPlayer(demoNotes(exercise), () => controller.referenceFinished(), { rate, leadIn: LISTEN_LEAD_IN_SEC });
    const accompaniment = createMelodyPlayer(soundedNotes(exercise), () => controller.accompanimentFinished(), {
      rate,
      volume: 0.85,
      gatesMicrophone: false,
      boost: singAlongBoost,
    });
    const solo = createMelodyPlayer(exercise.notes, () => controller.phraseFinished(), {
      rate,
      silent: true,
    });

    const cue = createToneGroup();
    const firstNote = exercise.notes[0];
    const cueSolo = cuesStartingNote(exercise) && firstNote
      ? () => {
          cue.cancel();
          cue.schedule({ midi: firstNote.midi, at: audioNow() + CUE_DELAY_SEC, duration: CUE_DURATION_SEC, volume: 0.55 });
        }
      : undefined;

    // Declared early so closures below can reference it; assigned after creation.
    let controller: ReturnType<typeof createRunController>;

    /** Release the mic lease so the audio session can switch to playback. */
    const releaseLease = async () => {
      if (!lease) return;
      // cleared before the await, so a restart racing the release acquires a
      // fresh lease instead of trusting the one being torn down
      const releasing = lease;
      lease = null;
      micActive.value = false;
      await releasing.release();
    };

    /** Acquire the mic for recording stages. */
    const acquireLease = async () => {
      if (lease || disposed) return;
      lease = await acquireMic({
        onFrame: controller.onFrame,
        voiceGate: controller.voiceGate,
        occludedVoicing: isSemiOccluded(exercise),
      });
      if (disposed) {
        void lease.release();
        lease = null;
        return;
      }
      micActive.value = true;
      hapticMicReady();
    };

    /**
     * Before the listen (demo) stage, release the mic and switch to playback
     * category so iOS plays audio at full volume. Before accompanied/solo,
     * re-acquire the mic — pitchEngine will set playAndRecord back.
     */
    const onBeforeStage = async (nextStage: RunStage) => {
      if (disposed) return;
      if (nextStage === 'listen') {
        await releaseLease();
        await micSettled();
        // Switch to playback category for full-volume demo
        AudioManager.setAudioSessionOptions({ iosCategory: 'playback', iosMode: 'default' });
        await AudioManager.setAudioSessionActivity(true);
        const ctx = audioContext();
        if (ctx.state === 'suspended') await ctx.resume();
      } else if (nextStage === 'accompanied' || nextStage === 'solo') {
        if (!lease) await acquireLease();
        // a graded pass is beginning: keep it, so it can be heard back afterwards
        startTake();
      }
    };

    controller = createRunController({
      exercise,
      demo,
      accompaniment,
      solo,
      store: {
        reset: () => {
          const staff = useStaffStore.getState();
          if (!warm) return staff.reset();
          // once: the warm restart's own reset keeps the listening status
          warm = false;
          const { status } = staff;
          staff.reset();
          staff.setStatus(status);
        },
        clearStageFeedback: () => useStaffStore.getState().clearStageFeedback(),
        setStatus: (status) => {
          useStaffStore.getState().setStatus(status);
          if (status === 'no-input' || status === 'error') {
            clearTake();
            void releaseLease();
          }
        },
        setPlayback: (patch) => useStaffStore.getState().setPlayback(patch),
        setPitch: (patch) => useStaffStore.getState().setPitch(patch),
        addResult: (result) => useStaffStore.getState().addResult(result),
        setAccompaniedSummary: (summary) => useStaffStore.getState().setAccompaniedSummary(summary),
        setSummary: (summary, comparison) => {
          useStaffStore.getState().setSummary(summary, comparison);
          stopTake();
          // the run is over: free the mic now rather than when the screen
          // unmounts, which a "Continue" replace only does after the next
          // exercise has already started sounding its prompt
          void releaseLease();
        },
      },
      onWellSungNote: recordObservedNote,
      onBeforeStage,
      onStageFailed: (err) => failStart(err),
      cueSolo,
      singAlongOnly,
      listenFirst,
    });

    /** the run couldn't start or reach a stage: say why, never with a raw native message */
    function failStart(err: unknown) {
      if (disposed) return;
      void releaseLease();
      if (err instanceof MicPermissionError) {
        useStaffStore.getState().setError(t('vocalRange.mic.required'), true);
      } else {
        console.warn('[staff] run failed to start', err);
        useStaffStore.getState().setError(t('staff.couldNotStart'));
      }
    }

    const begin = async () => {
      try {
        // a mic release still landing (the previous exercise, or the previous
        // key of a guided scale) would switch the session off under the preview
        await micSettled();
        if (disposed) return;
        // Don't acquire mic yet — the demo stage doesn't need it.
        // Switch to playback category for full-volume demo playback.
        AudioManager.setAudioSessionOptions({ iosCategory: 'playback', iosMode: 'default' });
        await AudioManager.setAudioSessionActivity(true);
        const ctx = audioContext();
        if (ctx.state === 'suspended') await ctx.resume();
        if (disposed) return;
        controller.startRun();
      } catch (err: unknown) {
        failStart(err);
      }
    };

    restartRef.current = () => {
      cue.cancel();
      controller.startRun();
    };
    skipListenRef.current = () => controller.skipListen();
    partialRef.current = () => controller.partialSummary();

    // Defer mic acquisition until the screen transition animation finishes —
    // AudioRecorder creation and audio session setup are heavy native calls
    // that block the JS thread and cause the slide-in to stutter. A warm
    // restart has no transition to wait for.
    const task = warm
      ? { cancel: () => {} }
      : InteractionManager.runAfterInteractions(() => {
          void begin();
        });
    if (warm) void begin();

    return () => {
      task.cancel();
      disposed = true;
      // the take belongs to the run that is ending
      clearTake();
      unwatchRoute();
      controller.dispose();
      cue.cancel();
      demo.dispose();
      accompaniment.dispose();
      solo.dispose();
      void lease?.release();
      micActive.value = false;
      micGlowTier.value = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id, rate]);

  return { restart: () => restartRef.current(), skipListen: () => skipListenRef.current(), partialSummary: () => partialRef.current() };
}
