import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HAPTIC_LEAD_MS, startBeatClock, type BeatClockState } from '../lib/beatClock';

/** a store set by hand, and a player that records what it is told */
function setup({ bpm, rate = 1 }: { bpm: number; rate?: number }) {
  let state: BeatClockState = { status: 'loading', position: 0, positionUpdatedAt: 0 };
  const listeners = new Set<(s: BeatClockState, p: BeatClockState) => void>();
  const calls: (['start', number, number] | ['stop'])[] = [];
  const set = (patch: Partial<BeatClockState>) => {
    const prev = state;
    state = { ...state, ...patch };
    for (const l of listeners) l(state, prev);
  };
  const stop = startBeatClock({
    bpm,
    rate,
    store: {
      getState: () => state,
      subscribe: (l) => {
        listeners.add(l);
        return () => listeners.delete(l);
      },
    },
    ticking: (s) => s === 'listen' || s === 'running',
    player: {
      start: (zeroAt, interval) => calls.push(['start', zeroAt, interval]),
      stop: () => calls.push(['stop']),
    },
  });
  return { set, stop, calls };
}

test('lines beat zero up with the phrase, a touch early, through a count-in', () => {
  const run = setup({ bpm: 120 });
  // a second of lead-in: beat zero is a second away
  run.set({ position: -1, positionUpdatedAt: 1_000_000 });
  assert.deepEqual(run.calls, [], 'not ticking yet');
  run.set({ status: 'listen' });
  assert.deepEqual(run.calls, [['start', 1_001_000 - HAPTIC_LEAD_MS, 500]]);
});

test('a playhead running true says nothing again, however often it is published', () => {
  const run = setup({ bpm: 90, rate: 1.5 });
  run.set({ status: 'running', position: 0, positionUpdatedAt: 1_000_000 });
  for (let ms = 33; ms < 5_000; ms += 33) {
    // stamped a little late now and then, as on a busy thread
    run.set({ position: (ms / 1000) * 1.5, positionUpdatedAt: 1_000_000 + ms + (ms % 4) * 5 });
  }
  assert.equal(run.calls.length, 1);
  const [, , interval] = run.calls[0] as ['start', number, number];
  assert.ok(Math.abs(interval - 60_000 / 90 / 1.5) < 1e-9, 'beats at the playback speed');
});

test('a late first stamp is corrected by the first good one', () => {
  const run = setup({ bpm: 120 });
  run.set({ status: 'running', position: 0, positionUpdatedAt: 1_000_030 });
  run.set({ position: 0.1, positionUpdatedAt: 1_000_100 });
  assert.deepEqual(run.calls.at(-1), ['start', 1_000_000 - HAPTIC_LEAD_MS, 500]);
  assert.equal(run.calls.length, 2);
});

test('follows a restart, stops between stages and when the run is left', () => {
  const run = setup({ bpm: 120 });
  run.set({ status: 'listen', position: 0, positionUpdatedAt: 1_000_000 });
  run.set({ position: -2, positionUpdatedAt: 1_003_000 }); // restarted
  assert.deepEqual(run.calls.at(-1), ['start', 1_005_000 - HAPTIC_LEAD_MS, 500]);
  run.set({ status: 'transition' });
  assert.deepEqual(run.calls.at(-1), ['stop']);
  run.set({ position: 1, positionUpdatedAt: 1_008_000 });
  assert.equal(run.calls.length, 3, 'quiet between stages');
  run.set({ status: 'running' });
  run.stop();
  assert.deepEqual(run.calls.at(-1), ['stop']);
  run.set({ position: 2, positionUpdatedAt: 1_020_000 });
  assert.equal(run.calls.length, 5, 'nothing after the stop');
});
