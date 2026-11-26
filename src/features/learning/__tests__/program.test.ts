import assert from 'node:assert/strict';
import { test } from 'node:test';
import { melodyById } from '../../../entities/exercise/library';
import { rangeRunBaseId, rangeRunNotes } from '../../../entities/exercise/rangeRun';
import { activityById } from '../lib/catalog';
import { SINGING_LEVELS, type SingingLevel } from '../lib/level';
import {
  generateProgramDay,
  LEVEL_DIFFICULTIES,
  LEVEL_SESSION_MINUTES,
  PROGRAM_TEMPLATE,
  previewProgramDays,
  type ProgramInput,
  type ProgramTier,
} from '../lib/program';
import type { DailyLesson, LessonStep } from '../model/types';

const TIERS: ProgramTier[] = ['free', 'premium'];
const RANGE = { lowMidi: 48, highMidi: 67 };
const DAYS = 60;

function input(level: SingingLevel, tier: ProgramTier, extra: Partial<ProgramInput> = {}): ProgramInput {
  return { seed: 'singer-1', level, tier, range: RANGE, ...extra };
}

function days(level: SingingLevel, tier: ProgramTier, extra: Partial<ProgramInput> = {}): DailyLesson[] {
  const keys = Array.from({ length: DAYS }, (_, i) => `day-${i + 1}`);
  return previewProgramDays(input(level, tier, extra), 1, keys);
}

/** the exercise behind a sung step (a range run's base) */
function exerciseOf(step: LessonStep) {
  if (step.activity.kind !== 'melody') return undefined;
  return melodyById(rangeRunBaseId(step.activity.id) ?? step.activity.id);
}

const slotOf = (step: LessonStep) => step.slot.replace(/-\d+$/, '');

for (const level of SINGING_LEVELS) {
  for (const tier of TIERS) {
    const label = `${tier} ${level}`;
    const plan = days(level, tier);

    test(`${label}: every day has the voice-lesson shape`, () => {
      const expected = PROGRAM_TEMPLATE[tier].flatMap(({ slot, count }) => Array<string>(count).fill(slot));
      plan.forEach((day, i) => assert.deepEqual(day.steps.map(slotOf), expected, `day ${i + 1}`));
    });

    test(`${label}: only the tier's exercises, at the level's difficulties`, () => {
      const allowed = new Set(LEVEL_DIFFICULTIES[level]);
      for (const [i, day] of plan.entries()) {
        for (const step of day.steps) {
          if (tier === 'free') assert.equal(step.activity.tier, 'free', `day ${i + 1}: ${step.activity.id}`);
          const exercise = exerciseOf(step);
          if (exercise) assert.ok(allowed.has(exercise.difficulty), `day ${i + 1}: ${exercise.id} is ${exercise.difficulty}`);
          if (exercise?.category === 'belt') assert.equal(level, 'headliner', `day ${i + 1}: belt for ${level}`);
        }
      }
    });

    test(`${label}: no exercise twice in a day; ear drills distinct, never both listening-only`, () => {
      for (const [i, day] of plan.entries()) {
        const ids = day.steps.map((s) => `${s.activity.kind}:${s.activity.id}`);
        assert.equal(new Set(ids).size, ids.length, `day ${i + 1}: ${ids.join(', ')}`);
        const ear = day.steps.filter((s) => s.activity.kind === 'ear');
        assert.equal(ear.length, 2);
        assert.ok(!ear.every((s) => s.activity.listeningOnly), `day ${i + 1}: two listening drills`);
      }
    });

    test(`${label}: ear drills run at a difficulty the drill has`, () => {
      for (const day of plan) {
        for (const step of day.steps.filter((s) => s.activity.kind === 'ear')) {
          const drill = activityById('ear', step.activity.id)!;
          if (drill.difficulties) assert.ok(drill.difficulties.includes(step.difficultyId!), `${drill.id}: ${step.difficultyId}`);
          else assert.equal(step.difficultyId, undefined);
        }
      }
    });

    test(`${label}: the finale fits the level`, () => {
      for (const [i, day] of plan.entries()) {
        const finale = day.steps[day.steps.length - 1];
        assert.ok(finale.finale, `day ${i + 1} has a finale`);
        if (level === 'newbie') {
          assert.equal(finale.finale!.mode, 'song');
        } else {
          assert.equal(finale.finale!.mode, (i + 1) % 2 === 0 ? 'range-run' : 'whole-song', `day ${i + 1}`);
        }
        if (finale.finale!.mode === 'range-run') {
          const base = exerciseOf(finale)!;
          const midis = rangeRunNotes(base, finale.finale!.shape!).map((n) => n.midi);
          assert.ok(Math.min(...midis) > RANGE.lowMidi && Math.max(...midis) < RANGE.highMidi, `day ${i + 1}: run leaves the range`);
        }
      }
    });

    test(`${label}: days land near the level's minutes`, () => {
      const target = LEVEL_SESSION_MINUTES[level][tier] * 60;
      for (const [i, day] of plan.entries()) {
        const sec = day.estSeconds ?? 0;
        assert.ok(Math.abs(sec - target) <= target * 0.25, `day ${i + 1}: ${Math.round(sec)} s vs ${target} s`);
      }
    });

    test(`${label}: consecutive days differ`, () => {
      for (let i = 1; i < plan.length; i++) {
        const ids = (d: DailyLesson) => d.steps.map((s) => s.activity.id).join();
        assert.notEqual(ids(plan[i]), ids(plan[i - 1]), `days ${i} and ${i + 1}`);
      }
    });
  }
}

