---
name: performance
description: How to keep exercises at 60 fps on weak Android phones (Moto G14), what made them slow, how to measure on a device, and the steps not done yet. Use when touching the piano roll, VoiceWave, MicGlow, AppBackground, live pitch, the staff store, the haptic metronome, any Skia canvas or Reanimated shared value, or when anything is laggy, jerky or off the beat.
---

# Exercise performance

Reference device: **Moto G14** (Unisoc T616, 1080x2400, 60 Hz, weak GPU). Work of 2026-11-25, shipped in Android 1.5.1. If a file below has moved, search for the name.

## Rules

1. **A Skia `<Canvas>` re-records everything and restarts its animation mapper on every React render that gives it new children.** So it must render only when what it draws changes.
   - Full-screen canvases (`AppBackground`, `MicGlow`) and `VoiceWaveform` stay in `memo`, with stable props.
   - `StaticPitchCanvas` takes a `playhead` source (`lib/usePlayhead.ts`), never a `currentTime` prop. `usePlayheadValue` picks discrete facts (active note, page); `usePlayheadClock` moves the playhead on the UI thread.
2. **Never subscribe a screen to `position`** (10-30 updates/s). Put the thing that follows it in its own small component and round it in the selector (`RunProgressBar`, whole percents).
3. **Never read `sv.value` on the JS thread before writing it.** Reanimated blocks JS on the UI thread when the value has changed since the last read. Keep the last written value on the JS side (`put()` in `livePitchDisplay.ts`; `Object.is`, because silence is NaN).
4. **High-rate data skips zustand.** Live pitch and trail go straight to shared values. Send only new samples, as a flat number array, through `scheduleOnUI`; the full list lives on the UI side. A plain overwrite drops samples when a UI frame is missed.
5. **No blur that redraws.** A glow is a few wide faint strokes under a thin bright one, or concentric shapes.
6. **Per-frame worklets: few points, few calls.** Precompute tables and use sin(a+p) = sin(a)cos(p) + cos(a)sin(p). VoiceWave is 4 layers x 48 points with quadratic curves (it was 12 x 128 with 9 blurs).
7. **Nothing rhythmic on JS timers.** Android fires `setTimeout` on display frames, then queues it behind other JS work. The metronome is timed natively: `startHapticBeats(zeroAtMs, intervalMs)` in `modules/haptic-tick`. `beatClock.ts` only says again where beat zero is when that changes.
8. Wrap the `useFrameCallback` worklet in `useCallback`.

Not the problem (measured or counted, don't optimise first): YIN and the voice gates.

## Results on the G14 (release builds, before -> after)

| | 1.5.0 | 1.5.1 |
|---|---|---|
| Piano roll, singing | 53 fps, 29 missed vsyncs / 5.4 s | 60 fps, 0 |
| JS thread, singing / listening | 52% / 76% | 20% / 8% |
| VoiceWave (ear training) | 31 fps, UI thread 94% | 60 fps, 47% |
| Metronome, worst deviation / stdev | 34 ms / 14 ms | 2 ms / 0.5 ms |

## Measuring

Always a **release** build (dev is several times slower), same exercise, same "voice", 2-3 runs, before and after.

```bash
cd android && ANDROID_HOME=$HOME/Library/Android/sdk ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/release/app-release.apk
```

A debug-signed local APK can't replace a Play install, or the other way round; uninstalling loses local data.

- **Frames:** `adb shell dumpsys gfxinfo app.anya.eargym reset`, wait, `dumpsys gfxinfo app.anya.eargym`. Read frames/second and "Number Missed Vsync". **Ignore "Janky frames %"**: it flips between 0 and 100% with the same smooth 60 fps, depending on pipeline phase.
- **Threads:** utime+stime from `/proc/<pid>/task/*/stat`, sampled twice. `mqt_v_js` = JS, the process name = main/UI, plus `RenderThread`.
- **Metronome:** `adb shell dumpsys vibrator_manager`, "usage MEDIA", differences between `startTime`s. Turn the metronome on first. Screenshots during a run disturb it.
- **Singing:** synthesise harmonic tones in the user's range and play them from the Mac beside the phone (`afplay`). Tell the user first and restore the volume.
- **Driving the app:** `uiautomator dump` for coordinates, `adb shell input tap`. "Continue without account" skips sign-in; a force-stop brings the welcome screen back.

## Not done (only if a weaker phone needs it)

- Split the roll: static canvas (grid, pills) under a live one (trail, playhead, dot).
- `MicGlow` as a pre-rendered image instead of a blurred path.
- Weak-device mode: 30 fps wave, coarser trail, fewer dot circles.
- `MonitorPitchCanvas` and `ScrollingPitchCanvas` (vocal monitor, range detection) still re-render with React state as the trail grows.
- In graded stages `activeNote` is published at 10 Hz, so the active pill lights up to 100 ms late.
- Mic buffer 512 -> 1024 halves JS callbacks but adds ~12 ms latency and affects grading: needs `npm run benchmark:check`.
- Avoid `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS`: helps animated styles, not Skia, and can break `Pressable`.
