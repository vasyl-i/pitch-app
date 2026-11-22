import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitLessonToBudget, MAX_LADDER_ROUNDS, MAX_ROUNDS, maxReps, minReps } from '../lib/budget';
import { CATALOG, sessionSeconds } from '../lib/catalog';
import type { DailyLesson } from '../model/types';

function lesson(ids: string[]): DailyLesson {
  const steps = ids.map((id, i) => {
    const activity = CATALOG.find((a) => a.id === id)!;
    return { slot: `step-${i}`, activity, reason: '', estMinutes: activity.minutes };
  });
  return { dayKey: '2026-10-14', focus: null, steps, estMinutes: 0 };
}

const fittedSeconds = (l: DailyLesson) =>
  l.steps.reduce((sum, s) => sum + sessionSeconds(s.activity, s.rounds ?? s.activity.rounds), 0);

test('a melody run is far shorter than the old multi-minute guesses', () => {
  const twinkle = CATALOG.find((a) => a.id === 'twinkle')!;
  assert.ok(twinkle.secondsPerRep >= 20 && twinkle.secondsPerRep <= 45, `${twinkle.secondsPerRep}s`);
});

test('a song runs once; a scale or arpeggio climbs keys, as far as the range allows', () => {
  const byId = (id: string) => CATALOG.find((a) => a.id === id)!;
  assert.equal(maxReps(byId('twinkle')), 1);
  assert.equal(maxReps(byId('c-major-scale')), MAX_LADDER_ROUNDS);
  // an octave scale in a 15-semitone range (13 usable): two keys
  assert.equal(maxReps(byId('c-major-scale'), { lowMidi: 53, highMidi: 68 }), 2);
  const fit = fitLessonToBudget(lesson(['twinkle', 'c-major-scale']), 30, { lowMidi: 53, highMidi: 68 });
  assert.deepEqual(fit.steps.map((s) => s.rounds), [1, 2]);
});

test('a 4-minute day of three exercises lands within half a repetition of its budget', () => {
  const fit = fitLessonToBudget(lesson(['note-echo', 'c-major-scale', 'major-arpeggio']), 4);
  const longestRep = Math.max(...fit.steps.map((s) => s.activity.secondsPerRep));
  assert.ok(Math.abs(fittedSeconds(fit) - 4 * 60) <= longestRep / 2, `${fittedSeconds(fit)}s`);
  assert.equal(fit.estSeconds, fittedSeconds(fit));
});

test('a long day stretches repetitions between the default and the cap', () => {
  const fit = fitLessonToBudget(lesson(['note-echo', 'twinkle']), 30);
  for (const s of fit.steps) {
    assert.ok(s.rounds! >= s.activity.rounds);
    assert.ok(s.rounds! <= maxReps(s.activity));
  }
  // both capped: the day stays short instead of looping forever
  assert.ok(fit.steps.every((s) => s.rounds === maxReps(s.activity)));
});

test('a day over budget trims repetitions, never below the floor', () => {
  const ids = ['note-echo', 'melody-echo', 'c-major-scale', 'major-arpeggio', 'twinkle'];
  const atDefaults = lesson(ids).steps.reduce((sum, s) => sum + sessionSeconds(s.activity), 0);
  const fit = fitLessonToBudget(lesson(ids), 3);
  assert.ok(fittedSeconds(fit) < atDefaults, `${fittedSeconds(fit)}s vs ${atDefaults}s`);
  // with no time at all, everything sits at its floor rather than vanishing
  const none = fitLessonToBudget(lesson(ids), 0);
  for (const s of none.steps) assert.equal(s.rounds, minReps(s.activity), s.activity.id);
  assert.ok(none.steps.every((s) => s.rounds! >= 1));
});

test('time spreads across exercises rather than piling onto one', () => {
  const fit = fitLessonToBudget(lesson(['note-echo', 'c-major-scale', 'major-arpeggio']), 4);
  const secs = fit.steps.map((s) => sessionSeconds(s.activity, s.rounds));
  assert.ok(Math.max(...secs) - Math.min(...secs) <= Math.max(...fit.steps.map((s) => s.activity.secondsPerRep)) + 10);
});

test('no exercise ever runs more than MAX_ROUNDS rounds, however long the day', () => {
  assert.equal(MAX_ROUNDS, 6);
  for (const a of CATALOG) assert.ok(maxReps(a) <= MAX_ROUNDS, a.id);
});
