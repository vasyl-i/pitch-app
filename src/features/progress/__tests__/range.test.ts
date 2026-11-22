import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanRange, rangeGrowth, RANGE_GROWTH_DAYS } from '../lib/range';

const DAY = 86_400_000;
const NOW = 1_800_000_000_000;
const tally = (perfect: number, count = perfect) => ({ centsSum: 0, count, perfect });
const session = (daysAgo: number, notes: Record<number, number>) => ({
  at: NOW - daysAgo * DAY,
  notesByMidi: Object.fromEntries(Object.entries(notes).map(([m, p]) => [m, tally(p, Math.max(p, 1))])),
});

test('no range without sessions that carry true pitches', () => {
  assert.equal(cleanRange([]), null);
  assert.equal(cleanRange([{ at: NOW }]), null);
});

test('a note needs repeated clean hits to count, across sessions', () => {
  assert.equal(cleanRange([session(1, { 60: 1 })]), null);
  assert.deepEqual(cleanRange([session(1, { 60: 1 }), session(2, { 60: 1 })]), { lowMidi: 60, highMidi: 60 });
  // one lucky high note does not stretch the range; notes sung off pitch never do
  assert.deepEqual(cleanRange([session(1, { 60: 3, 67: 2, 79: 1, 48: 0 })]), { lowMidi: 60, highMidi: 67 });
});

test('growth compares with the range a month ago', () => {
  const old = session(RANGE_GROWTH_DAYS + 5, { 60: 2, 67: 2 });
  const recent = session(2, { 58: 2, 71: 2 });
  assert.deepEqual(rangeGrowth([recent, old], NOW), { now: { lowMidi: 58, highMidi: 71 }, higherBy: 4, lowerBy: 2 });
});

test('growth is unknown until there is a month of history, and never negative', () => {
  assert.deepEqual(rangeGrowth([session(2, { 60: 2 })], NOW), { now: { lowMidi: 60, highMidi: 60 }, higherBy: null, lowerBy: null });
  const old = session(RANGE_GROWTH_DAYS + 5, { 55: 2, 72: 2 });
  assert.deepEqual(rangeGrowth([session(2, { 60: 2 }), old], NOW), { now: { lowMidi: 55, highMidi: 72 }, higherBy: 0, lowerBy: 0 });
  assert.equal(rangeGrowth([], NOW), null);
});
