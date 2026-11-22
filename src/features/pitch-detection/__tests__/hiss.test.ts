import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hissFeatures } from '../lib/hiss';
import { fan, forEachChunk, micNoise, rumble, shh, sss, vowel } from './fixtures/hissSignals';

function median(x: Float32Array) {
  const fs: ReturnType<typeof hissFeatures>[] = [];
  forEachChunk(x, (c) => fs.push(hissFeatures(c)));
  const m = (k: 'level' | 'zcr' | 'hfRatio') => fs.map((f) => f[k]).sort((a, b) => a - b)[fs.length >> 1];
  return { level: m('level'), zcr: m('zcr'), hfRatio: m('hfRatio') };
}

test('an "sss" reads as bright, fast-crossing noise', () => {
  const s = median(sss(1));
  assert.ok(s.zcr > 0.4, `zcr ${s.zcr}`);
  assert.ok(s.hfRatio > 0.4, `hfRatio ${s.hfRatio}`);
  assert.ok(s.level > 0.05, `level ${s.level}`);
  const sh = median(shh(1));
  assert.ok(sh.zcr > 0.2 && sh.hfRatio > 0.09, `shh zcr ${sh.zcr} hf ${sh.hfRatio}`);
});

test('voices and room sounds do not look like a hiss', () => {
  for (const [name, x] of [
    ['vowel 110Hz', vowel(110, 1)],
    ['vowel 220Hz', vowel(220, 1)],
    ['breathy vowel 440Hz', vowel(440, 1, 0.1, 0.6)],
    ['rumble', rumble(1)],
    ['fan', fan(1)],
  ] as const) {
    const f = median(x);
    assert.ok(f.zcr < 0.2, `${name}: zcr ${f.zcr.toFixed(3)}`);
    assert.ok(f.hfRatio < 0.09, `${name}: hfRatio ${f.hfRatio.toFixed(3)}`);
  }
});

test("the mic's own hiss is hiss-shaped but faint", () => {
  const f = median(micNoise(1));
  assert.ok(f.zcr > 0.4);
  assert.ok(f.level < 0.004, `level ${f.level}`);
});

test('silence and empty chunks read as nothing', () => {
  assert.deepEqual(hissFeatures(new Float32Array(512)), { level: 0, zcr: 0, hfRatio: 0 });
  assert.deepEqual(hissFeatures(new Float32Array(0)), { level: 0, zcr: 0, hfRatio: 0 });
});
