import { useMemo } from 'react';
import { currentStreak, localDayKey, perfectNoteCount, singingAccuracy, singingRhythm, useProgressStore } from '@/features/progress';

/** how today's practice went, over everything sung so far, and the streak it extends */
export function useTodaySummary() {
  const sessions = useProgressStore((s) => s.sessions);
  return useMemo(() => {
    const key = localDayKey(Date.now());
    const todays = sessions.filter((s) => localDayKey(s.at) === key);
    return {
      count: todays.length,
      pitchAccuracy: singingAccuracy(todays),
      perfectNotes: perfectNoteCount(todays),
      rhythm: singingRhythm(todays),
      streak: currentStreak(sessions),
    };
  }, [sessions]);
}
