/**
 * The ear-training session engine. Drives every exercise through one
 * lifecycle:
 *
 *   idle → preparing → playing → (waiting) → (countdown) → listening
 *        → evaluating → round-result → … → completed
 *
 * Reliability rules this engine enforces (each one was a live bug before):
 *
 * - A round cannot begin until playback is verifiably ready
 *   (`ensurePlaybackReady`) and, for singing exercises, the mic lease is
 *   held. Failures land as a friendly notice on the picker, never a silent
 *   round.
 * - Every async continuation (prompt end, countdown tick, window close,
 *   result advance) is tagged with a guard generation; any user action that
 *   changes course ("hear it again", End, tab blur) invalidates the
 *   generation first, so no stale timer can fire into the new state — the
 *   old code double-recorded rounds exactly this way.
 * - The live readout and the final verdict come from the same evaluator over
 *   the same capture log, so the score the user watched is the score they
 *   get.
 * - The mic must not outlive the session: a leaked lease would collide with
 *   the staff-practice screen's recorder. Released on completion, exit,
 *   unmount and failure.
 */
import { useEffect, useRef } from 'react';
import { promptRange, useProfileStore } from '@/entities/profile';
import { acquireMic, createThrottle, MicPermissionError, type MicLease, type PitchFrame } from '@/features/pitch-detection';
import { elapsedPracticeSeconds, useProgressStore } from '@/features/progress';
import { centsToGlowTier, micActive, micGlowTier, micRms } from '@/shared/lib/micRmsBus';
import { t } from '@/shared/i18n';
import { hapticMicReady, hapticTick, startCountIn, type CountIn } from '@/shared/audio';
import { track } from '@/shared/lib/analytics';
import { createSessionGuard } from '@/shared/lib/sessionGuard';
import { createSingCapture } from '../lib/capture';
import { summarizeSession, type RoundScore } from '../lib/evaluators';
import { buildEarSessionRecord } from '../lib/progressRecord';
import { createPromptPlayer, ensurePlaybackReady, PlaybackError } from '../lib/promptPlayer';
import { exerciseById } from './definitions';
import { useEarTrainingStore } from './earTrainingStore';
import type { PartialProgress } from '@/features/learning';
import type { EarRound, ExerciseDefinition, SingResponse } from './types';

const LIVE_EVAL_MS = 150;
/** how much longer than the exercise's own result time the mascot stays up */
const RESULT_HOLD_FACTOR = 1.5;
/** the result's staggered exit animations (last delay 600ms + 300ms fade); keep in sync with RoundVisuals */
const RESULT_EXIT_MS = 900;
/** the next round's screen is shown this long before the result has fully gone (its last element is already fading out) */
const SCREEN_LEAD_MS = 200;
/** between rounds, the prompt's sound waits this long after the screen switches, so it never plays ahead of the UI */
const SOUND_AFTER_SCREEN_MS = 250;
const DEFAULT_RESULT_MS = 1700;
const COUNTDOWN_STEP_MS = 800;
const WAIT_STEP_MS = 1000;
/** step-by-step rounds: once the last note is in, its circle stays up this long before the result */
const STEPS_DONE_HOLD_MS = 1500;

function friendlyStartupMessage(err: unknown): string {
  if (err instanceof MicPermissionError) {
    return t('earTraining.session.micNeeded');
  }
  if (err instanceof PlaybackError) {
    return t('earTraining.session.playbackFailed');
  }
  return t('earTraining.session.startFailed');
}

