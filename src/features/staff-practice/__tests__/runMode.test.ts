import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildRangeRun } from '@/entities/exercise/rangeRun';
import { melodyById } from '@/entities/exercise/library';
import { runMode } from '../lib/runMode';

const scale = melodyById('c-major-scale')!;
const song = melodyById('twinkle')!;

test('a song is heard, then sung along with', () => {
  assert.deepEqual(runMode(song, false), { singAlongOnly: true, listenFirst: true });
});

test('a whole song goes straight to the sing-along', () => {
  assert.deepEqual(runMode(song, true), { singAlongOnly: true, listenFirst: false });
});

test('a range run hears its first key, then sings along', () => {
  assert.deepEqual(runMode(buildRangeRun(scale), true), { singAlongOnly: true, listenFirst: true });
});

test('a scale is heard, then sung along with', () => {
  assert.deepEqual(runMode(scale, false), { singAlongOnly: true, listenFirst: true });
});
