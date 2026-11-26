import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hissFeatures } from '@/features/pitch-detection/lib/hiss';
import { CALIBRATION_MAX_MS, MAX_ATTEMPT_MS, createHissTracker, type HissState } from '../lib/hissTracker';
import {
  concat,
  fan,
  forEachChunk,
  micNoise,
  mix,
  rumble,
  shh,
  sss,
  vowel,
} from '@/features/pitch-detection/__tests__/fixtures/hissSignals';

/** runs a whole recording through a fresh tracker; returns the last state and every state seen */
function run(x: Float32Array) {
  const tracker = createHissTracker();
  const states: HissState[] = [];
  forEachChunk(x, (chunk, at) => states.push(tracker.push(hissFeatures(chunk), at)));
  return { last: tracker.state, states, hissStartMs: hissStart(states) };
}

function hissStart(states: HissState[]): number | null {
  const first = states.findIndex((s) => s.phase === 'hissing');
  return first === -1 ? null : first;
}

/** a quiet room, mixed under every take as on a real phone */
const room = (seconds: number) => micNoise(seconds);
/** a pause in the take (the room noise is mixed in separately) */
const quiet = (seconds: number) => new Float32Array(Math.round(seconds * 44100));

test('a 10s "sss" is timed to within a frame or two', () => {
  const take = mix(concat(quiet(1.5), sss(10), quiet(1.5)), room(13));
  const { last } = run(take);
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 10_000) < 60, `${last.elapsedMs}ms`);
});

test('the timer counts from the first moment of the hiss, not from when it was confirmed', () => {
  const take = mix(concat(quiet(1.5), sss(3), quiet(1)), room(5.5));
  const { states } = run(take);
  const firstHissing = states.find((s) => s.phase === 'hissing')!;
  // confirmed ~150ms in, and already shows those 150ms
  assert.ok(firstHissing.elapsedMs >= 140, `${firstHissing.elapsedMs}ms`);
});

test('a short waver does not end the attempt', () => {
  const take = mix(concat(quiet(1.5), sss(4), quiet(0.3), sss(4, 0.05, 9), quiet(1.5)), room(11.3));
  const { last } = run(take);
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 8_300) < 60, `${last.elapsedMs}ms`);
});

test('the attempt ends about half a second after the hiss stops', () => {
  const take = mix(concat(quiet(1.5), sss(3), quiet(2)), room(6.5));
  const tracker = createHissTracker();
  let doneAt: number | null = null;
  forEachChunk(take, (chunk, at) => {
    if (tracker.push(hissFeatures(chunk), at).phase === 'done' && doneAt === null) doneAt = at;
  });
  assert.ok(doneAt !== null);
  const hissEnd = 4500;
  assert.ok(doneAt! - hissEnd < 600, `ended ${doneAt! - hissEnd}ms after the hiss`);
});

test('a "shh" counts too', () => {
  const { last } = run(mix(concat(quiet(1.5), shh(5), quiet(1.5)), room(8)));
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 5_000) < 60, `${last.elapsedMs}ms`);
});

test('a soft hiss is still heard in a quiet room', () => {
  const { last } = run(mix(concat(quiet(1.5), sss(5, 0.01), quiet(1.5)), room(8)));
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 5_000) < 100, `${last.elapsedMs}ms`);
});

test('a stray "s" shorter than a second is a false start, and the exercise keeps waiting', () => {
  const { last, states } = run(mix(concat(quiet(1.5), sss(0.6), quiet(2)), room(4.1)));
  assert.ok(states.some((s) => s.phase === 'hissing'), 'the blip was heard');
  assert.equal(last.phase, 'waiting');
});

test('singing, talking-like voice, rumble and a fan never start the timer', () => {
  for (const [name, sound] of [
    ['sung vowel', vowel(220, 5)],
    ['low vowel', vowel(110, 5)],
    ['breathy vowel', vowel(440, 5, 0.1, 0.6)],
    ['rumble', rumble(5, 0.05)],
    ['fan', fan(5, 0.03)],
  ] as const) {
    const { states } = run(mix(concat(quiet(1.5), sound), room(6.5)));
    assert.ok(!states.some((s) => s.phase === 'hissing'), `${name} started the timer`);
    assert.ok(states.every((s) => s.strength === 0), `${name} moved the meter`);
  }
});

test('a hiss over a running fan is still timed', () => {
  const { last } = run(mix(concat(quiet(1.5), sss(5), quiet(1.5)), mix(room(8), fan(8, 0.03))));
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 5_000) < 60, `${last.elapsedMs}ms`);
});

test('a room already full of hiss is reported as too noisy', () => {
  const { last } = run(concat(sss(CALIBRATION_MAX_MS / 1000 + 0.5, 0.05)));
  assert.equal(last.phase, 'tooNoisy');
});

test('the attempt is capped', () => {
  const { last } = run(mix(concat(quiet(1.5), sss(MAX_ATTEMPT_MS / 1000 + 2)), room(MAX_ATTEMPT_MS / 1000 + 3.5)));
  assert.equal(last.phase, 'done');
  assert.equal(last.elapsedMs, MAX_ATTEMPT_MS);
});

test('waiting time is reported for a "can\'t hear you" hint', () => {
  const { last } = run(room(6));
  assert.equal(last.phase, 'waiting');
  assert.ok(last.waitingMs > 4500, `${last.waitingMs}ms`);
});

test('a hiss started while the room is still being measured is timed from its start', () => {
  // the singer starts 0.4s in, before calibration's second is up
  const take = mix(concat(quiet(0.4), sss(6), quiet(1.5)), room(7.9));
  const { last } = run(take);
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 6_000) < 100, `${last.elapsedMs}ms`);
});

test('a hiss started at once, with hardly any quiet first, is still timed', () => {
  const take = mix(concat(quiet(0.3), sss(6), quiet(1.5)), room(7.8));
  const { last } = run(take);
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 6_000) < 100, `${last.elapsedMs}ms`);
});

test('a hiss that fades as the breath runs out keeps going through its soft tail', () => {
  // a normal hiss, then the last two seconds at a quarter of the level
  const take = mix(concat(quiet(1.5), sss(4, 0.02), sss(2, 0.005, 9), quiet(1.5)), room(9));
  const { last } = run(take);
  assert.equal(last.phase, 'done');
  assert.ok(Math.abs(last.elapsedMs - 6_000) < 100, `${last.elapsedMs}ms`);
});
