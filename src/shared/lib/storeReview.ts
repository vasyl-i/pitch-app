/**
 * The store rating prompt: the native in-app review sheet, asked at a good
 * moment and remembered so it is not asked again for this version.
 *
 * The rules live in `./reviewPolicy`. This file is only the side effects, and
 * it never throws — a rating prompt must not be able to break the end of a
 * practice session.
 */
import Constants from 'expo-constants';
import * as StoreReview from 'expo-store-review';
import { track } from './analytics';
import { shouldAskForReview } from './reviewPolicy';
import { mmkv } from './storage';

const KEY_VERSION = 'review.lastAskedVersion';
const KEY_AT = 'review.lastAskedAt';

/**
 * Show the rating sheet if the policy allows it. Resolves to whether the
 * request was made (the OS may still decide not to show anything).
 */
export async function maybeAskForReview(stats: { streak: number; totalSessions: number }): Promise<boolean> {
  try {
    const appVersion = Constants.expoConfig?.version ?? null;
    const allowed = shouldAskForReview({
      ...stats,
      appVersion,
      lastAskedVersion: mmkv.getString(KEY_VERSION) ?? null,
      lastAskedAt: mmkv.getNumber(KEY_AT) ?? null,
      now: Date.now(),
    });
    if (!allowed || !appVersion) return false;
    if (!(await StoreReview.isAvailableAsync())) return false;

    // recorded before the request: a sheet that fails to appear must not retry on every session
    mmkv.set(KEY_VERSION, appVersion);
    mmkv.set(KEY_AT, Date.now());
    await StoreReview.requestReview();
    track('review_prompt_requested', { streak: stats.streak, total_sessions: stats.totalSessions });
    return true;
  } catch {
    return false;
  }
}
