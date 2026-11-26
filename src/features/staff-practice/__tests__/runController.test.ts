/**
 * Drives a whole staff-practice run frame by frame across all three stages:
 * the demonstration, the assisted pass, the praise beat, the unaided pass, and
 * the comparison — plus the two silent-room exits and the pipeline separation
 * that stage 2 depends on.
 */
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import type { Exercise } from '@/entities/exercise';
import { midiToFreq } from '@/shared/lib/music';
import { resetReferenceMonitor } from '@/shared/audio/referenceMonitor';
import { referenceContaminates } from '@/features/pitch-detection/lib/referenceGate';
import { createMelodyPlayer } from '../lib/melodyPlayer';
import {
  createRunController,
  DEMO_GAP_MS,
  TRANSITION_MS,
  type RunStore,
} from '../model/runController';
import type { AttemptComparison, NoteResult, PhraseSummary } from '@/entities/exercise';
import type { StaffStatus } from '../model/staffStore';

const exercise: Exercise = {
  id: 'test-phrase',
  title: 'Test phrase',
  source: 'test',
  key: 'C major',
  bpm: 60,
  category: 'warmup',
  difficulty: 'easy',
  notes: [
    { midi: 60, start: 0, duration: 1 },
    { midi: 62, start: 1, duration: 1 },
    { midi: 64, start: 2, duration: 1 },
  ],
};

/** the engine's frame cadence: HOP(512) / 44100 ≈ 11.6ms */
const FRAME_MS = 12;
const QUIET_RMS = 0.0008;
const SINGING_RMS = 0.05;
/** demo/accompaniment run leadIn(1.2) + phrase(3) + tail(0.3) */
const PLAYBACK_MS = 4500;
const LEAD_IN_MS = 1200;
/** frames per one-second note */
const NOTE_FRAMES = 84;

function makeStore() {
  const state = {
    status: 'idle' as StaffStatus,
    statuses: [] as StaffStatus[],
    playback: null as Parameters<RunStore['setPlayback']>[0] | null,
    pitch: null as Parameters<RunStore['setPitch']>[0] | null,
    results: [] as NoteResult[],
    accompaniedSummary: null as PhraseSummary | null,
    summary: null as PhraseSummary | null,
    comparison: null as AttemptComparison | null,
    resets: 0,
    stageClears: 0,
  };
  const store: RunStore = {
    reset() {
      state.resets++;
      state.playback = null;
      state.pitch = null;
      state.results = [];
      state.accompaniedSummary = null;
      state.summary = null;
      state.comparison = null;
    },
    clearStageFeedback() {
      state.stageClears++;
      state.results = [];
      state.pitch = null;
    },
    setStatus(status) {
      state.status = status;
      state.statuses.push(status);
    },
    setPlayback(patch) {
      state.playback = patch;
    },
    setPitch(patch) {
      // an update carries only its new samples: keep the stage's whole trail here
      state.pitch = { ...patch, trail: [...(state.pitch?.trail ?? []), ...patch.trail] };
    },
    addResult(result) {
      state.results.push(result);
    },
    setAccompaniedSummary(summary) {
      state.accompaniedSummary = summary;
    },
    setSummary(summary, comparison) {
      state.summary = summary;
      state.comparison = comparison;
      state.status = 'finished';
      state.statuses.push('finished');
    },
  };
  return { state, store };
}

/**
 * A run of `ex`. Most of this file drives the full three-stage run
 * (demonstration → sing-along → solo); `skipAccompanied` gives the shorter
 * run the app currently ships (demonstration → solo, see featureFlags).
 */
function setup({
  ex = exercise,
  skipAccompanied = false,
  singAlongOnly = false,
  listenFirst = false,
}: { ex?: Exercise; skipAccompanied?: boolean; singAlongOnly?: boolean; listenFirst?: boolean } = {}) {
  const { state, store } = makeStore();
  const now = () => Date.now();
  const cues: number[] = [];
  // the three players the hook builds, with the phrase clock driven by the same
  // mocked wall clock the test advances
  const demo = createMelodyPlayer(ex.notes.slice(0, ex.demoNoteCount), () => controller.referenceFinished(), { now });
  const accompaniment = createMelodyPlayer(ex.notes, () => controller.accompanimentFinished(), {
    now,
    gatesMicrophone: false,
  });
  const solo = createMelodyPlayer(ex.notes, () => controller.phraseFinished(), {
    silent: true,
    leadIn: 0,
    now,
  });
  const controller = createRunController({ exercise: ex, demo, accompaniment, solo, store, now, skipAccompanied, singAlongOnly, listenFirst, cueSolo: () => void cues.push(now()) });
  return { state, controller, demo, accompaniment, solo, cues };
}

