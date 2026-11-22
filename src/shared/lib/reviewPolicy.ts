/**
 * When to ask for a store rating.
 *
 * The system prompt is rationed by the stores (iOS shows it at most three
 * times a year, Android has its own quota), so every ask is spent on a moment
 * the singer is likely to feel good about: a streak that has taken hold, after
 * enough sessions to have an opinion. Never twice for the same app version,
 * and never close together.
 *
 * Pure: no React Native imports, so the rules are unit-testable under plain
 * `node --test`. The side effects live in `./storeReview`.
 */

/** days in a row before the first ask */
export const REVIEW_MIN_STREAK = 3;
/** recorded sessions before the first ask */
export const REVIEW_MIN_SESSIONS = 5;
/** quiet period between two asks */
export const REVIEW_MIN_GAP_DAYS = 60;

const DAY_MS = 86_400_000;

export interface ReviewPolicyInput {
  streak: number;
  totalSessions: number;
  appVersion: string | null;
  /** the app version of the last ask, if any */
  lastAskedVersion: string | null;
  /** when the last ask happened, ms since epoch */
  lastAskedAt: number | null;
  now: number;
}

export function shouldAskForReview(input: ReviewPolicyInput): boolean {
  if (input.streak < REVIEW_MIN_STREAK || input.totalSessions < REVIEW_MIN_SESSIONS) return false;
  // without a version there is no "once per version" to honour — stay quiet
  if (!input.appVersion || input.appVersion === input.lastAskedVersion) return false;
  if (input.lastAskedAt !== null && input.now - input.lastAskedAt < REVIEW_MIN_GAP_DAYS * DAY_MS) return false;
  return true;
}