export function useEarTrainingSession() {
  const guardRef = useRef(createSessionGuard());
  const playerRef = useRef(createPromptPlayer());
  const captureRef = useRef(createSingCapture());
  const throttleRef = useRef(createThrottle(LIVE_EVAL_MS));
  const leaseRef = useRef<MicLease | null>(null);
  /** the running count-in (its tick sounds live on the audio clock) */
  const ticksRef = useRef<CountIn | null>(null);

  const defRef = useRef<ExerciseDefinition | null>(null);
  const difficultyRef = useRef<string | null>(null);
  const roundsRef = useRef<EarRound[]>([]);
  /** rounds this session runs — the drill's default unless the day's plan stretched it */
  const totalRoundsRef = useRef(0);
  /** wall-clock start of the current session, for its recorded practice time */
  const startedAtRef = useRef(Date.now());
  const currentRoundRef = useRef<EarRound | null>(null);
  const listeningRef = useRef(false);
  /** wall-clock time the current sing window opened */
  const windowOpenedAtRef = useRef(0);
  const previousPcRef = useRef<number | undefined>(undefined);

  const guard = guardRef.current;
  const player = playerRef.current;
  const capture = captureRef.current;
  const setStore = (partial: Parameters<ReturnType<typeof useEarTrainingStore.getState>['set']>[0]) =>
    useEarTrainingStore.getState().set(partial);

  /** invalidate everything in flight and get the generation for what's next */
  const freshGeneration = () => {
    cancelTicks();
    guard.invalidate();
    return guard.generation;
  };

  /** timers die with the generation, but scheduled tick audio has to be stopped */
  const cancelTicks = () => {
    ticksRef.current?.cancel();
    ticksRef.current = null;
  };

  const releaseLease = () => {
    const lease = leaseRef.current;
    leaseRef.current = null;
    return lease?.release() ?? Promise.resolve();
  };

  const stopEverything = () => {
    cancelTicks();
    guard.invalidate();
    player.cancel();
    listeningRef.current = false;
    micActive.value = false;
    micRms.value = 0;
    micGlowTier.value = 0;
    capture.reset();
    void releaseLease();
  };

  /** abort the session with a friendly banner on the picker */
  const failSession = (notice: string, micDenied = false) => {
    stopEverything();
    useEarTrainingStore.getState().reset();
    setStore({ notice, noticeMicDenied: micDenied });
  };

  useEffect(() => {
    return () => {
      stopEverything();
      useEarTrainingStore.getState().reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ----------------------------- mic ------------------------------ */

  const onFrame = (frame: PitchFrame) => {
    capture.push(frame);
    micRms.value = frame.rms;
    if (!listeningRef.current) return;
    const response = currentRoundRef.current?.response;
    if (!response || response.kind !== 'sing') return;
    if (!throttleRef.current(Date.now())) return;

    // the live readout IS the round evaluation, just run early. Step rounds are
    // evaluated through silence too: a step that times out moves on without a voice.
    const frames = capture.frames;
    const stepped = response.stepPrompts !== undefined;
    const score = frames.length > 0 || stepped ? response.evaluate(frames, windowElapsedSec()) : null;
    // step rounds glow by the note being sung now, not the ones already caught
    micGlowTier.value = centsToGlowTier((score?.step ? score.currentCents : score?.signedCents) ?? null);
    setStore({ live: { note: capture.live.note, score, outcomes: score?.notes ?? (score?.target ? [score.target] : null) } });
    if (score?.step && score.step.index >= score.step.total) finishSteps(score);
  };

  const windowElapsedSec = () => (Date.now() - windowOpenedAtRef.current) / 1000;

  /** every step is in: stop listening, leave the circles up a moment, then the result */
  const finishSteps = (score: RoundScore) => {
    const gen = freshGeneration(); // drops the window's own close timer
    listeningRef.current = false;
    micActive.value = false;
    micGlowTier.value = 0;
    capture.end();
    setStore({ phase: 'evaluating', live: { note: null, score, outcomes: score.notes ?? null } });
    guard.later(gen, () => showRoundResult(gen, score), STEPS_DONE_HOLD_MS);
  };

  async function ensureMic(gen: number) {
    if (leaseRef.current) return;
    const lease = await acquireMic({
      onFrame,
      onInterruption: (phase) => {
        // a phone call / Siri / alarm took the audio hardware mid-session
        if (phase !== 'began') return;
        const current = useEarTrainingStore.getState().phase;
        if (current !== 'idle' && current !== 'completed') {
          failSession(t('earTraining.session.interrupted'));
        }
      },
      onError: () => {
        failSession(t('earTraining.session.micProblem'));
      },
    });
    // the session may have ended (or restarted) while the recorder spun up;
    // a lease nobody owns must be released, not stored
    if (!guard.isCurrent(gen)) {
      void lease.release();
      return;
    }
    leaseRef.current = lease;
  }

  /* --------------------------- lifecycle --------------------------- */

  async function afterPrompt(gen: number, round: EarRound) {
    if (!guard.isCurrent(gen)) return;
    if (round.response.kind === 'choice') {
      setStore({ phase: 'listening', choices: round.response.options });
      return;
    }
    // Take the mic back *before* the count-in. Switching the audio session to
    // record takes a few hundred ms; done after the last tick it left the
    // final number hanging out of rhythm and the "sing now" haptic late.
    try {
      await ensureMic(gen);
      if (!guard.isCurrent(gen)) return;
      await ensurePlaybackReady({ micHeld: true });
    } catch (err) {
      if (guard.isCurrent(gen)) failSession(friendlyStartupMessage(err), err instanceof MicPermissionError);
      return;
    }
    if (!guard.isCurrent(gen)) return;
    if (round.response.holdSec) startWait(gen, round.response);
    else startCountdown(gen, round.response);
  }

  async function playPrompt(gen: number, round: EarRound, entering?: Parameters<typeof setStore>[0], exited?: Promise<void>) {
    listeningRef.current = false;
    capture.end();
    // Release the mic so iOS switches from playAndRecord to playback category,
    // which plays audio at full volume through the speaker.
    const needsMicLater = defRef.current?.needsMic ?? false;
    if (needsMicLater && leaseRef.current) {
      await releaseLease();
    }
    if (!guard.isCurrent(gen)) return;
    // With mic released, ensurePlaybackReady sets the louder playback category
    await ensurePlaybackReady({ micHeld: false });
    if (!guard.isCurrent(gen)) return;
    // the audio side is ready; the screen switches once the result has left it
    if (exited) await exited;
    if (!guard.isCurrent(gen)) return;
    setStore({ ...entering, phase: 'playing', countdown: null, waitSecondsLeft: null, choices: null, live: { note: null, score: null, outcomes: null }, promptDurationMs: round.prompt.length * 1000, promptStartedAt: Date.now() });
    if (exited) {
      // let the new screen render before the sound starts
      await new Promise<void>((resolve) => guard.later(gen, resolve, SOUND_AFTER_SCREEN_MS));
      if (!guard.isCurrent(gen)) return;
      setStore({ promptStartedAt: Date.now() }); // the progress ring follows the sound, not the screen
    }
    const handle = player.play(round.prompt);
    await handle.done;
    setStore({ promptDurationMs: null, promptStartedAt: null });
    await afterPrompt(gen, round);
  }

  /**
   * Run a ticking count down to the sing window. Each number and haptic fires
   * when its tick is actually heard (see `startCountIn`), so sound, screen and
   * haptic land together even if the audio engine stalls mid-count.
   */
  function runTicks(gen: number, steps: number, stepMs: number, show: (left: number) => void, done: () => void) {
    cancelTicks();
    ticksRef.current = startCountIn({
      count: steps,
      intervalSec: stepMs / 1000,
      onTick: (i) => {
        if (!guard.isCurrent(gen)) return;
        hapticTick();
        show(steps - i);
      },
      onDone: () => {
        ticksRef.current = null;
        if (guard.isCurrent(gen)) done();
      },
    });
  }

  function startWait(gen: number, response: SingResponse) {
    runTicks(
      gen,
      response.holdSec ?? 0,
      WAIT_STEP_MS,
      (left) => setStore({ phase: 'waiting', waitSecondsLeft: left }),
      () => void openSingWindow(gen, response)
    );
  }

  function startCountdown(gen: number, response: SingResponse) {
    runTicks(
      gen,
      response.countdownSec,
      COUNTDOWN_STEP_MS,
      (k) => setStore({ phase: 'countdown', countdown: k, waitSecondsLeft: null }),
      () => void openSingWindow(gen, response)
    );
  }

  async function openSingWindow(gen: number, response: SingResponse) {
    // normally reacquired before the count-in; this covers a lost lease
    if (!leaseRef.current) {
      try {
        await ensureMic(gen);
      } catch (err) {
        if (guard.isCurrent(gen)) failSession(friendlyStartupMessage(err), err instanceof MicPermissionError);
        return;
      }
      if (!guard.isCurrent(gen)) return;
    }
    capture.begin();
    windowOpenedAtRef.current = Date.now();
    listeningRef.current = true;
    micActive.value = true;
    hapticMicReady();
    setStore({ phase: 'listening', countdown: null, waitSecondsLeft: null });
    guard.later(
      gen,
      () => {
        listeningRef.current = false;
        micActive.value = false;
        capture.end();
        showRoundResult(gen, response.evaluate(capture.frames, response.windowMs / 1000));
      },
      response.windowMs
    );
  }

  function showRoundResult(gen: number, result: RoundScore) {
    const s = useEarTrainingStore.getState();
    setStore({
      phase: 'round-result',
      roundResult: result,
      resultLeaving: false,
      results: [...s.results, result],
      live: { note: null, score: null, outcomes: null },
    });
    const def = defRef.current;
    if (!def) return;
    guard.later(
      gen,
      () => {
        // hold is over: the result plays its exit animations
        setStore({ resultLeaving: true });
        if (useEarTrainingStore.getState().round >= totalRoundsRef.current) {
          guard.later(gen, completeSession, RESULT_EXIT_MS);
        } else {
          // prepare the next round while the result leaves, so it starts the
          // moment the last element is gone instead of after an empty screen
          const exited = new Promise<void>((resolve) => guard.later(gen, resolve, RESULT_EXIT_MS - SCREEN_LEAD_MS));
          void runRound(gen, exited);
        }
      },
      (def.resultMs ?? DEFAULT_RESULT_MS) * RESULT_HOLD_FACTOR
    );
  }

  /** `exited` resolves when the previous result has left the screen; the new round's UI waits for it, its audio prep doesn't */
  async function runRound(gen: number, exited?: Promise<void>) {
    const def = defRef.current;
    if (!def || !guard.isCurrent(gen)) return;
    // re-verified every round: an OS interruption between rounds can suspend
    // the context, and listening-only sessions have no mic engine to revive it
    try {
      await ensurePlaybackReady({ micHeld: false });
    } catch (err) {
      if (guard.isCurrent(gen)) failSession(friendlyStartupMessage(err), err instanceof MicPermissionError);
      return;
    }
    if (!guard.isCurrent(gen)) return;
    const range = promptRange(useProfileStore.getState().profile?.trainingRange ?? null);
    const round = def.makeRound({
      difficulty: difficultyRef.current,
      range,
      previousPc: previousPcRef.current,
    });
    previousPcRef.current = round.answerPc;
    roundsRef.current.push(round);
    currentRoundRef.current = round;
    // applied together with the phase change, so the previous result stays on
    // screen (matching the "Next" button) until the new round actually starts
    await playPrompt(gen, round, {
      round: useEarTrainingStore.getState().round + 1,
      instruction: round.instruction,
      stepPrompts: round.response.kind === 'sing' ? (round.response.stepPrompts ?? null) : null,
      roundResult: null,
      resultLeaving: false,
    }, exited);
  }

  function completeSession() {
    // free the mic for other features; retry re-acquires it
    void releaseLease();
    const results = useEarTrainingStore.getState().results;
    const summary = summarizeSession(results);
    const def = defRef.current;
    if (def && results.length > 0) {
      // On resume, roundsRef only has NEW rounds while results has ALL.
      // Pair roundsRef with the matching tail of results for tendency data.
      const resumedCount = results.length - roundsRef.current.length;
      const newResults = results.slice(resumedCount);
      useProgressStore
        .getState()
        .addSession(
          buildEarSessionRecord(
            def,
            difficultyRef.current,
            roundsRef.current,
            newResults,
            summary,
            Date.now(),
            elapsedPracticeSeconds(startedAtRef.current),
          ),
        );
    }
    setStore({ phase: 'completed', summary });
    track('session_completed', {
      exercise: def?.id ?? null,
      score: summary.overall,
      rounds: summary.totalRounds,
      correct_rounds: summary.correctRounds,
    });
  }

  /* ---------------------------- controls --------------------------- */

  /**
   * begin a session; difficulty defaults to the exercise's own default and
   * `rounds` to its own round count (a guided day may stretch it)
   */
  async function start(exerciseId: string, difficultyId?: string, resume?: PartialProgress, rounds?: number) {
    const def = exerciseById(exerciseId);
    if (!def) return;
    const gen = freshGeneration();
    player.cancel();
    listeningRef.current = false;
    capture.reset();

    defRef.current = def;
    difficultyRef.current = difficultyId ?? def.defaultDifficulty ?? null;
    roundsRef.current = [];
    totalRoundsRef.current = rounds ?? def.rounds;
    startedAtRef.current = Date.now();
    currentRoundRef.current = null;
    previousPcRef.current = resume?.lastAnswerPc;
    useEarTrainingStore.getState().reset();
    setStore({
      phase: 'preparing',
      exerciseId: def.id,
      difficultyId: difficultyRef.current,
      totalRounds: totalRoundsRef.current,
      ...(resume ? { round: resume.completedRounds, results: resume.results } : {}),
    });
    track('session_started', { exercise: def.id, difficulty: difficultyRef.current, rounds: totalRoundsRef.current });

    try {
      if (!def.needsMic) {
        // listening-only exercise: hand the hardware back
        await releaseLease();
      }
      if (!guard.isCurrent(gen)) return;
      // Mic exercises acquire the mic just before the sing window, not upfront,
      // so the prompt plays under the louder `playback` audio session category.
      await ensurePlaybackReady({ micHeld: false });
    } catch (err) {
      if (!guard.isCurrent(gen)) return;
      failSession(friendlyStartupMessage(err), err instanceof MicPermissionError);
      return;
    }
    if (!guard.isCurrent(gen)) return;
    void runRound(gen);
  }

  return {
    start,

    /** Snapshot current round progress for later resumption. */
    getProgress(): PartialProgress | null {
      const { round, results } = useEarTrainingStore.getState();
      if (round === 0) return null;
      return {
        completedRounds: results.length,
        results,
        lastAnswerPc: previousPcRef.current,
        savedAt: Date.now(),
      };
    },

    /**
     * Replay the current round's prompt. The round restarts cleanly (fresh
     * window, fresh countdown) — replaying can no longer race a pending
     * round-advance timer, which used to double-record results.
     */
    hearAgain() {
      const { phase } = useEarTrainingStore.getState();
      if (phase !== 'listening' && phase !== 'countdown' && phase !== 'waiting') return;
      const round = currentRoundRef.current;
      if (!round) return;
      const gen = freshGeneration();
      void playPrompt(gen, round);
    },

    /** answer button for choice exercises */
    answer(optionId: string) {
      const s = useEarTrainingStore.getState();
      const response = currentRoundRef.current?.response;
      if (s.phase !== 'listening' || !response || response.kind !== 'choice') return;
      const gen = freshGeneration();
      player.cancel();
      showRoundResult(gen, response.evaluate(optionId));
    },

    /** skip the round-result timer and immediately advance to the next round (or complete) */
    next() {
      const { phase } = useEarTrainingStore.getState();
      if (phase !== 'round-result') return;
      const def = defRef.current;
      if (!def) return;
      const gen = freshGeneration();
      if (useEarTrainingStore.getState().round >= totalRoundsRef.current) {
        completeSession();
      } else {
        // nothing left to wait out, but the sound still follows the screen
        void runRound(gen, Promise.resolve());
      }
    },

    /** play the correct answer (results screens); index defaults to the latest round */
    replayAnswer(roundIndex?: number) {
      const { phase } = useEarTrainingStore.getState();
      if (phase !== 'completed' && phase !== 'round-result') return;
      const rounds = roundsRef.current;
      const round = rounds[roundIndex ?? rounds.length - 1];
      if (!round) return;
      player.play(round.answerPrompt ?? round.prompt);
    },

    /** run the same exercise again at the same difficulty */
    retry() {
      const { exerciseId, difficultyId, totalRounds } = useEarTrainingStore.getState();
      if (exerciseId) void start(exerciseId, difficultyId ?? undefined, undefined, totalRounds);
    },

    /** abandon the session; releases the mic */
    exit() {
      stopEverything();
      useEarTrainingStore.getState().reset();
    },
  };
}
