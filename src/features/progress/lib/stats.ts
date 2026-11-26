/**
 * Derived progress statistics — pure functions over the session history.
 */
import { SHARP_PITCH_NAMES } from '@/shared/lib/music';
import { formatNumber, t } from '@/shared/i18n';
import type { NoteTally, SessionRecord } from '../model/progressStore';

export const PITCH_NAMES = SHARP_PITCH_NAMES;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Ear drills answered by choosing, with nothing sung (`needsMic: false`).
 * Their score is recognition, not intonation, so they stay out of the
 * singing accuracy figures. Keyed by record id; a test keeps this in step
 * with the drill definitions.
 */
export const LISTENING_ONLY_EXERCISE_IDS: ReadonlySet<string> = new Set(['ear:major-minor', 'ear:odd-one-out']);

/** whether this attempt was sung, so its score speaks to singing accuracy */
export function isSungSession(session: Pick<SessionRecord, 'exerciseId'>): boolean {
  return !LISTENING_ONLY_EXERCISE_IDS.has(session.exerciseId);
}

/** average singing accuracy (0–100) over sung attempts, null when nothing was sung */
export function singingAccuracy(sessions: SessionRecord[]): number | null {
  const sung = sessions.filter(isSungSession);
  return sung.length ? Math.round(sung.reduce((sum, s) => sum + s.score, 0) / sung.length) : null;
}

/**
 * Average rhythm (0–100) over the piano-roll exercises, null when there were
 * none. Ear drills are left out: they time nothing, and their record only
 * repeats the drill's score there.
 */
export function singingRhythm(sessions: SessionRecord[]): number | null {
  const timed = sessions.filter((s) => !s.exerciseId.startsWith('ear:'));
  return timed.length ? Math.round(timed.reduce((sum, s) => sum + s.rhythm, 0) / timed.length) : null;
}

/** notes sung within the perfect tolerance, over these attempts */
export function perfectNoteCount(sessions: SessionRecord[]): number {
  return sessions.reduce((sum, s) => sum + Object.values(s.notes).reduce((n, tally) => n + tally.perfect, 0), 0);
}

function dayIndex(ms: number): number {
  return Math.floor(ms / DAY_MS);
}

export function currentStreak(sessions: SessionRecord[], now = Date.now()): number {
  if (sessions.length === 0) return 0;
  const days = new Set(sessions.map((s) => dayIndex(s.at)));
  const today = dayIndex(now);
  // allow the streak to be "alive" if they practiced yesterday but not yet today
  let cursor = days.has(today) ? today : today - 1;
  if (!days.has(cursor)) return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor--;
  }
  return streak;
}

export function totalStars(sessions: SessionRecord[]): number {
  return sessions.reduce((sum, s) => sum + s.stars, 0);
}

export interface PerfectExercise {
  exerciseId: string;
  title: string;
  bestScore: number;
  /** how many 3-star runs of this exercise */
  perfectRuns: number;
  /** epoch ms of the most recent perfect run */
  lastAt: number;
}

/** Exercises the singer has completed with a 3-star (perfect) run, most recent first. */
export function perfectExercises(sessions: SessionRecord[]): PerfectExercise[] {
  const byId = new Map<string, PerfectExercise>();
  for (const s of sessions) {
    if (s.stars < 3) continue;
    const cur = byId.get(s.exerciseId);
    if (cur) {
      cur.bestScore = Math.max(cur.bestScore, s.score);
      cur.perfectRuns += 1;
      cur.lastAt = Math.max(cur.lastAt, s.at);
    } else {
      byId.set(s.exerciseId, {
        exerciseId: s.exerciseId,
        title: s.exerciseTitle,
        bestScore: s.score,
        perfectRuns: 1,
        lastAt: s.at,
      });
    }
  }
  return [...byId.values()].sort((a, b) => b.lastAt - a.lastAt);
}

/**
 * Calendar-day key in the device's timezone ("2026-6-18" — month is 0-based).
 * Consistency and the practice calendar share this so they always agree.
 */
export function localDayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** every local calendar day with at least one session */
export function practicedDayKeys(sessions: SessionRecord[]): Set<string> {
  return new Set(sessions.map((s) => localDayKey(s.at)));
}

