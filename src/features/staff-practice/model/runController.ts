/**
 * The staff-practice run as a plain state machine — no React, no native audio.
 *
 * A run teaches one phrase in three stages, each with less help than the last:
 *
 *   1. **Listen** — the reference sounds and the staff animates with it. The
 *      playhead moves, note tiles light up, the keyboard follows. Nothing is
 *      graded and the microphone is ignored outright; this stage exists to show
 *      the singer both the melody and where its notes live.
 *   2. **Accompanied** — the reference sounds *again* and the singer sings over it.
 *      Now both pipelines run at once: the accompaniment clocks the timeline,
 *      the microphone is graded. This pass is scored.
 *   3. **Solo** — the app is silent. The phrase clock starts on the singer's
 *      *first actual note*, so the timeline can only advance because someone
 *      sang. This pass is the one recorded to progress.
 *
 * Between 2 and 3 sits a short praise beat, and after 3 the two scores are
 * compared.
 *
 * ## The two pipelines
 *
 * Playback and microphone are kept strictly apart, and stage 2 is the reason
 * the separation has to be structural rather than a convention:
 *
 *   - **Playback** drives `store.setPlayback` and nothing else — position,
 *     which target note is current. It never writes a pitch, a verdict or a
 *     score. It runs off a ticker, because during audible playback the mic
 *     broker may be dropping every frame, so frames cannot be what animates the
 *     staff.
 *   - **Microphone** drives `store.setPitch`, `store.addResult` and the
 *     evaluators, and nothing else. It never moves the playhead in a stage a
 *     reference timeline is clocking.
 *
 * Whether the accompaniment can be *heard* in stage 2 is decided upstream by
 * the output route (`shared/audio/outputRoute`); this controller behaves
 * identically either way, because the guide is a visual timeline first and an
 * audible one only when the room allows it.
 *
 * This lives outside the hook so the whole flow can be driven frame by frame in
 * a test. `useStaffSession` is the React wiring around it.
 */
import {
  centsToTarget,
  compareAttempts,
  createPhraseEvaluator,
  isSemiOccluded,
  type AttemptComparison,
  type Exercise,
  type NoteResult,
  type PhraseSummary,
} from '@/entities/exercise';
import { createPitchJumpGuard, createThrottle, type GuardedPitch } from '@/features/pitch-detection';
import { NativeVoiceGate } from '../../../../modules/pitch-native/src';
import { freqToMidi } from '@/shared/lib/music';
import { SKIP_ACCOMPANIED_STAGE } from '@/shared/lib/featureFlags';
import type { MelodyPlayer } from '../lib/melodyPlayer';
import { createDeliveryLag } from '../lib/deliveryLag';
import type { StaffStatus, SungSample } from './staffStore';

const UI_UPDATE_MS = 33;
/** the solo pass counts as silent when nothing was sung for this long (phrase time) as `SILENCE_TIMEOUT_MS` runs out */
const SILENT_SECONDS = 6;
/** grade a note only once the playhead is clear of it */
const GRADE_LAG_SEC = 0.05;
/** while the jump guard holds a frame back the live pitch stays put, but not for longer than this */
const LIVE_HOLD_MS = 120;
/**
 * On a lip trill or hum the detector misses a frame here and there even while
 * the voice never stops: the lips chop it 20–30 times a second. The live pitch
 * holds across a gap this short instead of blinking out, so a steady trill
 * reads as steady. Display only: nothing is graded or drawn for the gap.
 */
const OCCLUDED_BRIDGE_MS = 200;
/** a trill reading this near a note due about now is a real move, never a detector slip to fold (see foldSubharmonics) */
const EXPECTED_SEMITONES = 1.5;
const EXPECTED_EARLY_SEC = 0.3;
const EXPECTED_LATE_SEC = 0.15;
/** silent beat between one stage's audio ending and the next beginning */
export const DEMO_GAP_MS = 600;
/** how long the "now try it on your own" card holds before the solo stage */
export const TRANSITION_MS = 1600;
/**
 * How long the solo pass waits for a first note before giving up. It ends the
 * run *without* a summary: a silent room is not a performance, so it must
 * never produce a score or a recorded session.
 */
