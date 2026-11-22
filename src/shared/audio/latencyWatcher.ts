/**
 * Reads the current output device from the native side and turns it into the
 * delay to compensate (`outputLatency` holds the rule).
 *
 * The answer is read at the moment playback starts rather than cached: the
 * system's estimate is only meaningful for the route that is live right now,
 * and one synchronous native call per phrase costs nothing.
 *
 * Everything here fails towards zero. A binary without the native function (an
 * OTA update on an older build), a thrown call or an unrecognised shape all
 * mean "no compensation", which is exactly how the app behaved before.
 */
import PitchNative from '../../../modules/pitch-native/src/PitchNativeModule';
import { mmkv } from '@/shared/lib/storage';
import { resolveOutputLatencySec } from './outputLatency';

const CALIBRATION_PREFIX = 'audio.outputLatency.';

export interface OutputDevice {
  bluetooth: boolean;
  /** the device's own name ("AirPods Pro"), empty when unknown */
  name: string;
  /** the system's estimate in seconds, or null */
  reportedSec: number | null;
  /** what the user set for this device, or null */
  calibratedSec: number | null;
  /** the delay actually applied */
  latencySec: number;
}

const NONE: OutputDevice = { bluetooth: false, name: '', reportedSec: null, calibratedSec: null, latencySec: 0 };

const calibrationKey = (name: string) => `${CALIBRATION_PREFIX}${name || 'bluetooth'}`;

/** where the sound is going right now, and how late it arrives */
export function currentOutputDevice(): OutputDevice {
  try {
    if (typeof PitchNative.outputInfo !== 'function') return NONE;
    const info = PitchNative.outputInfo() as { bluetooth?: boolean; name?: string; latencySec?: number } | null;
    if (!info) return NONE;
    const bluetooth = info.bluetooth === true;
    const name = typeof info.name === 'string' ? info.name : '';
    const reportedSec = typeof info.latencySec === 'number' && info.latencySec >= 0 ? info.latencySec : null;
    const calibratedSec = bluetooth ? (mmkv.getNumber(calibrationKey(name)) ?? null) : null;
    return { bluetooth, name, reportedSec, calibratedSec, latencySec: resolveOutputLatencySec({ bluetooth, reportedSec }, calibratedSec) };
  } catch {
    return NONE;
  }
}

/** seconds between the app scheduling a sound and the singer hearing it, beyond what timing is already tuned for */
export function outputLatencySec(): number {
  return currentOutputDevice().latencySec;
}

/** remember the user's own delay for a device; null returns it to automatic */
export function setCalibratedLatency(deviceName: string, sec: number | null): void {
  const key = calibrationKey(deviceName);
  if (sec === null) mmkv.remove(key);
  else mmkv.set(key, sec);
}
