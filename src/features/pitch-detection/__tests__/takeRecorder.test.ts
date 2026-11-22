import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureTakeChunk, clearTake, lastTake, MAX_TAKE_SEC, playbackGain, startTake, stopTake } from '../lib/takeRecorder';

const chunk = (n: number, value: number) => new Float32Array(n).fill(value);

test('nothing is kept unless a take was started', () => {
  clearTake();
  captureTakeChunk(chunk(512, 0.5), 44100);
  stopTake();
  assert.equal(lastTake(), null);
});

test('a take is the captured audio at half the rate, in order', () => {
  startTake();
  captureTakeChunk(new Float32Array([0.2, 0.4, 1, 0]), 44100);
  captureTakeChunk(chunk(512, 0.1), 44100);
  stopTake();
  const take = lastTake();
  assert.ok(take);
  assert.equal(take.sampleRate, 22050);
  assert.equal(take.samples.length, 2 + 256);
  assert.ok(Math.abs(take.samples[0] - 0.3) < 1e-6);
  assert.ok(Math.abs(take.samples[1] - 0.5) < 1e-6);
  assert.ok(Math.abs(take.samples[2] - 0.1) < 1e-6);
});

test('the chunk is copied, so the recorder may reuse its buffer', () => {
  startTake();
  const buffer = chunk(4, 0.5);
  captureTakeChunk(buffer, 44100);
  buffer.fill(0);
  stopTake();
  assert.ok(Math.abs(lastTake()!.samples[0] - 0.5) < 1e-6);
});

test('a take spanning many blocks keeps every sample', () => {
  startTake();
  for (let i = 0; i < 400; i++) captureTakeChunk(chunk(512, i / 400), 44100);
  stopTake();
  const { samples } = lastTake()!;
  assert.equal(samples.length, 400 * 256);
  assert.ok(Math.abs(samples[samples.length - 1] - 399 / 400) < 1e-6);
});

test('a take stops growing at the cap', () => {
  startTake();
  const big = chunk(44100, 0.1);
  for (let s = 0; s < MAX_TAKE_SEC + 5; s++) captureTakeChunk(big, 44100);
  stopTake();
  assert.equal(lastTake()!.samples.length, MAX_TAKE_SEC * 22050);
});

test('starting a new take or clearing discards the old one', () => {
  startTake();
  captureTakeChunk(chunk(512, 0.5), 44100);
  stopTake();
  assert.ok(lastTake());
  startTake();
  assert.equal(lastTake(), null);
  clearTake();
  assert.equal(lastTake(), null);
});

test('playback gain lifts a quiet take, within a limit', () => {
  assert.ok(Math.abs(playbackGain(new Float32Array([0.1, -0.2])) - 4) < 1e-6);
  assert.equal(playbackGain(new Float32Array([0.001])), 12);
  assert.equal(playbackGain(new Float32Array([0, 0])), 1);
});

test('a rendered take matches the output rate and keeps its duration', async () => {
  const { renderTake } = await import('../lib/takeRecorder');
  const samples = new Float32Array(22050).fill(0.2);
  const out = renderTake({ samples, sampleRate: 22050 }, 48000);
  assert.equal(out.length, 48000);
  assert.ok(Math.abs(out[1000] - 0.8) < 1e-5, 'lifted to the target peak');
});
