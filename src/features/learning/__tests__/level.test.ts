import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activityById, catalogForTier, isCoreWork } from '../lib/catalog';
import { FIRST_DAY_EXERCISES, LEVEL_CHALLENGE, firstDayScore, levelForScore } from '../lib/level';
import { mulberry32 } from '../lib/seeded';
import { planVariedWeek } from '../lib/weeklyPlan';

test('the first day uses free melody exercises that exist', () => {
  for (const id of FIRST_DAY_EXERCISES) {
    const activity = activityById('melody', id);
    assert.ok(activity, `${id} is in the catalog`);
    assert.equal(activity.tier, 'free', `${id} is free`);
  }
});

test('levels follow the score thresholds', () => {
  assert.equal(levelForScore(0), 'newbie');
  assert.equal(levelForScore(59), 'newbie');
  assert.equal(levelForScore(60), 'rising-star');
  assert.equal(levelForScore(84), 'rising-star');
  assert.equal(levelForScore(85), 'headliner');
  assert.equal(levelForScore(100), 'headliner');
});

test('the first-day score is the mean of the scores there are', () => {
  assert.equal(firstDayScore([]), 0);
  assert.equal(firstDayScore([50, 70]), 60);
  assert.equal(firstDayScore([90, 81, 84]), 85);
});

test('a level keeps the core work in its challenge band (songs aside)', () => {
  for (const level of ['newbie', 'headliner'] as const) {
    const { min, max } = LEVEL_CHALLENGE[level];
    const band = catalogForTier('premium').filter(isCoreWork).filter((a) => a.challenge >= min && a.challenge <= max);
    if (band.length < 4) continue; // too small a band falls back to everything
    for (let seed = 0; seed < 5; seed++) {
      for (const day of planVariedWeek(15, 'premium', mulberry32(seed), { level })) {
        for (const { role, activity } of day) {
          if (role !== 'core' || activity.role === 'song') continue;
          assert.ok(activity.challenge >= min && activity.challenge <= max, `${activity.id} (${activity.challenge}) fits ${level}`);
        }
      }
    }
  }
});

test('goals still leave every day full', () => {
  const week = planVariedWeek(10, 'free', mulberry32(4), { goals: ['hit-notes'] });
  assert.equal(week.length, 7);
  for (const day of week) assert.ok(day.length >= 3);
});