/**
 * Let a stage change finish: stage starts await their `onBeforeStage` hook,
 * so the switch lands a few microtasks after the timer that triggered it.
 */
async function settle() {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

/** advance the mocked clock, then let whatever it triggered settle */
async function tick(ms: number) {
  mock.timers.tick(ms);
  await settle();
}

/** feed `count` frames of a steady sung pitch, advancing the clock as we go */
async function sing(controller: ReturnType<typeof setup>['controller'], midi: number, count: number) {
  for (let i = 0; i < count; i++) {
    controller.onFrame({ frequency: midiToFreq(midi), rms: SINGING_RMS });
    await tick(FRAME_MS);
  }
}

/** feed `count` frames of a quiet room */
async function silence(controller: ReturnType<typeof setup>['controller'], count: number) {
  for (let i = 0; i < count; i++) {
    controller.onFrame({ frequency: null, rms: QUIET_RMS });
    await tick(FRAME_MS);
  }
}

/**
 * Run the demonstration through to the downbeat of the assisted stage.
 *
 * Advances with real quiet frames rather than bare timer ticks: the voice gate
 * learns its noise floor from every frame that reaches it, including during
 * stages that grade nothing, so a run driven by ticks alone would meet the
 * singer with no idea what the room sounds like.
 */
async function reachAccompanied(controller: ReturnType<typeof setup>['controller']) {
  controller.startRun();
    await settle();
  await silence(controller, PLAYBACK_MS / FRAME_MS);
  await silence(controller, DEMO_GAP_MS / FRAME_MS);
  await silence(controller, LEAD_IN_MS / FRAME_MS);
}

/** sing the whole phrase over the guide and let stage 2 close out */
async function performAccompanied(controller: ReturnType<typeof setup>['controller'], offset = 0) {
  await sing(controller, 60 + offset, NOTE_FRAMES);
  await sing(controller, 62 + offset, NOTE_FRAMES);
  await sing(controller, 64 + offset, NOTE_FRAMES);
  // the accompaniment's own end timer closes the stage
  await tick(PLAYBACK_MS);
}

/** carry a completed stage 2 through the praise beat into the solo stage */
async function reachSolo(controller: ReturnType<typeof setup>['controller']) {
  await tick(TRANSITION_MS);
}

beforeEach(() => {
  resetReferenceMonitor();
  mock.timers.reset();
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_000_000 });
});

describe('stage 1 — listen', () => {
  it('animates the staff while the reference plays', async () => {
    const { state, controller } = setup();
    controller.startRun();
    await settle();
    assert.equal(state.status, 'listen');

    await tick(LEAD_IN_MS + 1200);

    assert.ok(state.playback, 'the playhead must move during the demonstration');
    assert.ok(state.playback!.position > 0, 'position should have advanced past the lead-in');
    assert.equal(state.playback!.activeNote, 1, 'the second note should be under the playhead');
    assert.equal(state.playback!.currentTargetMidi, 62);
  });

  it('ignores the microphone completely', async () => {
    const { state, controller } = setup();
    controller.startRun();
    await settle();

    // even if the mic somehow hears something during the demonstration
    await sing(controller, 60, 60);

    assert.equal(state.pitch, null, 'no live pitch during the demonstration');
    assert.equal(state.results.length, 0, 'no notes graded');
    assert.equal(state.summary, null, 'no score');
  });
});

