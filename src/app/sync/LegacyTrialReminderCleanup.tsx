import { useEffect } from 'react';
import { cancelTrialEndingReminder } from '@/shared/lib/notifications';

/**
 * The trial-ending push was removed. Older builds may have left one scheduled
 * on the device, so cancel it once per launch. Safe to delete after a few releases.
 */
export function LegacyTrialReminderCleanup() {
  useEffect(() => {
    cancelTrialEndingReminder().catch(() => {});
  }, []);

  return null;
}
