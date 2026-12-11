/**
 * The activity catalog: every launchable unit of practice the learning
 * platform can put in a lesson, recommend, or hang on the skill tree.
 *
 * Ear-training entries mirror `features/ear-training/model/definitions.ts` by
 * id and difficulty-tier id only — importing the definitions themselves would
 * drag the audio player into this pure layer. The ids are stable public
 * contracts; if a drill gains a tier, add it here too.
 *
 * Melody entries are generated from the exercise library, so new library
 * melodies join the platform automatically — including whole new *categories*,
 * which need only a `CATEGORY_PROFILE` entry to become lesson-eligible.
 * (Relative imports rather than the `@/` alias so the whole lib layer runs
 * under plain `node --test`.)
 */
import { categoryMeta, categoryTier, type ExerciseCategory } from '../../../entities/exercise/categories';
import { exercises as melodyLibrary, isSong, melodyById, offeredIn } from '../../../entities/exercise/library';
import { rangeRunBaseId } from '../../../entities/exercise/rangeRun';
import { englishText, localizeContent } from '../../../shared/i18n';
import type { Activity, LessonRole, SkillId } from '../model/types';

/**
 * Ear drills: `secondsPerRep` is one round — prompt, count-in, the open mic
 * window, the result beat — measured against the session's timings.
 */
const EAR_DRILLS: Omit<Activity, 'minutes'>[] = [
  {
    kind: 'ear',
    id: 'note-echo',
    title: 'Echo the note',
    tier: 'free',
    skills: ['pitch-accuracy', 'pitch-memory'],
    difficulties: null,
    secondsPerRep: 9,
    challenge: 0.15,
    rounds: 5,
  },
  {
    kind: 'ear',
    id: 'major-minor',
    title: 'Major or minor?',
    tier: 'free',
    skills: ['chord-recognition'],
    difficulties: null,
    secondsPerRep: 6,
    challenge: 0.2,
    rounds: 4,
    listeningOnly: true,
    maxRounds: 4,
  },
  {
    kind: 'ear',
    id: 'melody-echo',
    title: 'Echo the melody',
    tier: 'free',
    skills: ['melody-reproduction', 'musical-memory', 'rhythm-memory'],
    difficulties: ['intermediate', 'advanced'],
    secondsPerRep: 13,
    challenge: 0.35,
    rounds: 4,
  },
  {
    kind: 'ear',
    id: 'pitch-memory',
    title: 'Pitch memory',
    tier: 'free',
    skills: ['pitch-memory', 'musical-memory'],
    difficulties: ['easy', 'medium', 'hard', 'expert'],
    secondsPerRep: 16,
    challenge: 0.35,
    rounds: 3,
  },
  {
    kind: 'ear',
    id: 'odd-one-out',
    title: 'Odd one out',
    tier: 'free',
    skills: ['interval-recognition', 'chord-recognition'],
    difficulties: ['intervals', 'chords', 'scales'],
    secondsPerRep: 9,
    challenge: 0.4,
    rounds: 6,
    listeningOnly: true,
  },
  {
    kind: 'ear',
    id: 'finish-melody',
    title: 'Finish the melody',
    tier: 'free',
    skills: ['musical-memory', 'interval-singing'],
    difficulties: null,
    secondsPerRep: 10,
    challenge: 0.4,
    rounds: 5,
  },
  {
    kind: 'ear',
    id: 'echo-interval',
    title: 'Echo the interval',
    tier: 'free',
    skills: ['interval-recognition', 'melody-reproduction'],
    difficulties: ['beginner', 'intermediate', 'advanced'],
    secondsPerRep: 11,
    challenge: 0.35,
    rounds: 5,
  },
  {
    kind: 'ear',
    id: 'sing-interval',
    title: 'Sing the interval',
    tier: 'free',
    skills: ['interval-singing', 'interval-recognition'],
    difficulties: ['beginner', 'intermediate', 'advanced'],
    secondsPerRep: 10,
    challenge: 0.5,
    rounds: 5,
  },
  {
    kind: 'ear',
    id: 'chord-tones',
    title: 'Chord tones',
    tier: 'free',
    skills: ['chord-singing', 'chord-recognition', 'interval-singing'],
    difficulties: ['beginner', 'intermediate', 'advanced'],
    secondsPerRep: 14,
    challenge: 0.6,
    rounds: 4,
  },
];

