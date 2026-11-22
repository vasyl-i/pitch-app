/**
 * Test stub for expo-modules-core: native modules with a JS stand-in get it
 * (see pitch-native.ts); any other is an empty object, so code that
 * feature-checks its functions (`typeof M.fn === 'function'`) takes its
 * no-native path.
 */
import { pitchNative } from './pitch-native';

const STAND_INS: Record<string, unknown> = { PitchNative: pitchNative };

export function requireNativeModule<T = Record<string, unknown>>(name: string): T {
  return (STAND_INS[name] ?? {}) as T;
}
export function requireOptionalNativeModule<T = Record<string, unknown>>(name: string): T | null {
  return (STAND_INS[name] as T | undefined) ?? null;
}
