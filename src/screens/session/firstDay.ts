/**
 * The first practice day: the fixed list every new singer starts with, which
 * measures the level of someone who wasn't sure of it, and whose end builds
 * the weekly plan for their level and goals.
 *
 * Today shows it (see `lessonFlow`'s `pickTodaysExercises`) until all of it
 * is done — the same list again the next day if it's left unfinished.
 */
import { useEffect } from 'react';
import { Alert } from 'react-native';
import { CommonActions, type NavigationProp } from '@react-navigation/native';
import {
  FIRST_DAY_EXERCISES,
  LEVEL_DAILY_MINUTES,
  LEVEL_EXPERIENCE,
  availableActivityKeys,
  currentLevel,
  currentPlanFit,
  detectingLevel,
  firstDayScore,
  generateDefaultWeeklyPlan,
  jsDateToWeekdayIndex,
  lessonStartedOn,
  levelForScore,
  mergeRebuiltPlan,
  useLessonSessionStore,
  useLevelStore,
  usePreferencesStore,
  type SingingLevel,
} from '@/features/learning';
import { useProgressStore } from '@/features/progress';
import { isPremium, useSubscriptionStore } from '@/features/subscription';
import { t } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';
import type { RootScreenProps, RootStackParamList } from '@/app/navigation/types';
import { ensureTodaysLesson, todayKey } from './lessonFlow';

/** each first-day exercise's latest score since the first day began, less `except` */
function firstDayScores(except?: string): number[] {
  const startedAt = useLevelStore.getState().firstDay?.startedAt ?? 0;
  const latest = new Map<string, { at: number; score: number }>();
  for (const s of useProgressStore.getState().sessions) {
    if (s.at < startedAt || s.exerciseId === except || !FIRST_DAY_EXERCISES.includes(s.exerciseId)) continue;
    const seen = latest.get(s.exerciseId);
    if (!seen || s.at > seen.at) latest.set(s.exerciseId, { at: s.at, score: s.score });
  }
  return [...latest.values()].map((v) => v.score);
}

/**
 * The first day's total score with `exerciseId` scored `score` (the run just
 * finished, which may not be recorded yet), and the level it shows.
 */
export function firstDayResult(exerciseId: string, score: number): { score: number; level: SingingLevel } {
  const total = firstDayScore([...firstDayScores(exerciseId), score]);
  return { score: total, level: levelForScore(total) };
}

/** how many of today's first-day steps are still to do, the open one included */
export function firstDayStepsLeft(): number {
  const { steps, completedSlots } = useLessonSessionStore.getState();
  return steps.filter((s) => !completedSlots.includes(s.slot)).length;
}

/** whether the open step is the last of the first day still to do */
export function onLastFirstDayStep(): boolean {
  const { steps, completedSlots, activeSlot } = useLessonSessionStore.getState();
  if (useLevelStore.getState().firstDay?.status !== 'pending' || !activeSlot) return false;
  return steps.every((s) => s.slot === activeSlot || completedSlots.includes(s.slot));
}

/**
 * A fresh weekly plan for the singer's level and goals, its days as long as
 * the level calls for (`LEVEL_DAILY_MINUTES`). Days
 * they arranged by hand stay theirs, and so does today once it's started
 * (see `mergeRebuiltPlan`).
 */
export function rebuildPlanForLevel(level: SingingLevel | null = currentLevel()) {
  const { preferences, setPreferences } = usePreferencesStore.getState();
  const tier = isPremium(useSubscriptionStore.getState().subscription) ? 'premium' : 'free';
  // the day's length follows the level; without one, whatever was set before
  const dailyMinutes = level ? LEVEL_DAILY_MINUTES[level] : (preferences?.dailyMinutes ?? LEVEL_DAILY_MINUTES.newbie);
  const fresh = generateDefaultWeeklyPlan(dailyMinutes, tier, Math.random, { ...currentPlanFit(), level });
  const now = new Date();
  const weeklyPlan = preferences?.weeklyPlan
    ? mergeRebuiltPlan(fresh, preferences.weeklyPlan, {
        today: jsDateToWeekdayIndex(now),
        todayStarted: lessonStartedOn(todayKey(now)),
        available: availableActivityKeys(tier),
      })
    : fresh;
  setPreferences({ weeklyPlan, dailyMinutes, ...(level && { experience: LEVEL_EXPERIENCE[level] }) });
}

/**
 * Ends the first day once all of today's first-day steps are done: settles
 * the level of a singer who wasn't sure (from the scores, unless the level
 * card already saved it) and builds their weekly plan.
 */
export function finishFirstDayIfDone() {
  const level = useLevelStore.getState();
  if (level.firstDay?.status !== 'pending') return;
  const { steps, completedSlots, planDate } = useLessonSessionStore.getState();
  const day = todayKey();
  if (planDate !== day || steps.length === 0 || !steps.every((s) => completedSlots.includes(s.slot))) return;
  if (detectingLevel(level)) level.setDetected(levelForScore(firstDayScore(firstDayScores())));
  useLevelStore.getState().finishFirstDay(day);
  rebuildPlanForLevel();
  track('first_day_completed', { level: currentLevel() ?? 'unknown', chosen: level.choice !== 'unsure' });
}

/** Today watches its steps, so the first day ends however its last step was finished */
export function useFinishFirstDay(completedCount: number) {
  useEffect(() => {
    finishFirstDayIfDone();
  }, [completedCount]);
}

/**
 * Begin the first day and open its first exercise, with Home beneath it.
 * Calls `beforeOpen` right before navigating (e.g. to mark onboarding done).
 */
export function openFirstDay(navigation: NavigationProp<RootStackParamList>, beforeOpen?: () => void) {
  useLevelStore.getState().startFirstDay();
  ensureTodaysLesson(() => {
    const { steps, begin } = useLessonSessionStore.getState();
    const first = steps[0];
    const routes: { name: keyof RootStackParamList; params?: object }[] = [
      { name: 'Main', params: { screen: 'HomeTab', params: { screen: 'Today' } } },
    ];
    if (first) {
      begin(first.slot);
      routes.push({ name: 'MelodyPractice', params: { exerciseId: first.activityId, guided: true } });
    }
    navigation.dispatch(CommonActions.reset({ index: routes.length - 1, routes }));
    beforeOpen?.();
  });
}

/**
 * While a not-sure singer is measuring their level, leaving a first-day
 * exercise asks first: so few steps stand between them and their plan.
 * Moving on to the next step (a replace) passes straight through.
 */
export function useFirstDayExitGuard(navigation: RootScreenProps<'MelodyPractice'>['navigation'], guided: boolean) {
  useEffect(() => {
    if (!guided) return;
    return navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'REPLACE' || !detectingLevel()) return;
      e.preventDefault();
      Alert.alert(t('session.firstDay.leaveTitle'), t('session.firstDay.leaveMessage', { count: firstDayStepsLeft() }), [
        { text: t('session.firstDay.keepGoing'), style: 'cancel' },
        { text: t('session.firstDay.leave'), style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
      ]);
    });
  }, [navigation, guided]);
}
