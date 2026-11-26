/** Shared audio output: one context, one oscillator voice scheduler. */
export { audioContext, audioNow, createToneGroup } from './toneBus';
export type { ToneGroup, ToneGroupOptions, ToneSpec } from './toneBus';

/** What the app is currently sounding — the mic pipeline's interlock reads this. */
export { isReferenceAudible, referenceAudibleThrough } from './referenceMonitor';

/** User sound preferences (volume, waveform). */
export { useSoundStore, SOUND_TYPE_LABELS } from './soundStore';
export type { SoundType } from './soundStore';

/** Piano sampler (Salamander Grand Piano). */
export { preloadPianoSamples, preloadSamples } from './pianoSampler';

/** Haptic cues and UI sound effects. */
export { hapticMicReady, hapticWarning, hapticTick, playTick, startCountIn } from './sfx';
export type { CountIn, CountInOptions } from './sfx';

/** Where the sound is going — decides whether the interlock is needed at all. */
export { isPrivateOutput } from './outputRoute';
export { headphonesConnected, outputIsPrivate, watchOutputRoute } from './routeWatcher';

/** How late the singer hears the output — Bluetooth headphones only. */
export { DEFAULT_BLUETOOTH_LATENCY_SEC, MAX_OUTPUT_LATENCY_SEC, resolveOutputLatencySec } from './outputLatency';
export { currentOutputDevice, outputLatencySec, setCalibratedLatency } from './latencyWatcher';
export type { OutputDevice } from './latencyWatcher';