/** total distinct days practiced, ever — consistency, not streak: missing a day doesn't reset it */
export function totalPracticeDays(sessions: SessionRecord[]): number {
  return practicedDayKeys(sessions).size;
}

/** total recorded singing time; records saved before durations existed count as 0 */
export function totalPracticeSeconds(sessions: SessionRecord[]): number {
  return sessions.reduce((sum, s) => sum + (s.durationSec ?? 0), 0);
}

export function formatPracticeTime(totalSec: number): string {
  const minutes = Math.round(totalSec / 60);
  if (minutes < 1) return totalSec > 0 ? t('progress.duration.underMinute') : t('progress.duration.minutes', { m: 0 });
  if (minutes < 60) return t('progress.duration.minutes', { m: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? t('progress.duration.hoursMinutes', { h, m }) : t('progress.duration.hours', { h });
}

/**
 * An all-time total that has to fit a stat tile: minutes up to an hour, then
 * hours — one decimal below ten ("2.5 h"), whole hours after ("37 h").
 */
export function formatTotalPracticeTime(totalSec: number): string {
  const minutes = Math.round(totalSec / 60);
  if (minutes < 60) return t('progress.duration.totalMinutes', { m: minutes });
  const hours = totalSec / 3600;
  const h = formatNumber(hours, { maximumFractionDigits: hours < 10 ? 1 : 0 });
  return t('progress.duration.totalHours', { h });
}

/** best score achieved per exercise */
export function bestScores(sessions: SessionRecord[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sessions) {
    out[s.exerciseId] = Math.max(out[s.exerciseId] ?? 0, s.score);
  }
  return out;
}

export interface HeatmapEntry {
  pitchClass: number;
  name: string;
  /** average signed cents (positive = sings sharp) */
  avgCents: number;
  count: number;
  accuracy: number; // 0..1 share of perfect notes
}

/** Which notes does this singer consistently sing sharp or flat? */
export function noteHeatmap(sessions: SessionRecord[], limitDays = 30, now = Date.now()): HeatmapEntry[] {
  const merged: Record<number, NoteTally> = {};
  for (const s of sessions) {
    if (now - s.at > limitDays * DAY_MS) continue;
    for (const [pcKey, tally] of Object.entries(s.notes)) {
      const pc = Number(pcKey);
      const cur = merged[pc] ?? { centsSum: 0, count: 0, perfect: 0 };
      merged[pc] = {
        centsSum: cur.centsSum + tally.centsSum,
        count: cur.count + tally.count,
        perfect: cur.perfect + tally.perfect,
      };
    }
  }
  return Object.entries(merged)
    .map(([pcKey, t]) => ({
      pitchClass: Number(pcKey),
      name: PITCH_NAMES[Number(pcKey)],
      avgCents: t.count ? t.centsSum / t.count : 0,
      count: t.count,
      accuracy: t.count ? t.perfect / t.count : 0,
    }))
    .filter((e) => e.count >= 3) // ignore notes with too little evidence
    .sort((a, b) => a.pitchClass - b.pitchClass);
}

export interface TodayExerciseStat {
  avgScore: number;
  attempts: number;
}

/** Per-exercise stats for today: average score and attempt count. */
export function todayExerciseStats(
  sessions: SessionRecord[],
  now = Date.now(),
): Map<string, TodayExerciseStat> {
  const todayKey = localDayKey(now);
  const map = new Map<string, TodayExerciseStat>();
  for (const s of sessions) {
    if (localDayKey(s.at) !== todayKey) continue;
    const cur = map.get(s.exerciseId);
    if (cur) {
      cur.avgScore = Math.round((cur.avgScore * cur.attempts + s.score) / (cur.attempts + 1));
      cur.attempts += 1;
    } else {
      map.set(s.exerciseId, { avgScore: s.score, attempts: 1 });
    }
  }
  return map;
}

/** stars gate medium/hard exercises so difficulty ramps with skill */
export const UNLOCK_THRESHOLDS: Record<string, number> = { easy: 0, medium: 3, hard: 10 };

export function isUnlocked(difficulty: string, stars: number): boolean {
  return stars >= (UNLOCK_THRESHOLDS[difficulty] ?? 0);
}