export const SILENCE_TIMEOUT_MS = 20000;
/**
 * A few stray mic frames (ambient noise leaking through the voice gate) are
 * not a performance: fewer voiced frames than this and a pass has no score.
 */
const MIN_VOICED_FRAMES = 10;

export interface RunFrame {
  frequency: number | null;
  rms: number;
  /** capture time, seconds since the recording started (see `createDeliveryLag`) */
  when?: number;
  /** the voice gate's verdict, already run natively with detection (see `voiceGate`) */
  voiced?: boolean;
}

/** The slice of the staff store the run drives. */
export interface RunStore {
  reset(): void;
  clearStageFeedback(): void;
  setStatus(status: StaffStatus): void;
  /** written only by a reference timeline */
  setPlayback(patch: {
    position: number;
    positionUpdatedAt: number;
    activeNote: number;
    currentTargetMidi: number | null;
  }): void;
  /** written only by microphone frames; `trail` holds only the samples sung since the last call */
  setPitch(patch: { liveMidi: number | null; liveCents: number | null; trail: readonly SungSample[] }): void;
  addResult(result: NoteResult): void;
  setAccompaniedSummary(summary: PhraseSummary): void;
  setSummary(summary: PhraseSummary, comparison: AttemptComparison | null): void;
}

export interface RunControllerOptions {
  exercise: Exercise;
  /** stage 1: sounds the reference; its `onEnded` must call `referenceFinished()` */
  demo: MelodyPlayer;
  /** stage 2: the guide the singer sings over; `onEnded` must call `accompanimentFinished()` */
  accompaniment: MelodyPlayer;
  /** stage 3: silent timeline for the unaided pass; `onEnded` must call `phraseFinished()` */
  solo: MelodyPlayer;
  store: RunStore;
  /** a note the singer covered well enough to inform range learning */
  onWellSungNote?(midi: number, coverage: number): void;
  /** called before a stage begins — async so the hook can release/acquire the mic */
  onBeforeStage?(stage: RunStage): Promise<void> | void;
  /**
   * `onBeforeStage` threw (e.g. the mic permission was denied): the stage
   * does not begin, and the run waits here until `startRun()` is called again
   */
  onStageFailed?(err: unknown): void;
  /**
   * the "your turn" card has just appeared, `TRANSITION_MS` before the mic
   * opens — the moment to sound a starting note, which must have died away
   * by then
   */
  cueSolo?(): void;
  /**
   * The run is the sing-along alone: no listen stage before it, no solo pass
   * after, and its score is the result. For a whole song, where hearing it,
   * singing along and then singing it unaided would triple a long song.
   */
  singAlongOnly?: boolean;
  /**
   * A sing-along-only run that still opens with the listen stage: the demo
   * sounds it (a song) or a section of it (a range run), then the "your turn"
   * card leads into the sing-along.
   */
  listenFirst?: boolean;
  /**
   * Go from the demonstration straight to the solo pass, with no sing-along
   * between. Defaults to the SKIP_ACCOMPANIED_STAGE feature flag; tests set
   * it to drive each flow.
   */
  skipAccompanied?: boolean;
  now?(): number;
}

export type RunStage = 'idle' | 'listen' | 'accompanied' | 'transition' | 'solo';

export interface RunController {
  /** (re)start the whole cycle from the reference demo */
  startRun(): void;
  /** the stage-1 reference has finished sounding */
  referenceFinished(): void;
  /** the singer cut the stage-1 reference short; no-op outside it */
  skipListen(): void;
  /** the stage-2 guide has run out */
  accompanimentFinished(): void;
  /** the stage-3 phrase timeline has run out */
  phraseFinished(): void;
  /**
   * A sing-along-only run left part-way: the score over the notes the
   * playhead had passed, or null when too little was sung to count. Still
   * answers after `dispose`, so it can be read while the screen unmounts.
   */
  partialSummary(): PhraseSummary | null;
  onFrame(frame: RunFrame): void;
  /**
   * This run's voice gate, for the mic to run in the same native call as
   * detection; `confirming()` is true in the graded stages, where a voiced
   * frame also teaches the gate the sung pitch. Frames that arrive without a
   * `voiced` verdict are gated here instead.
   */
  readonly voiceGate: { gate: NativeVoiceGate; confirming(): boolean };
  dispose(): void;
  readonly stage: RunStage;
}

