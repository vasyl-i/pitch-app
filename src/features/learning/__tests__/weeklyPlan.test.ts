import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capacitySeconds } from '../lib/budget';
import { CATALOG, catalogForTier, FREE_CATALOG } from '../lib/catalog';
import { mulberry32 } from '../lib/seeded';
import {
  canRemoveExercise,
  fitWeeklyDay,
  generateDefaultWeeklyPlan,
  MAX_EXERCISES_PER_DAY,
  planHasPremiumActivity,
  planPredatesFreeCatalogExpansion,
  planRepeatsEveryDay,
  weeklyPlanFromSteps,
} from '../lib/weeklyPlan';
import type { WeekdayIndex, WeeklyPlan } from '../model/types';

const DAYS = [0, 1, 2, 3, 4, 5, 6] as WeekdayIndex[];
const ids = (plan: WeeklyPlan, day: WeekdayIndex) => (plan[day] ?? []).map((e) => e.activityId);

test('songs are free', () => {
  for (const id of ['twinkle', 'mary-lamb', 'london-bridge', 'ode-to-joy']) {
    assert.equal(CATALOG.find((a) => a.id === id)?.tier, 'free', `${id} should be free`);
  }
});

test('ear drills and the scale/arpeggio warm-ups are free, and free plans use them', () => {
  const nowFree = [
    'echo-interval', 'sing-interval', 'finish-melody', 'major-minor', 'odd-one-out',
    'c-major-scale', 'major-arpeggio', 'e-minor-scale', 'minor-arpeggio',
  ];
  for (const id of nowFree) assert.equal(CATALOG.find((a) => a.id === id)?.tier, 'free', `${id} should be free`);
  const used = new Set<string>();
  for (let seed = 0; seed < 5; seed++) {
    const plan = generateDefaultWeeklyPlan(10, 'free', mulberry32(seed));
    for (const day of DAYS) for (const id of ids(plan, day)) used.add(id);
  }
  for (const id of nowFree) assert.ok(used.has(id), `${id} never scheduled in a free plan`);
});

test('every day of the default plan holds enough exercises to fill the budget', () => {
  for (const [minutes, count] of [[5, 3], [10, 5], [15, 7], [20, 8]] as const) {
    for (const tier of ['free', 'premium'] as const) {
      const plan = generateDefaultWeeklyPlan(minutes, tier, mulberry32(1));
      for (const day of DAYS) {
        const activities = (plan[day] ?? []).map((e) => CATALOG.find((a) => a.id === e.activityId)!);
        assert.ok(activities.length >= count, `${tier} ${minutes} min, day ${day}: ${activities.length}`);
        const capacity = activities.reduce((sum, a) => sum + capacitySeconds(a), 0);
        // unless it is already full, or holds the tier's whole catalog
        const full = activities.length === MAX_EXERCISES_PER_DAY || activities.length === catalogForTier(tier).length;
        assert.ok(capacity >= minutes * 60 || full, `${tier} ${minutes} min, day ${day}`);
      }
    }
  }
});

test('no exercise repeats within a day, nor on consecutive days while the pool allows', () => {
  // the free pool (9) fits two consecutive 5-minute days (3 each) without overlap
  for (let seed = 0; seed < 20; seed++) {
    for (const [tier, minutes] of [['free', 5], ['premium', 15]] as const) {
      const plan = generateDefaultWeeklyPlan(minutes, tier, mulberry32(seed));
      for (const day of DAYS) {
        const today = ids(plan, day);
        assert.equal(new Set(today).size, today.length, `duplicate within day ${day}`);
        if (day === 0) continue;
        const yesterday = new Set(ids(plan, (day - 1) as WeekdayIndex));
        assert.ok(!today.some((id) => yesterday.has(id)), `${tier} seed ${seed}: day ${day} repeats day ${day - 1}`);
      }
    }
  }
});

