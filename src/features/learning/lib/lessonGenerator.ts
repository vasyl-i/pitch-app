/**
 * The daily lesson generator. Deterministic: the same profile on the same day
 * always produces the same lesson (so regenerating mid-day is stable), while
 * the seed and novelty pressure guarantee different days produce different
 * lessons.
 *
 * Structure: Warm-up → Core 1 → Core 2 → Review → Challenge → Cool down,
 * trimmed from the middle outward when the daily time budget is short. It is
 * the shape of a voice lesson: the warm-up is a real vocal warm-up (lip
 * trills, humming) and the cool-down a real cool-down whenever the catalog
 * has them, and the second core is a song when the first was not — technique
 * first, then repertoire. Core
 * slots chase weak goal-aligned skills (new material), the review slot serves
 * spaced repetition, and the challenge slot pushes a strong skill one tier up
 * — or turns into recovery when today already ran long.
 */
import type {
  Activity,
  DailyLesson,
  LearningPreferences,
  LessonSlot,
  LessonStep,
  ReviewState,
  SessionAnnotation,
  SkillId,
  SkillState,
} from '../model/types';
import { t } from '@/shared/i18n';
import { SKILL_LABELS } from '../model/types';
import { pickChallengeDifficultyId, pickDifficultyId, targetChallenge } from './adaptiveDifficulty';
import { FREE_CATALOG, isCoreWork } from './catalog';
import { hashSeed, mulberry32 } from './seeded';
import { GOAL_SKILLS } from './skillMap';
import { dueReviews, REVIEW_INTERVALS_DAYS } from './spacedRepetition';

/** what the generator needs to know about pitch tendencies (see noteHeatmap) */
export interface TendencyFact {
  name: string;
  /** signed cents, positive = sharp */
  avgCents: number;
  count: number;
}

