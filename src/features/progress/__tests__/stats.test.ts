import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LISTENING_ONLY_EXERCISE_IDS, perfectNoteCount, singingAccuracy, singingRhythm } from '../lib/stats';
import type { SessionRecord } from '../model/progressStore';

const NOW = Date.UTC(2026, 9, 24, 12);
const DAY = 24 * 60 * 60 * 1000;

function session(exerciseId: string, score: number, avgCents: number, at = NOW - DAY): SessionRecord {
  return { exerciseId, exerciseTitle: exerciseId, at, score, stars: 0, avgCents, stability: score, rhythm: score, notes: {} };
}

test('the listening-only ids are exactly the ear drills that need no mic', () => {
  // read as text: the definitions module pulls in React Native, which node can't load
  const source = readFileSync(new URL('../../ear-training/model/definitions.ts', import.meta.url), 'utf8');
  const drills = [...source.matchAll(/^  id: '([^']+)',[\s\S]*?^  needsMic: (true|false),/gm)];
  assert.ok(drills.length >= 9, 'found the drill definitions');
  const expected = drills.filter(([, , needsMic]) => needsMic === 'false').map(([, id]) => `ear:${id}`).sort();
  assert.deepEqual([...LISTENING_ONLY_EXERCISE_IDS].sort(), expected);
});

test('listening drills stay out of singing accuracy', () => {
  const sessions = [session('ear:major-minor', 100, 0), session('ear:note-echo', 60, 20), session('c-major-scale', 80, 10)];
  assert.equal(singingAccuracy(sessions), 70);
  assert.equal(singingAccuracy([session('ear:odd-one-out', 100, 0)]), null);
});

test('rhythm comes from the piano-roll exercises, never from ear drills', () => {
  assert.equal(singingRhythm([session('ear:note-echo', 100, 0), session('c-major-scale', 80, 10), session('twinkle', 70, 10)]), 75);
  assert.equal(singingRhythm([session('ear:note-echo', 100, 0)]), null);
});

test('perfect notes add up across attempts and pitch classes', () => {
  const tally = (perfect: number) => ({ centsSum: 0, count: 10, perfect });
  const sung = { ...session('twinkle', 70, 10), notes: { 0: tally(3), 7: tally(2) } };
  assert.equal(perfectNoteCount([sung, { ...sung, notes: { 4: tally(4) } }]), 9);
  assert.equal(perfectNoteCount([]), 0);
});
