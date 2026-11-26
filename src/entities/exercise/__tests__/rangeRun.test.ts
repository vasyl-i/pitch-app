import assert from 'node:assert/strict';
import { test } from 'node:test';
import { melodyById } from '../library';
import { createPhraseEvaluator } from '../evaluation';
import { buildRangeRun, demoNotes, demoSeconds, planRangeRun, rangeRunBaseId, rangeRunId, rangeRunNotes, rangeRunShifts, soundedNotes } from '../rangeRun';
import { transposeExercise } from '../transpose';

const scale = melodyById('c-major-scale')!; // C4–C5, an octave
const passSec = scale.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);

test('a range run climbs key by key, then retraces its way down', () => {
  assert.deepEqual(rangeRunShifts({ startShift: -3, keys: 4 }), [-3, -2, -1, 0, -1, -2, -3]);
  assert.deepEqual(rangeRunShifts({ startShift: 2, keys: 1 }), [2]);
});

test('every key of the run stays inside the training range (less its margin)', () => {
  const range = { lowMidi: 50, highMidi: 70 }; // usable 51–69
  const shape = planRangeRun(scale, range, 5);
  const midis = rangeRunNotes(scale, shape).map((n) => n.midi);
  assert.ok(Math.min(...midis) >= 51, `lowest ${Math.min(...midis)}`);
  assert.ok(Math.max(...midis) <= 69, `highest ${Math.max(...midis)}`);
  assert.equal(shape.keys, 5);
});

test('a narrow range gets fewer keys, never notes outside it', () => {
  const range = { lowMidi: 55, highMidi: 70 }; // usable 56–69: an octave fits in two keys
  const shape = planRangeRun(scale, range, 5);
  assert.equal(shape.keys, 2);
  const midis = rangeRunNotes(scale, shape).map((n) => n.midi);
  assert.ok(Math.min(...midis) >= 56 && Math.max(...midis) <= 69);
});

test('passes follow one another with two beats of rest, in time order', () => {
  const notes = rangeRunNotes(scale, { startShift: 0, keys: 3 });
  assert.equal(notes.length, scale.notes.length * 5);
  for (let i = 1; i < notes.length; i++) assert.ok(notes[i].start >= notes[i - 1].start, `note ${i} out of order`);
  const second = notes[scale.notes.length];
  assert.ok(Math.abs(second.start - (passSec + 120 / scale.bpm)) < 1e-9);
  assert.equal(second.midi, scale.notes[0].midi + 1);
});

test('range-run ids resolve back to their base exercise', () => {
  const id = rangeRunId('c-major-scale');
  assert.equal(rangeRunBaseId(id), 'c-major-scale');
  assert.equal(rangeRunBaseId('c-major-scale'), null);
  const run = melodyById(id);
  assert.ok(run, 'melodyById resolves a range run');
  assert.equal(run!.id, id);
  assert.equal(buildRangeRun(scale).category, scale.category);
  // only scales and arpeggios can run
  assert.equal(melodyById(rangeRunId('twinkle')), undefined);
});

test("every key but the first is led into by a preview of its first note, filling the rest between", () => {
  const run = buildRangeRun(scale, { startShift: 0, keys: 3 });
  const previews = run.previewNotes!;
  const size = scale.notes.length;
  assert.equal(previews.length, 4); // 5 keys sung
  previews.forEach((p, i) => {
    const before = run.notes[(i + 1) * size - 1];
    const next = run.notes[(i + 1) * size];
    assert.equal(p.midi, next.midi);
    assert.ok(Math.abs(p.start - (before.start + before.duration)) < 1e-6, 'starts as the last key ends');
    assert.ok(Math.abs(p.start + p.duration - next.start) < 1e-6, 'ends as the next key starts');
  });
  // one key has nothing between
  assert.deepEqual(buildRangeRun(scale, { startShift: 0, keys: 1 }).previewNotes, []);
});

test('previews sound and transpose with the notes but are never among them', () => {
  const run = buildRangeRun(scale, { startShift: 0, keys: 2 });
  assert.equal(run.notes.length, scale.notes.length * 3);
  const sounded = soundedNotes(run);
  assert.equal(sounded.length, run.notes.length + run.previewNotes!.length);
  assert.equal(soundedNotes(scale), scale.notes);
  const up = transposeExercise(run, 2);
  assert.deepEqual(up.previewNotes!.map((n) => n.midi), run.previewNotes!.map((n) => n.midi + 2));
});

test('humming along with the preview, or staying silent through it, scores the same', () => {
  const run = buildRangeRun(scale, { startShift: 0, keys: 2 });
  const score = (withPreviews: boolean) => {
    const evaluator = createPhraseEvaluator(run.notes, run.previewNotes);
    for (const n of withPreviews ? soundedNotes(run) : run.notes) {
      // frames land about 0.05 s after they are sung, like the real detector's
      for (let t = n.start; t < n.start + n.duration - 1e-9; t += 0.03) evaluator.addFrame(t + 0.05, n.midi);
    }
    return evaluator.summary();
  };
  const silent = score(false);
  const hummed = score(true);
  assert.equal(silent.results.length, run.notes.length);
  assert.equal(hummed.results.length, run.notes.length);
  assert.equal(silent.rhythm, 100);
  assert.equal(hummed.rhythm, 100);
  assert.equal(hummed.score, silent.score);
});

test('the listen step sounds the first key only, in the key it is sung in', () => {
  const run = transposeExercise(buildRangeRun(scale, { startShift: -2, keys: 3 }), 1);
  assert.deepEqual(demoNotes(run).map((n) => n.midi), scale.notes.map((n) => n.midi - 1));
  assert.ok(Math.abs(demoSeconds(run) - passSec) < 1e-9);
  // any other exercise is heard whole
  assert.equal(demoNotes(scale), scale.notes);
});
