import { useMemo, useState } from 'react';
import { categoriesInOrder, exercises, offeredIn, type Exercise } from '@/entities/exercise';
import { EXERCISES } from '@/features/ear-training';
import {
  CATALOG,
  sessionSeconds,
  DEFAULT_PREFERENCES,
  usePreferencesStore,
  withEditedDay,
  type WeekdayIndex,
  type WeeklyExerciseEntry,
  type WeeklyPlan,
} from '@/features/learning';
import { categoryColors } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

export const MAX_PER_DAY = 15;

/** each exercise's average length at its default repetitions, as the picker shows it */
const SECONDS = new Map(CATALOG.map((a) => [a.id, sessionSeconds(a)]));

/**
 * The picker's state: the search, the exercises matching it (ear drills, then
 * melodies by category, each with its icon colour and how many times it is
 * already on this day), and adding one — up to fifteen a day.
 */
export function useExercisePicker(day: WeekdayIndex) {
  const prefs = usePreferencesStore((s) => s.preferences) ?? { ...DEFAULT_PREFERENCES, updatedAt: 0 };
  const setPreferences = usePreferencesStore((s) => s.setPreferences);
  const weeklyPlan: WeeklyPlan = prefs.weeklyPlan ?? {};
  const dayEntries = weeklyPlan[day] ?? [];
  const atLimit = dayEntries.length >= MAX_PER_DAY;

  // the list follows the UI language: some songs are offered in one only
  const { i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();

  const addedCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of dayEntries) map.set(e.activityId, (map.get(e.activityId) ?? 0) + 1);
    return map;
  }, [dayEntries]);

  const { drills, categories } = useMemo(() => {
    const matches = (title: string) => !query || title.toLowerCase().includes(query);
    let colorIndex = 0;
    const nextColor = () => categoryColors[colorIndex++ % categoryColors.length];

    const drills = EXERCISES.filter((d) => matches(d.title)).map((drill) => ({ drill, color: nextColor(), seconds: SECONDS.get(drill.id) ?? 120 }));

    const byCategory = new Map<string, Exercise[]>();
    for (const e of exercises) if (offeredIn(e) && matches(e.title)) byCategory.set(e.category, [...(byCategory.get(e.category) ?? []), e]);
    const categories = categoriesInOrder().flatMap((meta) => {
      const items = byCategory.get(meta.id) ?? [];
      return items.length === 0
        ? []
        : [{ meta, rows: items.map((exercise) => ({ exercise, color: nextColor(), seconds: SECONDS.get(exercise.id) ?? 180 })) }];
    });
    return { drills, categories };
  }, [query, i18n.language]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = (entry: WeeklyExerciseEntry) => {
    if (atLimit) return;
    setPreferences({ weeklyPlan: withEditedDay(weeklyPlan, day, [...dayEntries, entry]) });
  };

  return { search, setSearch, drills, categories, addedCounts, atLimit, add, count: dayEntries.length };
}