describe('stage 2 — sing with accompaniment', () => {
  it('follows the demonstration automatically', async () => {
    const { state, controller } = setup();
    controller.startRun();
    await settle();
    await tick(PLAYBACK_MS);
    assert.equal(state.status, 'listen', 'still demonstrating until the gap elapses');

    await tick(DEMO_GAP_MS);
    assert.equal(controller.stage, 'accompanied');
    assert.equal(state.status, 'accompanied');
  });

  it('grades the singer while the guide plays', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);

    await sing(controller, 60, NOTE_FRAMES);
    await sing(controller, 62, NOTE_FRAMES);

    assert.ok(state.pitch?.liveMidi != null, 'live pitch must be published while the guide plays');
    assert.ok(state.results.length >= 1, `expected graded notes, got ${state.results.length}`);
    assert.equal(state.results[0].verdict, 'perfect');
  });

  it('is clocked by the guide, not by the singer’s first note', async () => {
    // stage 3 waits for a vocal onset; stage 2 must not — the accompaniment is
    // the clock and the singer follows it
    const { state, controller } = setup();
    await reachAccompanied(controller);

    await silence(controller, 60);

    assert.ok(state.playback!.position > 0, 'the phrase advances even before anyone sings');
  });

  it('scores the assisted pass separately from the unaided one', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);

    assert.ok(state.accompaniedSummary, 'the assisted pass must produce its own summary');
    assert.equal(state.summary, null, 'but not the run’s headline result');
    assert.equal(state.status, 'transition');
  });

  it('ends the run rather than scoring a room that never sang', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);

    await silence(controller, 300);
    await tick(PLAYBACK_MS);


    assert.equal(state.status, 'no-input');
    assert.equal(state.accompaniedSummary, null, 'silence is not an assisted attempt');
    assert.equal(state.summary, null);
  });
});

describe('stage 3 — sing independently', () => {
  it('starts after the praise beat, its playhead already moving', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    assert.equal(state.status, 'transition');

    await reachSolo(controller);
    assert.equal(controller.stage, 'solo');
    // the timeline runs from the start, so the singer sees the first note coming
    assert.equal(state.status, 'running');
  });

  it('scores nothing while the singer stays silent', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    await reachSolo(controller);

    await silence(controller, 60);

    assert.equal(state.status, 'running');
    assert.equal(state.results.length, 0);
    assert.equal(state.summary, null);
  });

  it('starts its clock on the singer’s first note', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    await reachSolo(controller);

    await silence(controller, 50);
    await sing(controller, 60, 20);

    assert.equal(state.status, 'running');
    assert.ok(state.pitch?.liveMidi != null, 'singing must produce a live note');
    assert.ok(Math.abs(state.pitch!.liveMidi! - 60) < 0.5, 'the detected note is what was sung');
    assert.equal(state.playback!.activeNote, 0, 'the first target note is active');
  });

  it('records the raw detector pitch, with no smoothing lag', async () => {
    // The scoring path must see exactly what the detector reported. A pitch
    // smoother used to sit between the two; on a moving pitch its group delay
    // showed up as error, which is why it was removed. A rising ramp makes any
    // residual lag obvious: every trail entry must be a pitch that was actually
    // fed, never a filtered value in between.
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    await reachSolo(controller);
    await silence(controller, 50);

    await sing(controller, 60, 10);
    const ramp = [60.1, 60.2, 60.3, 60.4, 60.5, 60.6, 60.7, 60.8];
    for (const midi of ramp) {
      controller.onFrame({ frequency: midiToFreq(midi), rms: SINGING_RMS });
      await tick(FRAME_MS);
    }
    // hold the top of the ramp, so a trail update publishes all of it
    await sing(controller, ramp[ramp.length - 1], 10);

    const trail = state.pitch?.trail ?? [];
    const rampEntries = trail.filter((p) => p.midi > 60.05);
    assert.ok(rampEntries.length >= ramp.length - 1, `the ramp should be in the trail, got ${rampEntries.length}`);
    for (const entry of rampEntries) {
      assert.ok(
        ramp.some((m) => Math.abs(entry.midi - m) < 1e-9),
        `trail value ${entry.midi} is not one of the pitches that were sung — it has been filtered`
      );
    }
  });

  it('drops a single-frame octave error but keeps the singing around it', async () => {
    // The detector's stray readings (an octave off for a frame or two, common
    // over speaker playback) are rejected by the jump guard before scoring.
    // Nothing is smoothed: every frame that does get through is a pitch that
    // was actually detected, unaltered (see the ramp test above).
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    await reachSolo(controller);
    await silence(controller, 50);

    await sing(controller, 60, 10);
    const blip = 72; // an octave up for exactly one frame
    controller.onFrame({ frequency: midiToFreq(blip), rms: SINGING_RMS });
    await tick(FRAME_MS);
    await sing(controller, 60, 10); // carry on, so a UI tick publishes the trail

    const trail = state.pitch?.trail ?? [];
    assert.ok(!trail.some((p) => Math.abs(p.midi - blip) < 1e-9), 'the octave blip must not reach the pitch path');
    assert.ok(trail.filter((p) => p.midi === 60).length >= 10, 'the sung note around it must be kept');
  });

  it('reflects wrong notes rather than the reference', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    await reachSolo(controller);

    await silence(controller, 50);
    // sing a third above every target
    await sing(controller, 64, NOTE_FRAMES);
    await sing(controller, 66, NOTE_FRAMES);
    await sing(controller, 68, NOTE_FRAMES);

    assert.ok(state.results.length >= 2);
    assert.ok(
      state.results.every((r) => r.verdict === 'wrong'),
      `expected wrong verdicts, got ${state.results.map((r) => r.verdict).join(', ')}`
    );
  });
});