export interface LessonInput {
  /** local calendar day key — the determinism anchor */
  dayKey: string;
  prefs: LearningPreferences | null;
  skills: Record<SkillId, SkillState>;
  reviews: Partial<Record<SkillId, ReviewState>>;
  focus: SkillId | null;
  streak: number;
  /** newest first */
  annotations: SessionAnnotation[];
  tendencies: TendencyFact[];
  minutesPracticedToday: number;
  /**
   * The activities this user may be given. Defaults to the free catalog so
   * the generator can never hand a free user a locked exercise by omission —
   * unlocking is an explicit act by the caller, not a default.
   */
  catalog?: Activity[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** slots included per daily time budget, in lesson order */
function slotsForBudget(minutes: number): LessonSlot[] {
  if (minutes <= 5) return ['warmup', 'core-1', 'cooldown'];
  if (minutes <= 10) return ['warmup', 'core-1', 'core-2', 'cooldown'];
  if (minutes <= 15) return ['warmup', 'core-1', 'core-2', 'review', 'cooldown'];
  return ['warmup', 'core-1', 'core-2', 'review', 'challenge', 'cooldown'];
}

function skillNeed(skills: Record<SkillId, SkillState>, skill: SkillId): number {
  return 100 - skills[skill].mastery;
}

export function generateDailyLesson(input: LessonInput): DailyLesson {
  const { skills, prefs, focus } = input;
  const fullCatalog = input.catalog ?? FREE_CATALOG;
  // dedicated warm-ups and cool-downs keep to their own slots
  const catalog = fullCatalog.filter(isCoreWork);
  const withRole = (role: Activity['role']) => fullCatalog.filter((a) => a.role === role);
  const rand = mulberry32(hashSeed(`lesson:${input.dayKey}:${input.streak}:${prefs?.primaryGoal ?? 'none'}`));

  const goalSkills = new Set<SkillId>(
    prefs
      ? [...GOAL_SKILLS[prefs.primaryGoal], ...(prefs.secondaryGoal ? GOAL_SKILLS[prefs.secondaryGoal] : [])]
      : []
  );
  const now = Date.parse(input.dayKey) || Date.now();
  const due = dueReviews(input.reviews, skills, now + DAY_MS / 2);
  const dueSet = new Set(due.map((d) => d.skill));

  // an activity trains intonation if its primary skill is a pitch-target skill
  const tendency = input.tendencies.find((t) => t.count >= 5 && Math.abs(t.avgCents) >= 20);

  const fatigued = prefs !== null && input.minutesPracticedToday >= prefs.dailyMinutes * 1.5;
  const recentIds = new Set(
    input.annotations
      .filter((a) => now - a.sessionAt < 2 * DAY_MS)
      .map((a) => a.exerciseId.replace(/^ear:/, ''))
  );

  interface Scored {
    activity: Activity;
    score: number;
    why: string;
  }

  /** need-based score + the dominant reason, per activity */
  const scoreActivity = (activity: Activity, challengeTarget: number): Scored => {
    const primary = activity.skills[0];
    let best: { score: number; why: string } = {
      score: skillNeed(skills, primary) * 0.5,
      why: t('learning.reasons.roomToGrow', { skill: SKILL_LABELS[primary], mastery: skills[primary].mastery }),
    };

    const bump = (score: number, why: string) => {
      if (score > best.score) best = { score, why };
    };

    if (goalSkills.has(primary) && prefs) {
      bump(
        skillNeed(skills, primary) * 0.5 + 15,
        t('learning.reasons.centralToGoal', { skill: SKILL_LABELS[primary], mastery: skills[primary].mastery })
      );
    }
    if (focus && activity.skills.includes(focus)) {
      bump(skillNeed(skills, focus) * 0.5 + 20, t('learning.reasons.weekFocus', { skill: SKILL_LABELS[focus] }));
    }
    const dueSkill = activity.skills.find((s) => dueSet.has(s));
    if (dueSkill) {
      const d = due.find((x) => x.skill === dueSkill);
      bump(
        skillNeed(skills, dueSkill) * 0.5 + 25,
        t('learning.reasons.dueReview', { skill: SKILL_LABELS[dueSkill], days: d?.daysSincePracticed ?? '?' })
      );
    }
    if (tendency && (primary === 'pitch-accuracy' || primary === 'interval-singing')) {
      bump(
        skillNeed(skills, primary) * 0.5 + 12,
        tendency.avgCents > 0
          ? t('learning.reasons.tendencySharp', { note: tendency.name })
          : t('learning.reasons.tendencyFlat', { note: tendency.name })
      );
    }

    let score = best.score;
    score -= Math.abs(activity.challenge - challengeTarget) * 25;
    if (recentIds.has(activity.id)) score -= 18; // novelty: rotate material

    // exercise balance: bias toward the user's preferred mix of ear vs melody
    const balance = prefs?.exerciseBalance ?? 0.5;
    if (activity.kind === 'ear') score += (1 - balance - 0.5) * 20;
    else score += (balance - 0.5) * 20;

    score += rand() * 6; // seeded tie-break jitter
    return { activity, score, why: best.why };
  };

  const rankFor = (pool: Activity[], challengeTarget: number): Scored[] =>
    pool.map((a) => scoreActivity(a, challengeTarget)).sort((a, b) => b.score - a.score);

  const used = new Set<string>();
  const steps: LessonStep[] = [];

  const push = (slot: LessonSlot, scored: Scored | undefined, opts?: { reason?: string; difficultyId?: string }) => {
    if (!scored) return;
    const { activity } = scored;
    used.add(activity.id);
    const difficultyId =
      opts?.difficultyId ?? pickDifficultyId(activity, skills, prefs, input.annotations, fatigued);
    steps.push({
      slot,
      activity,
      difficultyId,
      reason: opts?.reason ?? scored.why,
      estMinutes: activity.minutes,
    });
  };

  const firstUnused = (ranked: Scored[], filter?: (a: Activity) => boolean): Scored | undefined =>
    ranked.find((s) => !used.has(s.activity.id) && (filter ? filter(s.activity) : true));

  const slots = slotsForBudget(prefs?.dailyMinutes ?? 15);

  // warm-up: a real vocal warm-up when there is one, otherwise something gentle
  const vocalWarmups = withRole('warmup');
  const warmupPool = vocalWarmups.length > 0 ? vocalWarmups : catalog.filter(
    (a) => a.challenge <= 0.3 && a.skills.some((s) => s === 'voice-control' || s === 'pitch-stability' || s === 'pitch-accuracy')
  );
  push('warmup', firstUnused(rankFor(warmupPool, 0.2)), {
    reason: t('learning.reasons.warmup'),
  });

  // cores: chase the weakest needs at a comfortable challenge level
  const primaryFor = (a: Activity) => a.skills[0];
  const coreTarget = (a: Activity) => targetChallenge(skills[primaryFor(a)], prefs, fatigued);
  const coreRanked = catalog.map((a) => scoreActivity(a, coreTarget(a))).sort((x, y) => y.score - x.score);
  if (slots.includes('core-1')) {
    const core1 = firstUnused(coreRanked);
    push('core-1', core1);
    if (slots.includes('core-2')) {
      // technique, then repertoire: a song after a core that was not one —
      // unless the singer asked for mostly ear work
      const wantsSong = core1?.activity.role !== 'song' && (prefs?.exerciseBalance ?? 0.5) >= 0.5;
      const song = wantsSong ? firstUnused(coreRanked, (a) => a.role === 'song') : undefined;
      // otherwise a different activity training a different primary skill, for balance
      const core2 = song ?? firstUnused(coreRanked, (a) => !core1 || primaryFor(a) !== primaryFor(core1.activity));
      push('core-2', core2 ?? firstUnused(coreRanked));
    }
  }

  // review: the most urgent spaced-repetition item the cores didn't cover
  if (slots.includes('review')) {
    const dueLeft = due.find((d) => !steps.some((s) => s.activity.skills.includes(d.skill)));
    const target = dueLeft ?? due[0];
    if (target) {
      const pool = catalog.filter((a) => a.skills.includes(target.skill) && skills[target.skill].exercisesCompleted > 0);
      const idx = input.reviews[target.skill]?.intervalIndex ?? 0;
      push('review', firstUnused(rankFor(pool, 0.3)), {
        reason: t('learning.reasons.spacedReview', { skill: SKILL_LABELS[target.skill], count: REVIEW_INTERVALS_DAYS[idx] }),
      });
    }
  }

  // challenge: push a strong skill one tier — or recover if today ran long
  if (slots.includes('challenge')) {
    if (fatigued) {
      const easyPool = catalog.filter((a) => a.challenge <= 0.3);
      push('challenge', firstUnused(rankFor(easyPool, 0.2)), {
        reason: t('learning.reasons.fatigued'),
      });
    } else {
      const strong = (Object.keys(skills) as SkillId[])
        .filter((s) => skills[s].mastery >= 55)
        .sort((a, b) => skills[b].mastery - skills[a].mastery)[0];
      const pool = strong ? catalog.filter((a) => a.skills[0] === strong) : catalog.filter((a) => a.challenge >= 0.4);
      const scored = firstUnused(rankFor(pool, 0.7)) ?? firstUnused(rankFor(catalog, 0.7));
      if (scored) {
        push('challenge', scored, {
          reason: strong
            ? t('learning.reasons.stretchStrong', { skill: SKILL_LABELS[strong], mastery: skills[strong].mastery })
            : t('learning.reasons.stretch'),
          difficultyId: pickChallengeDifficultyId(scored.activity, skills, prefs, input.annotations),
        });
      }
    }
  }

  // cool down: a real cool-down when there is one, otherwise easy and familiar
  const vocalCooldowns = withRole('cooldown');
  const coolPool = vocalCooldowns.length > 0 ? vocalCooldowns : catalog.filter((a) => a.challenge <= 0.3);
  push('cooldown', firstUnused(rankFor(coolPool, 0.15)), {
    reason: t('learning.reasons.cooldown'),
  });

  return {
    dayKey: input.dayKey,
    focus,
    steps,
    estMinutes: steps.reduce((sum, s) => sum + s.estMinutes, 0),
  };
}