/**
 * How each melody category behaves as practice: which skills it trains
 * (primary first — that drives need-scoring and difficulty) and a floor on
 * intrinsic challenge. How long it takes comes from the melody itself.
 *
 * This is the single place a new exercise category has to touch to become a
 * full citizen of the platform: lessons, recommendations, weak-spot training
 * and the skill tree all read the catalog.
 */
const CATEGORY_PROFILE: Record<ExerciseCategory, { skills: SkillId[]; minChallenge: number }> = {
  sovt: {
    skills: ['voice-control', 'pitch-stability'],
    minChallenge: 0,
  },
  sustain: {
    skills: ['pitch-stability', 'voice-control', 'pitch-accuracy'],
    minChallenge: 0,
  },
  cooldown: {
    skills: ['voice-control', 'pitch-stability'],
    minChallenge: 0,
  },
  scales: {
    skills: ['sight-singing', 'pitch-accuracy', 'interval-singing'],
    minChallenge: 0.55,
  },
  intervals: {
    skills: ['interval-singing', 'pitch-accuracy', 'interval-recognition'],
    minChallenge: 0.5,
  },
  warmup: {
    skills: ['voice-control', 'pitch-stability', 'pitch-accuracy', 'sight-singing'],
    minChallenge: 0,
  },
  melody: {
    skills: ['melody-reproduction', 'pitch-accuracy', 'rhythm-accuracy', 'sight-singing'],
    minChallenge: 0,
  },
  modes: {
    skills: ['sight-singing', 'pitch-accuracy', 'interval-singing', 'musical-memory'],
    minChallenge: 0.55,
  },
  jazz: {
    skills: ['chord-singing', 'interval-singing', 'pitch-accuracy'],
    minChallenge: 0.6,
  },
  chromatic: {
    skills: ['pitch-accuracy', 'interval-singing', 'pitch-stability'],
    minChallenge: 0.7,
  },
  agility: {
    skills: ['voice-control', 'rhythm-accuracy', 'melody-reproduction', 'pitch-accuracy'],
    minChallenge: 0.75,
  },
  belt: {
    skills: ['voice-control', 'pitch-stability', 'pitch-accuracy'],
    minChallenge: 0.8,
  },
  harmony: {
    skills: ['pitch-stability', 'chord-singing', 'pitch-accuracy'],
    minChallenge: 0.7,
  },
};

const DIFFICULTY_CHALLENGE: Record<string, number> = { easy: 0.2, medium: 0.4, hard: 0.6 };

/**
 * One melody run, as the session actually plays it (see `runController`):
 * the phrase sounds three times — listen, sing along, on your own — each
 * with the player's 1.2 s count-in and 0.3 s tail.
 */
const MELODY_PASSES = 3;
const MELODY_PASS_PADDING_SEC = 1.2 + 0.3;
/** the gap after the demo, the "now on your own" card, and a glance at the round's result */
const MELODY_RUN_OVERHEAD_SEC = 0.6 + 1.6 + 5;
/**
 * Once per exercise, whatever its repetitions: opening it, the mic settling,
 * reading the final result and moving on. An average, not a measurement —
 * a singer who lingers or changes the tempo takes longer.
 */
const SESSION_OVERHEAD_SEC = { ear: 15, melody: 15 } as const;

/** seconds one run of a melody takes at its authored tempo */
export function melodyRunSeconds(phraseSec: number): number {
  return Math.round(MELODY_PASSES * (MELODY_PASS_PADDING_SEC + phraseSec) + MELODY_RUN_OVERHEAD_SEC);
}

/**
 * Real seconds a session takes at `reps` repetitions — ear rounds, or full
 * melody runs — plus the once-per-exercise overhead.
 */
export function sessionSeconds(activity: Omit<Activity, 'minutes'>, reps = activity.rounds): number {
  return SESSION_OVERHEAD_SEC[activity.kind] + reps * activity.secondsPerRep;
}

/** whole minutes for display, never below one */
export function displayMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}

const withMinutes = (a: Omit<Activity, 'minutes'>): Activity => ({ ...a, minutes: displayMinutes(sessionSeconds(a)) });

