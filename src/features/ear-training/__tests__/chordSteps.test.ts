/**
 * Sing the chord, one note at a time: each step catches the first note held
 * on the asked tone, times out to 'wrong'/'missing', and the round reports
 * itself complete once every step is in.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateChordSteps, STEP_CATCH_SEC, STEP_TIMEOUT_SEC } from '../lib/evaluators';
import type { SungFrame } from '../lib/capture';

const C_MAJOR = { intervals: [0, 4, 7], rootMidi: 60, order: [0, 1, 2] };
const FRAME_SEC = 0.02;

/** a held note from `start` for `duration` seconds */
const hold = (midi: number, start: number, duration: number): SungFrame[] =>
  Array.from({ length: Math.round(duration / FRAME_SEC) }, (_, i) => ({ t: start + i * FRAME_SEC, midi }));

test('nothing caught yet: step 0 of 3, still open', () => {
  const r = evaluateChordSteps([], 1, C_MAJOR);
  assert.deepEqual(r.step, { index: 0, total: 3 });
});

test('three in-tune notes, bottom up: all hit, complete, love', () => {
  const frames = [...hold(60, 0.2, 0.6), ...hold(64, 1.0, 0.6), ...hold(67, 1.8, 0.6)];
  const r = evaluateChordSteps(frames, 2.5, C_MAJOR);
  assert.deepEqual(r.step, { index: 3, total: 3 });
  assert.deepEqual(r.notes?.map((n) => n.status), ['hit', 'hit', 'hit']);
  assert.equal(r.verdict, 'love');
  assert.ok(r.ok);
});

test('any octave counts, and a slightly sharp note is close, not wrong', () => {
  const frames = [...hold(48, 0.2, 0.6), ...hold(64.45, 1.0, 0.6), ...hold(55, 1.8, 0.6)];
  const r = evaluateChordSteps(frames, 2.5, C_MAJOR);
  assert.deepEqual(r.notes?.map((n) => n.status), ['hit', 'close', 'hit']);
});

test('a note held on the root does not also catch the next step', () => {
  const r = evaluateChordSteps(hold(60, 0.2, 2), 2.3, C_MAJOR);
  assert.deepEqual(r.step, { index: 1, total: 3 });
});

test('a catch needs the note held, not a blip', () => {
  const r = evaluateChordSteps(hold(60, 0.2, STEP_CATCH_SEC / 2), 1, C_MAJOR);
  assert.equal(r.step?.index, 0);
});

test('a wrong note times out as wrong; silence times out as missing', () => {
  const t1 = STEP_TIMEOUT_SEC;
  const frames = [...hold(62, 0.2, 1)]; // D, not in C major's root slot
  const r = evaluateChordSteps(frames, t1 * 2 + 0.1, C_MAJOR);
  assert.deepEqual(r.notes?.slice(0, 2).map((n) => n.status), ['wrong', 'missing']);
  assert.equal(r.step?.index, 2);
  assert.equal(r.ok, false);
});

test('advanced order is followed: fifth first', () => {
  const target = { ...C_MAJOR, order: [2, 0, 1] };
  const frames = [...hold(67, 0.2, 0.6), ...hold(60, 1.0, 0.6), ...hold(64, 1.8, 0.6)];
  const r = evaluateChordSteps(frames, 2.5, target);
  assert.deepEqual(r.notes?.map((n) => n.status), ['hit', 'hit', 'hit']);
});

test('live colour follows the note being sung against the open step', () => {
  // root caught, now singing D while the third (E) is asked for: 200 cents flat
  const frames = [...hold(60, 0.2, 0.6), ...hold(62, 1.0, 0.5)];
  const r = evaluateChordSteps(frames, 1.5, C_MAJOR);
  assert.equal(r.step?.index, 1);
  assert.equal(Math.round(r.currentCents ?? 0), -200);
  // silent for a while: no live colour
  assert.equal(evaluateChordSteps(frames, 2.5, C_MAJOR).currentCents, null);
});