test('a free week covers the whole free catalog', () => {
  // 10 minutes: enough core slots across the week for every free exercise
  const plan = generateDefaultWeeklyPlan(10, 'free', mulberry32(7));
  const used = new Set(DAYS.flatMap((d) => ids(plan, d)));
  // what the current UI language offers of it (some songs are offered in one language only)
  for (const a of catalogForTier('free')) assert.ok(used.has(a.id), `${a.id} never scheduled`);
  for (const id of used) assert.ok(FREE_CATALOG.some((a) => a.id === id), `${id} is not free`);
});

test('every premium day includes a premium exercise; free plans none', () => {
  const premium = generateDefaultWeeklyPlan(5, 'premium', mulberry32(3));
  const premiumIds = new Set(CATALOG.filter((a) => a.tier === 'premium').map((a) => a.id));
  for (const day of DAYS) assert.ok(ids(premium, day).some((id) => premiumIds.has(id)), `day ${day}`);
  assert.ok(planHasPremiumActivity(premium));
  assert.ok(!planHasPremiumActivity(generateDefaultWeeklyPlan(15, 'free', mulberry32(3))));
});

test('warm-ups and cool-downs are easy', () => {
  const plan = generateDefaultWeeklyPlan(15, 'premium', mulberry32(11));
  for (const day of DAYS) {
    const entries = plan[day] ?? [];
    for (const entry of [entries[0], entries[entries.length - 1]]) {
      const activity = CATALOG.find((a) => a.id === entry.activityId);
      assert.ok(activity && activity.challenge <= 0.35, `${entry.activityId} on day ${day}`);
    }
  }
});

test('detects the legacy same-list-every-day plan', () => {
  const legacy = weeklyPlanFromSteps([
    { kind: 'ear', activityId: 'note-echo' },
    { kind: 'melody', activityId: 'twinkle' },
  ]);
  assert.ok(planRepeatsEveryDay(legacy));
  assert.ok(!planRepeatsEveryDay(generateDefaultWeeklyPlan(10, 'free', mulberry32(5))));
  assert.ok(!planRepeatsEveryDay({}));
});

test('recognises a free plan built before the free catalog grew', () => {
  const old = weeklyPlanFromSteps([
    { kind: 'ear', activityId: 'note-echo' },
    { kind: 'melody', activityId: 'twinkle' },
  ]);
  assert.ok(planPredatesFreeCatalogExpansion(old));
  // anything newer in it means it was made or edited since
  assert.ok(!planPredatesFreeCatalogExpansion({ ...old, 2: [{ kind: 'ear', activityId: 'sing-interval' }] }));
  assert.ok(!planPredatesFreeCatalogExpansion({}));
  // a freshly generated free plan uses the new exercises, so it's never refreshed again
  assert.ok(!planPredatesFreeCatalogExpansion(generateDefaultWeeklyPlan(5, 'free', mulberry32(2))));
});

test('every day is shaped like a voice lesson: warm-up, work, a song, cool-down', () => {
  const role = (id: string) => CATALOG.find((a) => a.id === id)?.role;
  for (const tier of ['free', 'premium'] as const) {
    const plan = generateDefaultWeeklyPlan(15, tier, mulberry32(21));
    for (const day of DAYS) {
      const list = ids(plan, day);
      assert.equal(role(list[0]), 'warmup', `${tier} day ${day} opens with ${list[0]}`);
      assert.equal(role(list[list.length - 1]), 'cooldown', `${tier} day ${day} ends with ${list[list.length - 1]}`);
      const middle = list.slice(1, -1);
      assert.ok(middle.some((id) => role(id) === 'song'), `${tier} day ${day} has no song`);
      assert.ok(middle.every((id) => role(id) !== 'warmup' && role(id) !== 'cooldown'), `${tier} day ${day} uses a warm-up as core work`);
    }
  }
});