// titles are localised after `withMinutes`, whose spread would otherwise freeze them;
// ear drills share their content ids with the ear-training definitions
const EAR_ACTIVITIES: Activity[] = localizeContent('earExercise', EAR_DRILLS.map(withMinutes), (a) => a.id, ['title']);

/** where the exercise belongs in a lesson: its category's fixed role, or `song` for a tune */
function lessonRole(e: { category: ExerciseCategory }): LessonRole | undefined {
  return categoryMeta(e.category).lessonRole ?? (isSong(e) ? 'song' : undefined);
}

/** core work: anything that is not a dedicated warm-up or cool-down */
export function isCoreWork(a: Pick<Activity, 'role'>): boolean {
  return a.role !== 'warmup' && a.role !== 'cooldown';
}

export const MELODY_ACTIVITIES: Activity[] = melodyLibrary.map((e) => {
  const profile = CATEGORY_PROFILE[e.category];
  const role = lessonRole(e);
  const phraseSec = e.notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0);
  return withMinutes({
    kind: 'melody',
    id: e.id,
    // the English source: `e.title` is already localized, and reading it here
    // would freeze the language active at load as the fallback text
    title: englishText(e, 'title'),
    // free vs. Premium is decided per category (songs and the scale/arpeggio
    // warm-ups are free; the advanced library is Premium)
    tier: categoryTier(e.category),
    skills: profile.skills,
    difficulties: null,
    secondsPerRep: melodyRunSeconds(phraseSec),
    challenge: Math.max(profile.minChallenge, DIFFICULTY_CHALLENGE[e.difficulty] ?? 0.4),
    rounds: 1,
    ...(e.languages && { languages: e.languages }),
    ...(role && { role }),
  });
});
// song titles stay as written (see `isSong`)
localizeContent('exercise', MELODY_ACTIVITIES.filter((_, i) => !isSong(melodyLibrary[i])), (a) => a.id, ['title']);

export const CATALOG: Activity[] = [...EAR_ACTIVITIES, ...MELODY_ACTIVITIES];

/** everything a free user can actually open */
export const FREE_CATALOG: Activity[] = CATALOG.filter((a) => a.tier === 'free');

/**
 * The catalog a given user may be recommended from: their tier's, less what
 * the current UI language doesn't offer (some songs are offered in one
 * language only). Generators take this rather than reaching for entitlements
 * themselves, which keeps the whole lib layer pure and makes "what would a
 * Premium plan look like?" trivially previewable by passing the other tier.
 * `CATALOG` itself stays complete, so a plan entry still resolves by id
 * after a language switch.
 */
export function catalogForTier(tier: 'free' | 'premium'): Activity[] {
  return (tier === 'premium' ? CATALOG : FREE_CATALOG).filter((a) => offeredIn(a));
}

/** All known activities — ear + melody — for lookups. */
const ALL_ACTIVITIES: Activity[] = [...EAR_ACTIVITIES, ...MELODY_ACTIVITIES];

/**
 * The name of a recorded exercise in the current language. Session records
 * keep the title as it was when they were saved (in whatever language that
 * was), so anything listing past sessions should look the name up again by
 * id. Ear drills are recorded as `ear:<id>` and named without the difficulty
 * (which was saved only inside the old-language title). The saved title is
 * the fallback for ids no longer in the catalog.
 */
export function recordedExerciseTitle(exerciseId: string, savedTitle: string): string {
  const activity = exerciseId.startsWith('ear:') ? activityById('ear', exerciseId.slice(4)) : activityById('melody', exerciseId);
  return activity?.title ?? savedTitle;
}

export function activityById(kind: Activity['kind'], id: string): Activity | undefined {
  const found = ALL_ACTIVITIES.find((a) => a.kind === kind && a.id === id);
  if (found || kind !== 'melody') return found;
  // a range run (the daily finale) is its base exercise sung through the range
  const baseId = rangeRunBaseId(id);
  const base = baseId === null ? undefined : ALL_ACTIVITIES.find((a) => a.kind === 'melody' && a.id === baseId);
  const run = base && melodyById(id);
  return base && run ? { ...base, id, title: run.title } : undefined;
}