export function createRunController({
  exercise,
  demo,
  accompaniment,
  solo,
  store,
  onWellSungNote,
  onBeforeStage,
  onStageFailed,
  cueSolo,
  singAlongOnly = false,
  listenFirst = false,
  skipAccompanied = SKIP_ACCOMPANIED_STAGE,
  now = Date.now,
}: RunControllerOptions): RunController {
  // one evaluator per scored attempt: same engine, same exercise, two
  // independent tallies so the comparison comes from identical maths
  const accompaniedEvaluator = createPhraseEvaluator(exercise.notes, exercise.previewNotes);
  const soloEvaluator = createPhraseEvaluator(exercise.notes, exercise.previewNotes);
  const gate = new NativeVoiceGate();
  const shouldUpdateUi = createThrottle(UI_UPDATE_MS);
  /** samples sung since the last `setPitch`, which sends only these */
  let freshTrail: SungSample[] = [];
  /** phrase time of the last sung sample this stage */
  let lastSungT = -Infinity;
  const clearTrail = () => {
    freshTrail = [];
    lastSungT = -Infinity;
  };
  const delivery = createDeliveryLag();
  /**
   * Drops the detector's stray readings (out-of-band pitches, unconfirmed
   * octave-sized jumps) before they reach the evaluator; carries each frame's
   * phrase time so a confirmed leap is graded at the moment it was sung.
   */
  const jumpGuard = createPitchJumpGuard<number>(undefined, undefined, {
    // a lip trill's detector slips are folded back onto the line, unless the
    // reading is a note the singer is due on (a real leap, sung a bit early or late)
    foldSubharmonics: isSemiOccluded(exercise),
    expected: (midi, t) =>
      exercise.notes.some(
        (n) => t >= n.start - EXPECTED_EARLY_SEC && t < n.start + n.duration + EXPECTED_LATE_SEC && Math.abs(midi - n.midi) <= EXPECTED_SEMITONES,
      ),
  });
  let lastReleasedAt = 0;
  /** how long the live pitch outlasts a plain dropout (see OCCLUDED_BRIDGE_MS) */
  const dropoutBridgeMs = isSemiOccluded(exercise) ? OCCLUDED_BRIDGE_MS : 0;
  /** last graded frame's phrase time — back-dating must never reorder frames */
  let lastFrameT = -Infinity;
  /** phrase time a frame was sung at, kept in order for the evaluator's binary search */
  const frameTime = (player: MelodyPlayer, lagSec: number) => {
    lastFrameT = Math.max(player.currentTime() - lagSec * player.rate, lastFrameT);
    return lastFrameT;
  };

  let disposed = false;
  let stage: RunStage = 'idle';
  let stageTimer: ReturnType<typeof setTimeout> | null = null;
  let silenceTimer: ReturnType<typeof setTimeout> | null = null;
  let tickTimer: ReturnType<typeof setTimeout> | null = null;
  /** did stage 2 ever hear a real voice? a silent room is not a performance */
  let heardVoiceInAccompanied = false;
  /** count of voiced frames in the solo pass — a handful of noise frames don't count */
  let soloVoicedFrames = 0;
  let accompaniedVoicedFrames = 0;
  let accompaniedSummary: PhraseSummary | null = null;
  /** furthest phrase time the sing-along's playhead reached */
  let accompaniedReached = 0;
  /** a sing-along-only run that has produced its result (or found no voice) */
  let concluded = false;

  const clearTimers = () => {
    if (stageTimer) clearTimeout(stageTimer);
    if (silenceTimer) clearTimeout(silenceTimer);
    if (tickTimer) clearTimeout(tickTimer);
    stageTimer = null;
    silenceTimer = null;
    tickTimer = null;
  };

  const activeNoteAt = (t: number) =>
    exercise.notes.findIndex((n) => t >= n.start && t < n.start + n.duration);

  /** the timeline clocking the phrase right now, if any */
  const clock = (): MelodyPlayer | null =>
    stage === 'listen' ? demo : stage === 'accompanied' ? accompaniment : stage === 'solo' ? solo : null;

  const publishPlayback = (t: number, at: number) => {
    if (stage === 'accompanied') accompaniedReached = Math.max(accompaniedReached, t);
    const noteIdx = activeNoteAt(t);
    store.setPlayback({
      position: t,
      positionUpdatedAt: at,
      activeNote: noteIdx,
      currentTargetMidi: noteIdx >= 0 ? exercise.notes[noteIdx].midi : null,
    });
  };

  /**
   * Playback's own clock. The staff has to animate during stages the mic
   * broker is gating, so the animation cannot be a side effect of mic frames —
   * it gets a ticker of its own. Recursive `setTimeout` rather than
   * `setInterval` so a test's fake timers can step it.
   *
   * During accompanied/solo the mic pipeline also drives store writes at
   * ~30fps, so the tick backs off to ~10fps — just enough to keep activeNote
   * and the prompt text current without doubling the render budget.
   */
  const TICK_SLOW_MS = 100;
  const tick = () => {
    const interval = stage === 'listen' ? UI_UPDATE_MS : TICK_SLOW_MS;
    tickTimer = setTimeout(() => {
      tickTimer = null;
      if (disposed) return;
      const player = clock();
      if (!player?.playing || (stage !== 'listen' && stage !== 'accompanied' && stage !== 'solo')) return;
      publishPlayback(player.currentTime(), now());
      tick();
    }, interval);
  };

  /** run the stage hook; false when the stage must not begin (disposed, or the hook failed) */
  const prepareStage = async (next: RunStage): Promise<boolean> => {
    try {
      await onBeforeStage?.(next);
    } catch (err) {
      if (!disposed) onStageFailed?.(err);
      return false;
    }
    return !disposed;
  };

  const startPlaybackStage = async (next: 'listen' | 'accompanied', status: StaffStatus, player: MelodyPlayer) => {
    if (!(await prepareStage(next))) return;
    stage = next;
    store.clearStageFeedback();
    clearTrail();
    delivery.reset();
    jumpGuard.reset();
    lastFrameT = -Infinity;
    player.start();
    // Position must be written BEFORE status: when status flips to 'listen' or
    // 'accompanied' the canvas becomes visible (canvasRunning) and initialises
    // its scroll offset from position. If status fires first, the canvas sees
    // position=0 (from clearStageFeedback) and flashes notes at the playhead.
    // (in phrase time, like every position: the count-in is `leadIn` wall
    // seconds, so its phrase-time length scales with the rate)
    publishPlayback(player.currentTime(), now());
    store.setStatus(status);
    tick();
  };

  /** the "your turn" card, then the stage it leads into: the solo pass, or the sing-along of a run that is only that */
  const beginTransition = () => {
    stage = 'transition';
    store.setStatus('transition');
    cueSolo?.();
    stageTimer = setTimeout(() => {
      stageTimer = null;
      if (disposed) return;
      if (singAlongOnly) startPlaybackStage('accompanied', 'accompanied', accompaniment);
      else beginSoloStage();
    }, TRANSITION_MS);
  };

  const beginSoloStage = async () => {
    if (!(await prepareStage('solo'))) return;
    stage = 'solo';
    store.clearStageFeedback();
    clearTrail();
    delivery.reset();
    jumpGuard.reset();
    lastFrameT = -Infinity;

    // Start the timeline immediately so the playhead scrolls and the singer
    // can see when the first note arrives — same UX as the accompanied stage.
    solo.start();
    // Position before status — see comment in startPlaybackStage.
    publishPlayback(solo.currentTime(), now());
    store.setStatus('running');
    tick();
    silenceTimer = setTimeout(() => {
      silenceTimer = null;
      if (disposed || !solo.playing) return;
      // Check if anyone actually sang during the solo
      if (lastSungT < solo.currentTime() - SILENT_SECONDS) {
        solo.stop();
        stage = 'idle';
        store.setStatus('no-input');
      }
    }, SILENCE_TIMEOUT_MS);
  };

  /**
   * Grade one frame against `evaluator` at phrase time `t`. `released` is what
   * the jump guard let through for it — usually this frame alone, nothing
   * for an unvoiced or held frame, or a confirmed leap's whole run, each at
   * its own phrase time. `ui` is the throttle's answer for this frame,
   * decided once by the caller — asking it twice would let the playhead and
   * the pitch overlay land on different frames.
   */
  const gradeFrame = (
    evaluator: ReturnType<typeof createPhraseEvaluator>,
    t: number,
    released: readonly GuardedPitch<number>[],
    at: number,
    ui: boolean,
  ) => {
    // a note is final only once no frame still awaiting confirmation could
    // belong to it — so the live verdict and the summary always agree
    const held = jumpGuard.oldestHeld;
    for (const result of evaluator.collectCompleted(Math.min(t, held?.data ?? t) - GRADE_LAG_SEC)) {
      store.addResult(result);
      if (result.verdict !== 'wrong' && result.verdict !== 'missed') {
        onWellSungNote?.(exercise.notes[result.noteIndex].midi, result.coverage);
      }
    }

    // Raw detector pitch, unaltered, all the way into the evaluator — the
    // guard only decides which frames are a voice, never what pitch they
    // carry. A pitch smoother used to sit here and fed both scoring and
    // rendering; it was measured as the largest source of user-visible pitch
    // error on real singing. Visual steadiness of the *note name* is applied
    // at the point of display instead — see features/pitch-visualization's
    // note stabilizer.
    let liveCents: number | null = null;
    for (const { midi, data: sungT } of released) {
      const noteIdx = activeNoteAt(sungT);
      liveCents = noteIdx >= 0 ? centsToTarget(midi, exercise.notes[noteIdx].midi) : null;
      evaluator.addFrame(sungT, midi);
      freshTrail.push({ t: sungT, midi, cents: liveCents });
      lastSungT = sungT;
    }
    const publish = (midi: number | null) => {
      store.setPitch({ liveMidi: midi, liveCents, trail: freshTrail });
      freshTrail = [];
    };

    const last = released[released.length - 1];
    if (last) {
      lastReleasedAt = at;
      if (ui) publish(last.midi);
      return;
    }
    // a frame held for confirmation, or a trill's momentary dropout, leaves
    // the live pitch where it was, briefly
    if (at - lastReleasedAt <= Math.max(held ? LIVE_HOLD_MS : 0, dropoutBridgeMs)) return;
    if (ui) publish(null);
  };

  const referenceFinished = () => {
    if (disposed || stage !== 'listen') return;
    demo.stop();

    if (singAlongOnly) {
      // straight to the card: the demo may be only a section, and a gap here
      // would run the playhead on into the next one with nothing sounding
      if (tickTimer) clearTimeout(tickTimer);
      tickTimer = null;
      beginTransition();
      return;
    }

    if (skipAccompanied) {
      // Skip the accompanied stage — go straight to solo via transition
      stageTimer = setTimeout(() => {
        stageTimer = null;
        if (disposed) return;
        beginTransition();
      }, DEMO_GAP_MS);
      return;
    }

    // a beat of silence so the last reference note's decay is fully gone
    // before the sing-along opens
    stageTimer = setTimeout(() => {
      stageTimer = null;
      if (disposed) return;
      startPlaybackStage('accompanied', 'accompanied', accompaniment);
    }, DEMO_GAP_MS);
  };

  return {
    get stage() {
      return stage;
    },

    voiceGate: { gate, confirming: () => stage === 'accompanied' || stage === 'solo' },

    startRun() {
      if (disposed) return;
      clearTimers();
      demo.stop();
      accompaniment.stop();
      solo.stop();
      accompaniedEvaluator.reset();
      soloEvaluator.reset();
      accompaniedSummary = null;
      heardVoiceInAccompanied = false;
      soloVoicedFrames = 0;
      accompaniedVoicedFrames = 0;
      accompaniedReached = 0;
      concluded = false;
      clearTrail();
      // the gate deliberately keeps its learned noise floor across a restart —
      // the room hasn't changed, and relearning it wastes the quiet beat the
      // stage gaps give us
  
      store.reset();
      if (singAlongOnly && !listenFirst) startPlaybackStage('accompanied', 'accompanied', accompaniment);
      else startPlaybackStage('listen', 'listen', demo);
    },

    referenceFinished,

    skipListen() {
      if (disposed || stage !== 'listen' || stageTimer) return;
      // stopping cancels the demo's end timer, so this is the only handover
      referenceFinished();
    },

    accompanimentFinished() {
      if (disposed || stage !== 'accompanied') return;
      accompaniment.stop();
      if (tickTimer) clearTimeout(tickTimer);
      tickTimer = null;

      // nobody sang over the guide: there is no assisted attempt to score, and
      // sending them on to the solo stage to fail twice helps no one
      if (!heardVoiceInAccompanied) {
        stage = 'idle';
        concluded = true;
        store.setStatus('no-input');
        return;
      }

      accompaniedSummary = accompaniedEvaluator.summary();
      store.setAccompaniedSummary(accompaniedSummary);
      if (singAlongOnly) {
        // the sing-along was the whole run: its score is the result
        stage = 'idle';
        concluded = true;
        store.setSummary(accompaniedSummary, null);
        return;
      }
      beginTransition();
    },

    partialSummary() {
      if (!singAlongOnly || concluded || accompaniedVoicedFrames < MIN_VOICED_FRAMES) return null;
      return accompaniedEvaluator.summaryUpTo(accompaniedReached);
    },

    phraseFinished() {
      if (disposed || stage !== 'solo') return;
      stage = 'idle';
      solo.stop();
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = null;

      // A few stray mic frames (ambient noise leaking through the voice gate)
      // are not a performance. Require a minimum number of voiced frames before
      // producing a summary — otherwise show the "didn't hear singing" screen.
      if (soloVoicedFrames < MIN_VOICED_FRAMES) {
        store.setStatus('no-input');
        return;
      }

      const soloSummary = soloEvaluator.summary();
      store.setSummary(soloSummary, accompaniedSummary ? compareAttempts(accompaniedSummary, soloSummary) : null);
    },

    onFrame(frame) {
      const at = now();
      // back-date the frame to when it was sung, not when JS got round to it
      const lagSec = delivery.lagMs(frame.when, at) / 1000;
      const rawMidi = frame.frequency ? freqToMidi(frame.frequency) : null;
      // Every frame that gets here is already known to be free of our own
      // playback — either the mic broker dropped the rest, or the output route
      // is private and there is nothing to leak. So it is safe to let the gate
      // learn the room from all of them, including the quiet stage gaps.
      const gatedNatively = frame.voiced !== undefined;
      const isVoice = gatedNatively ? frame.voiced! : gate.accept(frame.rms, rawMidi, at);
      const ui = shouldUpdateUi(at);

      // stage 1 is a demonstration: the microphone is ignored completely, and
      // no verdict, pitch or score may come out of it
      if (stage !== 'accompanied' && stage !== 'solo') return;

      const voicedMidi = rawMidi !== null && isVoice ? rawMidi : null;
      // the guide is the clock in stage 2 — the singer follows it rather than
      // starting it, so there is no onset gate
      const player = stage === 'accompanied' ? accompaniment : solo;
      if (!player.playing) return;
      const t = frameTime(player, lagSec);
      const released = jumpGuard.push(voicedMidi, at, t);
      // every voiced frame keeps the gate's continuity, held or not — the
      // native gate confirms the same way — so a soft note stays on the lower
      // sustain bar while the guard is still deciding about it
      if (!gatedNatively && voicedMidi !== null) gate.confirm(voicedMidi, at);

      if (stage === 'accompanied') {
        if (released.length) heardVoiceInAccompanied = true;
        accompaniedVoicedFrames += released.length;
        gradeFrame(accompaniedEvaluator, t, released, at, ui);
        return;
      }

      soloVoicedFrames += released.length;
      gradeFrame(soloEvaluator, t, released, at, ui);
    },

    dispose() {
      disposed = true;
      stage = 'idle';
      clearTimers();
      gate.destroy();
    },
  };
}
