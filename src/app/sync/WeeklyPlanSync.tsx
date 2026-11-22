import { useEffect } from 'react';
import {
  catalogFingerprint,
  currentPlanFit,
  dayIsCustom,
  generateDefaultWeeklyPlan,
  jsDateToWeekdayIndex,
  lessonStartedOn,
  planHasPremiumActivity,
  planPredatesFreeCatalogExpansion,
  planRepeatsEveryDay,
  mergeRebuiltPlan,
  availableActivityKeys,
  PLAN_TIMING_VERSION,
  usePreferencesStore,
} from '@/features/learning';
import { useAuthStore, waitForSyncReady } from '@/features/auth';
import { isoDay } from '@/features/progress';
import { isPremium, useSubscriptionStore } from '@/features/subscription';
import { mmkv } from '@/shared/lib/storage';
import { track } from '@/shared/lib/analytics';

/**
 * Rebuilds the auto-generated weekly plan when it no longer fits the user:
 *
 * - The available exercises changed: an app update added or removed
 *   exercises, or the tier changed. The plan is rebuilt from the current
 *   catalog so new material shows up in daily practice. Detected by a
 *   fingerprint of the tier's catalog, remembered per user on this device.
 * - Upgraded to Premium: a plan without a single Premium exercise was built
 *   for the free tier, so it's rebuilt from the full catalog.
 * - Legacy plan: the old default put the same list on every day of the week.
 * - Old free plan: built before the interval/chord ear drills and the
 *   scale/arpeggio warm-ups became free. Rebuilt once per user on this device.
 * - Old timings: built with an earlier estimate of how long exercises take
 *   (`PLAN_TIMING_VERSION`), so its days are sized wrong for the user's daily
 *   minutes. Rebuilt once per user on this device, on the first launch of the
 *   version that changed the estimate.
 *
 * Every rebuild leaves today's list alone if the user has already started
 * today's plan, so progress never vanishes under them, and keeps any day the
 * user edited by hand (minus exercises they can no longer open). Every other
 * day takes the fresh list (see `mergeRebuiltPlan`).
 *
 * All checks wait for the server pull, which can replace the local plan,
 * and run again only when the Premium state or the signed-in user changes,
 * so they never fight the user's own edits to the plan.
 */
/** set once this device has refreshed a user's old free plan for the bigger free catalog */
const freePlanRefreshKey = (userId: string | undefined) => `weekly-plan-free-catalog-v2:${userId ?? 'local'}`;
/** the exercise timing version the user's plan was last built with, on this device */
const timingKey = (userId: string | undefined) => `weekly-plan-timing:${userId ?? 'local'}`;
/** the catalog fingerprint the user's plan was last built or checked against, on this device */
const catalogKey = (userId: string | undefined) => `weekly-plan-catalog:${userId ?? 'local'}`;

export function WeeklyPlanSync() {
  const subscription = useSubscriptionStore((s) => s.subscription);
  const premium = isPremium(subscription);
  // SyncManager (rendered first) starts the pull once auth has settled
  const authLoading = useAuthStore((s) => s.loading);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    waitForSyncReady().then(() => {
      if (cancelled) return;
      const tier = premium ? 'premium' : 'free';
      const fingerprint = catalogFingerprint(tier);
      const { preferences: prefs, setPreferences } = usePreferencesStore.getState();
      const plan = prefs?.weeklyPlan;
      if (!prefs || !plan) {
        // a plan made later (onboarding) is built from today's catalog and timings already
        mmkv.set(catalogKey(userId), fingerprint);
        mmkv.set(timingKey(userId), PLAN_TIMING_VERSION);
        return;
      }

      const now = new Date();
      const today = jsDateToWeekdayIndex(now);
      const todayStarted = lessonStartedOn(isoDay(now.getTime()));
      const rebuild = (reason: string) => {
        const fresh = generateDefaultWeeklyPlan(prefs.dailyMinutes, tier, Math.random, currentPlanFit());
        const merged = mergeRebuiltPlan(fresh, plan, { today, todayStarted, available: availableActivityKeys(tier) });
        setPreferences({ weeklyPlan: merged });
        track('weekly_plan_rebuilt', { reason, kept_today: todayStarted, custom_days_kept: Object.values(merged).filter(dayIsCustom).length });
      };

      const catalogChanged = mmkv.getString(catalogKey(userId)) !== fingerprint;
      const timingChanged = (mmkv.getNumber(timingKey(userId)) ?? 0) < PLAN_TIMING_VERSION;
      if (timingChanged) rebuild('timing_changed');
      else if (catalogChanged) rebuild('catalog_changed');
      else if (premium && !planHasPremiumActivity(plan)) rebuild('premium');
      else if (
        planRepeatsEveryDay(plan) ||
        (!premium && !mmkv.getBoolean(freePlanRefreshKey(userId)) && planPredatesFreeCatalogExpansion(plan))
      ) {
        rebuild('legacy');
      }

      mmkv.set(catalogKey(userId), fingerprint);
      mmkv.set(timingKey(userId), PLAN_TIMING_VERSION);
      // one shot per device: a plan the user trims back to the old exercises
      // later on is their choice, not a stale plan
      if (!premium) mmkv.set(freePlanRefreshKey(userId), true);
    });
    return () => {
      cancelled = true;
    };
  }, [premium, authLoading, userId]);

  return null;
}