describe('results', () => {
  it('reports the unaided pass alongside a comparison of both attempts', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    await reachSolo(controller);

    await silence(controller, 50);
    await sing(controller, 60, NOTE_FRAMES);
    await sing(controller, 62, NOTE_FRAMES);
    await sing(controller, 64, NOTE_FRAMES);
    await tick(PLAYBACK_MS);

    assert.equal(state.status, 'finished');
    assert.ok(state.summary, 'the unaided pass is the headline result');
    assert.ok(state.comparison, 'both attempts must be compared');
    assert.equal(state.comparison!.accompaniedScore, state.accompaniedSummary!.score);
    assert.equal(state.comparison!.soloScore, state.summary!.score);
    assert.equal(
      state.comparison!.delta,
      state.summary!.score - state.accompaniedSummary!.score,
      'the difference is solo minus guided'
    );
  });

  it('does not carry stage 2’s verdicts into stage 3', async () => {
    const { state, controller } = setup();
    await reachAccompanied(controller);
    await performAccompanied(controller);
    assert.ok(state.results.length > 0, 'stage 2 graded something');

    await reachSolo(controller);

    assert.equal(state.results.length, 0, 'the unaided pass starts from a clean staff');
    assert.equal(state.pitch, null);
  });
});

describe('pipeline separation', () => {
  it('never writes a pitch from playback', async () => {
    // the whole demonstration runs its ticker; not one frame of it may appear
    // as a detected pitch, a verdict or a score
    const { state, controller } = setup();
    controller.startRun();
    await settle();
    await tick(PLAYBACK_MS);

    assert.ok(state.playback, 'playback moved the playhead');
    assert.equal(state.pitch, null, 'playback must never write the pitch channel');
    assert.equal(state.results.length, 0);
  });

  it('sounds the guide and grades the singer at the same time', async () => {
    // the whole point of stage 2: audible accompaniment driving the animation
    // while microphone frames drive the pitch, verdicts and score
    const { state, controller, accompaniment } = setup();
    await reachAccompanied(controller);

    assert.ok(accompaniment.playing, 'the guide must be sounding');
    assert.equal(referenceContaminates(), false, 'and must not gate the mic it sings over');

    await sing(controller, 60, NOTE_FRAMES);
    await sing(controller, 62, NOTE_FRAMES);

    assert.ok(state.playback!.position > 0, 'playback animates the staff');
    assert.ok(state.pitch?.liveMidi != null, 'the mic publishes live pitch');
    assert.ok(state.results.length >= 1, 'and the singer is graded');
  });
});

describe('a stage that cannot begin', () => {
  it('reports the failure and stays put instead of starting the stage', async () => {
    const { state, store } = makeStore();
    const now = () => Date.now();
    const failures: unknown[] = [];
    const denied = new Error('mic denied');
    const demo = createMelodyPlayer(exercise.notes, () => controller.referenceFinished(), { now });
    const accompaniment = createMelodyPlayer(exercise.notes, () => controller.accompanimentFinished(), { now, gatesMicrophone: false });
    const solo = createMelodyPlayer(exercise.notes, () => controller.phraseFinished(), { silent: true, leadIn: 0, now });
    const controller = createRunController({
      exercise,
      demo,
      accompaniment,
      solo,
      store,
      now,
      // the mic is only needed from the sing-along on
      skipAccompanied: false,
      onBeforeStage: (stage) => (stage === 'accompanied' ? Promise.reject(denied) : undefined),
      onStageFailed: (err) => failures.push(err),
    });

    controller.startRun();
    await settle();
    await tick(PLAYBACK_MS);
    // the gap, then the rejected hook
    await tick(DEMO_GAP_MS);

    assert.deepEqual(failures, [denied]);
    assert.ok(!state.statuses.includes('accompanied'), 'the sing-along must not start without its hook');
  });
});

