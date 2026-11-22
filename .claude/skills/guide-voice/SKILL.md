---
name: guide-voice
description: Planned (postponed) feature — a recorded-singer "guide voice" sampler so exercise examples are sung (lip trill, Mm, Ng, Ooh, Ah, La) instead of plain instrument tones. Use when resuming work on voice examples, the recording session, the voice sampler, or short exercise examples.
---

# Guide voice: recorded-singer sampler (postponed)

**Status:** designed, not started. Postponed by the user on 2026-11-21 ("we will add voice later"). Nothing in the codebase implements it yet. Re-check the file paths below before you build, since the code may have moved.

## Why
The exercise examples play plain instrument tones, so a user never hears *how* to sing: what a lip trill, "Mm" or "Ng" sounds like, or a "La" on pitch. Several options were weighed:
- Synthesizer V renders: licence depends on the voicebank, and the engine can't be embedded.
- DiffSinger/OpenUtau: most community voicebanks are CC-BY-NC.
- Formant or Pink Trombone synthesis: sounds robotic, and the lip trill is unconvincing.

The user chose **option 1: record a real singer and play the clips through a sampler**, the same way `src/shared/audio/pianoSampler.ts` plays the piano. The recordings are our own, so this fits CLAUDE.md's legal constraints: no copyrighted vocals, nothing matched against a vocalist, grading unchanged.

The user asked for **short examples**.

## Context already in place (built before this was postponed)
- The info screen before each piano-roll exercise is `src/screens/staff-practice/ExerciseIntro.tsx`. Its "Listen to the example" button uses `useMelodyPreview` (`src/features/staff-practice/model/useMelodyPreview.ts`).
- The preview plays at a brisk tempo, about two-thirds up `speedLevelsFor(notes)`, never the fastest.
- The session's listen stage plays through the `demo` player in `src/features/staff-practice/model/useStaffSession.ts`. Its lead-in is `LISTEN_LEAD_IN_SEC` (2.4 s), and the "Listen" card covers the first 1.6 s of it.
- Every app sound goes through `createToneGroup` in `src/shared/audio/toneBus.ts`. Its speaker-busy horizon (`trackSounding`) is what stops the mic from grading the app's own audio. **The voice must go through it too.**

## What to record (sheet for the singer)

Sounds used across all 100 exercises, by lyric:

| Phase | Sounds | Covers |
|---|---|---|
| **1** | **Brr** (lip trill), **Mm**, **Ng**, **Ooh**, **Ah**, **La** | sovt, cooldown, most of sustain, warm-up / scales / intervals / modes / jazz (sung on "La"), chromatic, agility, harmony |
| 2 | Ee, Eh, Oh, Hey, Nay, solfège Do Re Mi Fa Sol Ti Fi | rest of sustain, belt, solfège scales |
| — | song lyrics (melody category) | **not sampled**: songs keep the instrument (syllables × 3 languages is out of scope) |

- **Two voices**, chosen by the centre of the already range-fitted notes (below MIDI 57 → low):
  - **low** (baritone or tenor): F#2–A4
  - **high** (alto or soprano): A3–C6
- **A clip every 3 semitones** (C, D#, F#, A), like the piano. A note is shifted at most ±1.5 semitones, which avoids the "chipmunk" effect. That gives 10 notes per voice per sound.
- **Phase 1:** 6 sounds × 2 voices × 10 notes = **120 clips**, about 2.5 MB as 64 kbps mono AAC, shipped in the bundle (the app is offline-first).
- **Session spec:**
  - Mono WAV, 48 kHz / 24-bit, close mic, dry room, no reverb or processing.
  - Each clip: start the sound cleanly, hold it **3 s** steady with no vibrato, then stop. Use a reference tone in headphones.
  - Same loudness across a set; 2 takes each.
  - Brr is a relaxed, even buzz; Mm and Ng are soft.
  - Name files `{low|high}_{sound}_{note}.wav`, e.g. `high_brr_Ds4.wav`.

## Pipeline: raw takes → app assets
`scripts/voice/prepare_voice_samples.py` (new):
1. Trim to the onset and normalise loudness across the set. Fade the last 80 ms.
2. Measure the median pitch over the steady part. Reject a take more than 40 cents off its note; otherwise store the offset as `tuneCents`.
3. Encode to `assets/voice/{low,high}/{sound}/{Note}.m4a`.
4. Generate `src/shared/audio/voice/voiceManifest.ts`: a literal `require` map (Metro needs literal paths) plus `tuneCents` for each clip.

## Code plan
- **`src/shared/audio/voice/voiceSampler.ts`** (new, modelled on `pianoSampler.ts`):
  - `VoiceSound = 'brr'|'mm'|'ng'|'ooh'|'ah'|'la'`, `VoiceRegister = 'low'|'high'`
  - `voiceSoundFor(lyric)`: case-insensitive; returns null for song syllables and not-yet-recorded sounds
  - `voiceRegisterFor(midis)`
  - `preloadVoice(register, sounds)`: only the ~20 clips one exercise needs
  - `scheduleVoiceNote`: nearest clip, with `detune = (midi − sampleMidi)·100 − tuneCents`. Truncate the clip to the note length and never loop it. Sustained sounds overlap the next note by ~30 ms for legato; "la" re-attacks each note.
- **`toneBus.ts`:** `ToneSpec.voice?: { sound, register }`. Use the voice when its clip is loaded, otherwise the instrument. Voices are tracked and cancelled like instrument notes and extend the same speaker-busy horizon.
- **`melodyPlayer.ts`:** options `voice?: VoiceRegister` and `doubling?: number` (instrument volume under the voice, ~0.25). A note with a mapped lyric plays twice: once in the voice, once as a quiet instrument double. Other notes play the instrument alone, as today.
- **Short examples:** `exampleExcerpt(notes, maxSec ≈ 6)`, pure, in `src/entities/exercise/sequence.ts`. Keep at least 3 notes, cut at the last phrase end within the limit (a rest, or the longest note), and play the last note out in full. Ladder patterns usually fit whole.
- **Where the voice plays:**
  1. Info-screen example: the excerpt, voice + double. Preload on mount; the button waits until the clips are ready.
  2. Session listen stage: the full phrase at the user's tempo, voice + double. Preload while the "Listen" card shows.
  - Unchanged: the solo pass (silent), cue tones, ear training.
- **Settings:** a "Guide voice" switch (default on) in `src/shared/audio/soundStore.ts` and the sound settings screen. English copy first, then the `i18n-sync` agent for uk/pt.

## Order of work
1. Write the code against **placeholder clips** made from the existing instrument samples and run through the real pipeline. That way the sampler, excerpts, mic gating and setting can land and be tested before any recording session.
2. Record with the sheet above, run the pipeline, swap the assets. No code change needed.
3. Phase 2 sounds later: rerun the pipeline and extend `voiceSoundFor`.

## Verification
- Node-runner unit tests for:
  - `exampleExcerpt` limits and phrase cut
  - `voiceSoundFor`
  - nearest-clip and detune maths, including `tuneCents`
  - manifest completeness: every phase-1 sound × register has all 10 notes
- `checker` agent: typecheck, tests, `lint:rules`.
- On a phone:
  - The example lasts ~6 s and is in the right register.
  - The listen-stage voice stays in sync with the playhead.
  - On the speaker, the voice never shows up as a sung pitch.
  - The switch falls back to the instrument.
- After real recordings: every corrected clip reads within ±10 cents on a tuner.
- Before commit: `reviewer` agent on the diff.
