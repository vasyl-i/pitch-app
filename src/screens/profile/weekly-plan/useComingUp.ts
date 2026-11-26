import { useMemo } from 'react';
import {
  firstDayActiveOn,
  guidedStepTitle,
  previewProgramDays,
  programDayFor,
  useLessonSessionStore,
  useLevelStore,
  usePreferencesStore,
  type Activity,
} from '@/features/learning';
import { usePremiumStatus } from '@/features/subscription';
import { useProfileStore } from '@/entities/profile';
import { formatDate } from '@/shared/i18n';
import { programInput, todayKey } from '../../session/lessonFlow';

/** days the preview shows, today included */
const PREVIEW_DAYS = 7;

export interface ComingUpItem {
  key: string;
  kind: Activity['kind'];
  activityId: string;
  title: string;
  difficultyId?: string;
  rounds: number;
  seconds: number;
}

export interface ComingUpDay {
  dayKey: string;
  label: string;
  isToday: boolean;
  items: ComingUpItem[];
  totalSeconds: number;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * The next seven days of practice, today first. Today shows the plan Home
 * runs (its snapshot); the days after come from the program, as they will be
 * built on the day unless the level, tier or goals change before then.
 */
export function useComingUp(): ComingUpDay[] {
  const steps = useLessonSessionStore((s) => s.steps);
  const planDate = useLessonSessionStore((s) => s.planDate);
  const firstDay = useLevelStore((s) => s.firstDay);
  const choice = useLevelStore((s) => s.choice);
  const detected = useLevelStore((s) => s.detected);
  const goals = usePreferencesStore((s) => s.preferences?.improvementGoals);
  const range = useProfileStore((s) => s.profile?.trainingRange);
  const { isPremium } = usePremiumStatus();

  return useMemo(() => {
    const now = new Date();
    const today = todayKey(now);
    const dates = Array.from({ length: PREVIEW_DAYS - 1 }, (_, i) => addDays(now, i + 1));
    const keys = dates.map((d) => todayKey(d));
    // a first day still under way ends today, so the program starts tomorrow
    const finishedOn = firstDay?.status === 'pending' ? today : (firstDay?.finishedOn ?? null);
    const future = previewProgramDays(programInput(), programDayFor(keys[0], finishedOn), keys);

    const todayItems: ComingUpItem[] =
      planDate === today
        ? steps.map((s) => ({
            key: s.slot,
            kind: s.kind,
            activityId: s.activityId,
            title: guidedStepTitle(s),
            difficultyId: s.difficultyId,
            rounds: s.totalRounds,
            seconds: s.estSeconds ?? s.estMinutes * 60,
          }))
        : [];
    const days: ComingUpDay[] = [
      {
        dayKey: today,
        label: formatDate(now, { weekday: 'long' }),
        isToday: true,
        items: todayItems,
        totalSeconds: todayItems.reduce((sum, i) => sum + i.seconds, 0),
      },
      ...future.map((lesson, i) => {
        const items = lesson.steps.map((s) => ({
          key: s.slot,
          kind: s.activity.kind,
          activityId: s.activity.id,
          title: s.activity.title,
          difficultyId: s.difficultyId,
          rounds: s.rounds ?? s.activity.rounds,
          seconds: s.estSeconds ?? s.estMinutes * 60,
        }));
        return {
          dayKey: lesson.dayKey,
          label: formatDate(dates[i], { weekday: 'long' }),
          isToday: false,
          items,
          totalSeconds: lesson.estSeconds ?? items.reduce((sum, it) => sum + it.seconds, 0),
        };
      }),
    ];
    return firstDayActiveOn(today) && todayItems.length === 0 ? days.slice(1) : days;
    // the stores above are what programInput() reads; listed so the preview follows them
  }, [steps, planDate, firstDay, choice, detected, goals, range, isPremium]);
}