describe('the shipped run — demonstration straight to solo', () => {
  it('goes from the demonstration to the praise beat to the solo pass', async () => {
    const { state, controller } = setup({ skipAccompanied: true });
    controller.startRun();
    await settle();
    assert.equal(state.status, 'listen');

    await silence(controller, PLAYBACK_MS / FRAME_MS);
    await silence(controller, DEMO_GAP_MS / FRAME_MS);
    assert.equal(controller.stage, 'transition', 'no sing-along between');
    assert.ok(!state.statuses.includes('accompanied'));

    await reachSolo(controller);
    assert.equal(controller.stage, 'solo');
    assert.equal(state.status, 'running');
  });

  it('scores the solo pass on its own, with nothing to compare it to', async () => {
    const { state, controller } = setup({ skipAccompanied: true });
    controller.startRun();
    await settle();
    await silence(controller, (PLAYBACK_MS + DEMO_GAP_MS) / FRAME_MS);
    await reachSolo(controller);

    await silence(controller, 50);
    await sing(controller, 60, NOTE_FRAMES);
    await sing(controller, 62, NOTE_FRAMES);
    await sing(controller, 64, NOTE_FRAMES);
    await tick(PLAYBACK_MS);

    assert.equal(state.status, 'finished');
    assert.ok(state.summary, 'the solo pass is the result');
    assert.equal(state.accompaniedSummary, null);
    assert.equal(state.comparison, null);
  });
});

describe('a lip trill’s dropouts', () => {
  const trill: Exercise = { ...exercise, id: 'test-trill', category: 'sovt' };

  /** sing into the solo pass, then lose the voice for `gapFrames` frames */
  async function dropout(ex: Exercise, gapFrames: number) {
    const { state, controller } = setup({ ex, skipAccompanied: true });
    controller.startRun();
    await settle();
    await silence(controller, (PLAYBACK_MS + DEMO_GAP_MS) / FRAME_MS);
    await reachSolo(controller);
    await silence(controller, 50);
    await sing(controller, 60, 20);
    assert.ok(state.pitch?.liveMidi != null, 'singing shows a live pitch');
    await silence(controller, gapFrames);
    return state.pitch?.liveMidi ?? null;
  }

  it('keep the live pitch through a short gap on a lip trill', async () => {
    assert.ok((await dropout(trill, 8)) !== null, 'a ~100ms dropout must not blank the dot');
  });

  it('still clear the live pitch once the voice has really stopped', async () => {
    assert.equal(await dropout(trill, 30), null, 'a ~360ms silence is the end of the note');
  });

  it('blank the live pitch at once on ordinary singing', async () => {
    assert.equal(await dropout(exercise, 8), null);
  });
});

describe('a range run — its first key heard, then the sing-along', () => {
  const run: Exercise = { ...exercise, id: 'test-run', demoNoteCount: 1 };
  /** leadIn + the one demo note + tail */
  const DEMO_MS = LEAD_IN_MS + 1000 + 300;

  it('listens to the section, cues the first note, and is scored on the sing-along', async () => {
    const { state, controller, cues } = setup({ ex: run, singAlongOnly: true, listenFirst: true });
    controller.startRun();
    await settle();
    assert.equal(state.status, 'listen');

    await silence(controller, DEMO_MS / FRAME_MS + 1);
    assert.equal(controller.stage, 'transition');
    assert.equal(cues.length, 1);

    await silence(controller, TRANSITION_MS / FRAME_MS + 1);
    assert.equal(controller.stage, 'accompanied');
    assert.equal(state.results.length, 0, 'nothing from the listen step is graded');

    await silence(controller, LEAD_IN_MS / FRAME_MS);
    await sing(controller, 60, NOTE_FRAMES);
    await sing(controller, 62, NOTE_FRAMES);
    await sing(controller, 64, NOTE_FRAMES);
    await tick(PLAYBACK_MS);
    assert.equal(state.status, 'finished');
    assert.equal(state.summary?.results.length, 3);
    assert.ok(!state.statuses.includes('running'), 'no solo pass');
  });

  it('can skip the listen step', async () => {
    const { controller } = setup({ ex: run, singAlongOnly: true, listenFirst: true });
    controller.startRun();
    await settle();
    await silence(controller, 10);
    controller.skipListen();
    assert.equal(controller.stage, 'transition');
    await silence(controller, TRANSITION_MS / FRAME_MS + 1);
    assert.equal(controller.stage, 'accompanied');
  });

  it('a whole song still starts at the sing-along', async () => {
    const { state, controller, cues } = setup({ singAlongOnly: true });
    controller.startRun();
    await settle();
    assert.equal(controller.stage, 'accompanied');
    assert.ok(!state.statuses.includes('listen'));
    assert.equal(cues.length, 0);
  });
});