test('Premium days always include a Premium technique exercise', () => {
  for (const level of SINGING_LEVELS) {
    for (const [i, day] of days(level, 'premium').entries()) {
      const technique = day.steps.filter((s) => slotOf(s) === 'technique');
      assert.ok(technique.some((s) => s.activity.tier === 'premium'), `${level} day ${i + 1}`);
    }
  }
});

test('the same input always gives the same day, however it is reached', () => {
  const a = generateProgramDay(input('rising-star', 'premium'), 17, 'k');
  const b = generateProgramDay(input('rising-star', 'premium'), 17, 'k');
  const fromPreview = previewProgramDays(input('rising-star', 'premium'), 15, ['x', 'y', 'k'])[2];
  const ids = (d: DailyLesson) => d.steps.map((s) => `${s.activity.id}/${s.rounds}/${s.difficultyId ?? ''}`);
  assert.deepEqual(ids(a), ids(b));
  assert.deepEqual(ids(a), ids(fromPreview));
});

test('different singers get different programs', () => {
  const ids = (seed: string) =>
    previewProgramDays(input('rising-star', 'free', { seed }), 1, ['a', 'b', 'c', 'd', 'e'])
      .flatMap((d) => d.steps.map((s) => s.activity.id))
      .join();
  assert.notEqual(ids('one'), ids('two'));
});

test('a cycle works through the free technique pool before repeating much', () => {
  const plan = days('rising-star', 'free').slice(0, 30);
  const technique = new Set(plan.flatMap((d) => d.steps.filter((s) => slotOf(s) === 'technique').map((s) => s.activity.id)));
  assert.ok(technique.size >= 10, `only ${technique.size} technique exercises in 30 days`);
});

test('without a measured range a program still builds', () => {
  const day = generateProgramDay(input('headliner', 'free', { range: null }), 2, 'k');
  assert.equal(day.steps[day.steps.length - 1].finale?.mode, 'range-run');
});

test('program days follow the calendar from the day after the first day', async () => {
  const { programDayFor } = await import('../lib/program');
  assert.equal(programDayFor('2026-11-23', '2026-11-22'), 1);
  assert.equal(programDayFor('2026-12-01', '2026-11-22'), 9);
  // across a month and a DST change, still whole days
  assert.equal(programDayFor('2027-04-01', '2027-03-01'), 31);
  assert.equal(programDayFor('2026-11-22', '2026-11-22'), 1);
  assert.ok(programDayFor('2026-11-23', null) > 300);
});
