/**
 * Which program day a calendar day is. Pure.
 *
 * Day 1 is the day after the first day was finished (that day itself still
 * shows the first-day list). A singer who never had a first day (they
 * onboarded before it existed) counts from a fixed date, which is just as
 * stable and needs nothing stored. Missed days are not owed: the count
 * follows the calendar.
 */

/** the anchor for singers without a first day (a Monday, though nothing depends on it) */
const PROGRAM_EPOCH = '2026-01-05';

const DAY_MS = 86_400_000;

/** whole days from `from` to `to`, both local `YYYY-MM-DD` keys */
function daysBetween(from: string, to: string): number {
  const utc = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(to) - utc(from)) / DAY_MS);
}

export function programDayFor(today: string, firstDayFinishedOn: string | null): number {
  return Math.max(1, daysBetween(firstDayFinishedOn ?? PROGRAM_EPOCH, today));
}
