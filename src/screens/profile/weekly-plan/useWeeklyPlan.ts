import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  DEFAULT_PREFERENCES,
  canRemoveExercise,
  currentPlanFit,
  generateDefaultWeeklyPlan,
  jsDateToWeekdayIndex,
  useLessonSessionStore,
  usePreferencesStore,
  weeklyPlanFromSteps,
  withEditedDay,
  type WeekdayIndex,
  type WeeklyPlan,
} from '@/features/learning';
import { usePremiumStatus } from '@/features/subscription';
import { useProfileStore } from '@/entities/profile';
import { t } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';

const ALL_DAYS: WeekdayIndex[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * The weekly plan and its editing: which day is open, and removing an
 * exercise (refused when it would take the day under the five-minute floor).
 */
export function useWeeklyPlan() {
  const prefs = usePreferencesStore((s) => s.preferences) ?? { ...DEFAULT_PREFERENCES, updatedAt: 0 };
  const setPreferences = usePreferencesStore((s) => s.setPreferences);
  const { isPremium } = usePremiumStatus();
  const lessonSteps = useLessonSessionStore((s) => s.steps);
  const weeklyPlan: WeeklyPlan = prefs.weeklyPlan ?? {};
  const [expanded, setExpanded] = useState<WeekdayIndex | null>(null);
  // the same range Today fits scales and arpeggios to (see lessonFlow's generateToday)
  const range = useProfileStore((s) => (s.autoTranspose ? (s.profile?.trainingRange ?? null) : null));

  // A user without a full plan (an existing user who skipped the updated
  // onboarding, or most days empty) gets one generated, with today matching
  // what "Today's plan" already shows.
  useEffect(() => {
    const existing = prefs.weeklyPlan;
    const filledDays = existing ? ALL_DAYS.filter((d) => (existing[d]?.length ?? 0) > 0).length : 0;
    if (existing && filledDays === 7) return;
    const plan = generateDefaultWeeklyPlan(prefs.dailyMinutes, isPremium ? 'premium' : 'free', Math.random, currentPlanFit());
    if (lessonSteps.length > 0) {
      const today = jsDateToWeekdayIndex(new Date());
      plan[today] = weeklyPlanFromSteps(lessonSteps)[today];
    }
    setPreferences({ weeklyPlan: plan });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleDay = (day: WeekdayIndex) => setExpanded((prev) => (prev === day ? null : day));

  const removeExercise = (day: WeekdayIndex, index: number) => {
    const entries = weeklyPlan[day] ?? [];
    if (!canRemoveExercise(entries, index, range)) {
      Alert.alert(t('profile.weekly.minTitle'), t('profile.weekly.minMessage'));
      return;
    }
    setPreferences({ weeklyPlan: withEditedDay(weeklyPlan, day, entries.filter((_, i) => i !== index)) });
  };

  /**
   * Give a hand-edited day back to the app: a fresh automatic list from the
   * current catalog, no longer marked custom, so later rebuilds refresh it
   * too. Asks first, since the user's own list is replaced.
   */
  const resetDay = (day: WeekdayIndex) => {
    Alert.alert(t('profile.weekly.resetTitle'), t('profile.weekly.resetMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.weekly.resetConfirm'),
        style: 'destructive',
        onPress: () => {
          const current = usePreferencesStore.getState().preferences;
          const plan = current?.weeklyPlan ?? {};
          const fresh = generateDefaultWeeklyPlan(current?.dailyMinutes ?? prefs.dailyMinutes, isPremium ? 'premium' : 'free', Math.random, currentPlanFit())[day];
          const next = { ...plan };
          if (fresh?.length) next[day] = fresh;
          else delete next[day];
          setPreferences({ weeklyPlan: next });
          track('weekly_plan_day_reset', { day });
        },
      },
    ]);
  };

  return { weeklyPlan, dailyMinutes: prefs.dailyMinutes, range, expanded, toggleDay, removeExercise, resetDay };
}
