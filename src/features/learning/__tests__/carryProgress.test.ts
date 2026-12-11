import assert from 'node:assert/strict';
import { test } from 'node:test';
import { carryProgress } from '../lib/carryProgress';

const step = (slot: string, activityId: string) => ({ slot, kind: 'ear' as const, activityId });

test('a step in the same slot with the same exercise keeps its progress', () => {
  const prev = { steps: [step('warmup-1', 'a'), step('warmup-2', 'b')], completedSlots: ['warmup-1'], partialProgress: {} };
  const carried = carryProgress(prev, [step('warmup-1', 'a'), step('warmup-2', 'c')]);
  assert.deepEqual([...carried], [['warmup-1', 'warmup-1']]);
});

test('a finished exercise that moved to another slot stays finished', () => {
  const prev = { steps: [step('warmup-1', 'a'), step('breath', 'b')], completedSlots: ['warmup-1', 'breath'], partialProgress: {} };
  const carried = carryProgress(prev, [step('warmup-1', 'b'), step('warmup-2', 'a')]);
  assert.equal(carried.get('warmup-1'), 'breath');
  assert.equal(carried.get('warmup-2'), 'warmup-1');
});

test('a part-done exercise follows its new slot; an untouched one carries nothing', () => {
  const prev = { steps: [step('ear-1', 'x'), step('ear-2', 'y')], completedSlots: [], partialProgress: { 'ear-1': {} } };
  const carried = carryProgress(prev, [step('ear-2', 'x'), step('ear-3', 'y')]);
  assert.deepEqual([...carried], [['ear-2', 'ear-1']]);
});

test('each old step is used once', () => {
  const prev = { steps: [step('ear-1', 'x')], completedSlots: ['ear-1'], partialProgress: {} };
  const carried = carryProgress(prev, [step('ear-2', 'x'), step('ear-3', 'x')]);
  assert.equal(carried.size, 1);
});