test('the catalog fingerprint is stable and differs by tier', async () => {
  const { catalogFingerprint } = await import('../lib/weeklyPlan');
  assert.equal(catalogFingerprint('free'), catalogFingerprint('free'));
  assert.notEqual(catalogFingerprint('free'), catalogFingerprint('premium'));
});

test('a rebuild keeps a started today and hand-edited days, and refreshes the rest', async () => {
  const { mergeRebuiltPlan, withEditedDay } = await import('../lib/weeklyPlan');
  const e = (id: string) => ({ kind: 'melody' as const, activityId: id });
  const fresh: WeeklyPlan = { 0: [e('new-0')], 1: [e('new-1')], 2: [e('new-2')], 3: [e('new-3')] };
  let current: WeeklyPlan = { 0: [e('old-0')], 1: [e('old-1'), e('gone')], 2: [e('old-2')], 3: [e('old-3')] };
  current = withEditedDay(current, 2, [e('old-2'), e('mine')]);
  current = withEditedDay(current, 3, [e('gone')]);
  const available = new Set(['melody:old-1', 'melody:old-2', 'melody:mine', 'melody:new-0', 'melody:new-1', 'melody:new-2', 'melody:new-3']);

  const started = mergeRebuiltPlan(fresh, current, { today: 1, todayStarted: true, available });
  assert.deepEqual(ids(started, 0), ['new-0'], 'an untouched day is rebuilt');
  assert.deepEqual(ids(started, 1), ['old-1'], 'a started today is kept, less what can no longer be opened');
  assert.deepEqual(ids(started, 2), ['old-2', 'mine'], 'a hand-edited day is kept');
  assert.deepEqual(ids(started, 3), ['new-3'], 'a hand-edited day with nothing left to open is rebuilt');

  const notStarted = mergeRebuiltPlan(fresh, current, { today: 1, todayStarted: false, available });
  assert.deepEqual(ids(notStarted, 1), ['new-1'], 'today not started is rebuilt');
});

test('editing a day marks it custom, and an emptied day is removed', async () => {
  const { dayIsCustom, withEditedDay } = await import('../lib/weeklyPlan');
  const plan = withEditedDay({ 0: [{ kind: 'ear', activityId: 'note-echo' }] }, 0, [{ kind: 'ear', activityId: 'note-echo' }, { kind: 'melody', activityId: 'twinkle' }]);
  assert.ok(dayIsCustom(plan[0]));
  assert.ok(!dayIsCustom(generateDefaultWeeklyPlan(10, 'free', mulberry32(1))[0]));
  assert.equal(withEditedDay(plan, 0, [])[0], undefined);
});

test('the editor shows a day fitted to the daily minutes, as Today runs it', () => {
  for (const minutes of [5, 10, 15] as const) {
    const plan = generateDefaultWeeklyPlan(minutes, 'free', mulberry32(7));
    for (const day of DAYS) {
      const { items, totalSeconds } = fitWeeklyDay(plan[day] ?? [], minutes);
      assert.equal(items.length, (plan[day] ?? []).length);
      assert.equal(totalSeconds, items.reduce((sum, i) => sum + i.seconds, 0));
      // within a minute of what the singer chose: an average, not a stopwatch
      assert.ok(Math.abs(totalSeconds - minutes * 60) <= 60, `${minutes} min, day ${day}: ${totalSeconds}s`);
    }
  }
});

test('removing an exercise is refused only when the rest cannot fill five minutes', () => {
  const short = [{ activityId: 'twinkle', kind: 'melody' as const }, { activityId: 'mary-lamb', kind: 'melody' as const }];
  // two songs run once each: well under five minutes either way
  assert.equal(canRemoveExercise(short, 0), false);
  assert.equal(canRemoveExercise([short[0]], 0), true, 'clearing the whole day is fine');
  const plan = generateDefaultWeeklyPlan(15, 'free', mulberry32(3));
  assert.equal(canRemoveExercise(plan[0]!, 0), true);
});
