/**
 * The adaptive learning platform: persistent skill profile, learning
 * preferences, deterministic lesson generation, spaced repetition,
 * recommendations, coaching feedback, weekly focus and reviews.
 *
 * All logic lives in pure `lib/` services over the `model/` data shapes;
 * screens compose those services and render.
 */
export type {
  Activity,
  DailyLesson,
  DailyMinutes,
  ImprovementGoal,
  Insight,
  LearningGoal,
  LearningPreferences,
  LessonSlot,
  LessonStep,
  LessonFinale,
  FinaleMode,
  MasteryBand,
  Recommendation,
  ReviewState,
  SessionAnnotation,
  SkillId,
  SkillState,
  Trend,
  WeekdayIndex,
  WeeklyExerciseEntry,
  WeeklyPlan,
  WeeklyReport,
} from './model/types';
export { ALL_SKILLS, GOAL_LABELS, IMPROVEMENT_GOAL_LABELS, SKILL_LABELS, SLOT_LABELS } from './model/types';

export { useLearningStore, emptySkills } from './model/learningStore';
export { usePreferencesStore, DEFAULT_PREFERENCES, GENRE_OPTIONS, GENRE_LABELS } from './model/preferencesStore';
export { useLessonSessionStore, nextGuidedStep, guidedStepTitle, lessonStartedOn, isExtraSlot } from './model/lessonSessionStore';
export type { GuidedStep, PartialProgress } from './model/lessonSessionStore';

export { startLearningTracker } from './lib/tracker';
export { masteryBand, BAND_LABELS, currentConfidence } from './lib/mastery';
export { generateDailyLesson } from './lib/lessonGenerator';
export type { LessonInput, TendencyFact } from './lib/lessonGenerator';
export { buildRecommendations } from './lib/recommendations';
export { buildCoachMessage, buildSessionInsights } from './lib/coach';
export { masteryAsOf, masterySeries } from './lib/masteryHistory';
export type { MasteryHistory } from './lib/masteryHistory';
export { chooseWeeklyFocus, buildWeeklyReview, weekKeyOf, FOCUS_TITLES } from './lib/weekly';
export type { WeeklyReviewInput } from './lib/weekly';
export { dueReviews, REVIEW_INTERVALS_DAYS } from './lib/spacedRepetition';
export { CATALOG, FREE_CATALOG, catalogForTier, activityById, recordedExerciseTitle, sessionSeconds } from './lib/catalog';
export { generateFixedLesson } from './lib/fixedProgression';
export { fitLessonToBudget } from './lib/budget';
export type { FixedLessonInput } from './lib/fixedProgression';
export {
  findWeakSpots,
  aggregateHistory,
  intervalName,
  midiName,
  WEAK_SPOT_WINDOW_DAYS,
} from './lib/weakSpots';
export type { WeakSpot, WeakSpotInput, WeakSpotKind, SessionLike } from './lib/weakSpots';
export { nodeActivity, SKILL_TREE } from './lib/skillTree';
export type { LessonNode, SkillCategory } from './lib/skillTree';
export {
  buildJourney,
  buildJourneyArea,
  JOURNEY_AREA_TITLES,
  JOURNEY_AREA_TAGLINES,
  MILESTONE_DONE_MASTERY,
} from './lib/journey';
export type { JourneyArea, JourneyMilestone, MilestoneState } from './lib/journey';
export { GOAL_SKILLS } from './lib/skillMap';
export {
  FIRST_DAY_ENTRIES,
  FIRST_DAY_EXERCISES,
  HEADLINER_SCORE,
  LEVEL_EXPERIENCE,
  RISING_STAR_SCORE,
  SINGING_LEVELS,
  firstDayScore,
  levelForScore,
} from './lib/level';
export type { LevelChoice, SingingLevel } from './lib/level';
export { useLevelStore, currentLevel, currentPlanFit, detectingLevel, firstDayActiveOn } from './model/levelStore';
export type { FirstDayState } from './model/levelStore';
export {
  MIN_DAILY_MINUTES,
  PLAN_TIMING_VERSION,
  WEEKDAY_LABELS,
  canRemoveExercise,
  fitWeeklyDay,
  lessonFromWeeklyPlan,
  resolveEntries,
  jsDateToWeekdayIndex,
  generateDefaultWeeklyPlan,
  weeklyPlanFromSteps,
  planHasPremiumActivity,
  planRepeatsEveryDay,
  planPredatesFreeCatalogExpansion,
  catalogFingerprint,
  mergeRebuiltPlan,
  availableActivityKeys,
  withEditedDay,
  dayIsCustom,
} from './lib/weeklyPlan';
export type { PlanFit } from './lib/weeklyPlan';
export * from './lib/program';
