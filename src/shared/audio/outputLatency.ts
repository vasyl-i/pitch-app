/**
 * How late the singer hears what the app plays.
 *
 * On the built-in speaker or a wire the delay is a few milliseconds and the
 * app's timing is already tuned around it. Bluetooth is different: the audio
 * is encoded, sent and buffered, and reaches the ear 150–300 ms after the app
 * scheduled it. A singer keeps time with what they *hear*, so on Bluetooth a
 * sing-along that is perfectly in time lands late on the app's clock.
 *
 * This is the rule for how much to compensate; the native plumbing lives in
 * `latencyWatcher`, so the rule stays testable without an audio stack.
 *
 * Only Bluetooth is compensated. Applying the (small) reported delay of a
 * speaker or a wire would shift timing for everyone whose experience is
 * already right.
 */

/** used on Bluetooth when the system reports nothing believable and the user has not calibrated */
export const DEFAULT_BLUETOOTH_LATENCY_SEC = 0.2;
/** past this a value is a misreport, not a headphone */
export const MAX_OUTPUT_LATENCY_SEC = 0.6;
/** a Bluetooth link cannot be faster than this; a smaller report describes the phone, not the headphones */
const MIN_BLUETOOTH_REPORT_SEC = 0.03;

export interface OutputRouteInfo {
  /** is the sound going to a Bluetooth device right now */
  bluetooth: boolean;
  /** the system's own estimate in seconds, or null when it has none */
  reportedSec: number | null;
}

export const clampLatencySec = (sec: number): number => Math.max(0, Math.min(MAX_OUTPUT_LATENCY_SEC, sec));

/**
 * Seconds to shift the timeline by. A value the user set for this device
 * always wins; otherwise a plausible system report; otherwise a typical
 * Bluetooth delay, which is closer to the truth than zero.
 */
export function resolveOutputLatencySec(route: OutputRouteInfo, calibratedSec: number | null): number {
  if (!route.bluetooth) return 0;
  if (calibratedSec !== null && Number.isFinite(calibratedSec)) return clampLatencySec(calibratedSec);
  const reported = route.reportedSec;
  if (reported !== null && Number.isFinite(reported) && reported >= MIN_BLUETOOTH_REPORT_SEC && reported <= MAX_OUTPUT_LATENCY_SEC) {
    return reported;
  }
  return DEFAULT_BLUETOOTH_LATENCY_SEC;
}
