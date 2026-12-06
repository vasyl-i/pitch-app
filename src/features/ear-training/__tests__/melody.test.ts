/**
 * Echo-the-melody phrases are tunes in one major key: they start on a tonic
 * triad note, end on the tonic reached by step, move mostly by step, and only
 * leap a third onto a triad note before stepping back.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateMelody, melodyDegrees } from '../lib/theory';

const MAJOR_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
const TRIAD = new Set([0, 2, 4, 7]);

test('every phrase follows the shape rules', () => {
  for (let n = 3; n <= 8; n++) {
    for (let i = 0; i < 300; i++) {
      const line = melodyDegrees(n, 7);
      assert.equal(line.length, n);
      assert.ok(TRIAD.has(line[0]) && line[0] !== 7, `start ${line}`);
      const last = line[n - 1];
      assert.ok(last === 0 || last === 7, `end ${line}`);
      assert.equal(Math.abs(line[n - 2] - last), 1, `approach by step ${line}`);
      for (let k = 1; k < n; k++) {
        const move = line[k] - line[k - 1];
        assert.ok(Math.abs(move) <= 2, `leap too big ${line}`);
        if (Math.abs(move) === 2) {
          assert.ok(TRIAD.has(line[k]), `leap onto a non-triad note ${line}`);
          if (k + 1 < n) assert.equal(line[k + 1] - line[k], -Math.sign(move), `no step back after leap ${line}`);
        }
      }
    }
  }
});

test('melodies stay in one major key and inside the range', () => {
  const range = { low: 52, high: 72 };
  for (let i = 0; i < 300; i++) {
    const notes = generateMelody(3 + (i % 6), range);
    const tonic = notes[notes.length - 1].midi % 12;
    for (const n of notes) {
      assert.ok(MAJOR_PCS.has((n.midi - tonic + 12) % 12), 'note out of key');
      assert.ok(n.midi >= range.low && n.midi <= range.high, 'note out of range');
    }
  }
});
