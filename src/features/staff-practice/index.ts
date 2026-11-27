/** Staff-based melody practice: the session runtime and its renderer. */
export { cuesStartingNote, useListenIntro, useStaffSession } from './model/useStaffSession';
export { runMode } from './lib/runMode';
export type { RunMode } from './lib/runMode';
export { useStaffStore } from './model/staffStore';
export { useTakePlayback } from './model/useTakePlayback';
export { useMelodyPreview } from './model/useMelodyPreview';
export { metronomeSupported, useHapticMetronome } from './model/useHapticMetronome';
export {
  directionFor,
  isPremiumSpeed,
  MAX_FREE_SPEED,
  resolveSpeed,
  SPEED_LEVELS,
  speedBpm,
  speedFor,
  speedLevelsFor,
  useSpeedStore,
} from './model/speedStore';
export type { ScaleDirection, SpeedLevel } from './model/speedStore';
export { LiveReadout } from './ui/LiveReadout';
export { LiveAccuracy } from './ui/LiveAccuracy';
export { PianoKeyboard } from './ui/PianoKeyboard';
export { PracticeCanvas, sungWell } from './ui/PracticeCanvas';
export { MicGlow } from './ui/MicGlow';
export { DirectionChips, SpeedChips } from './ui/TempoChips';
export { MetronomeButton } from './ui/MetronomeButton';
// grading vocabulary now belongs to the exercise entity; re-exported so screens
// keep a single import for everything this practice mode needs
export { VERDICT_GLYPH, VERDICT_LABEL } from '@/entities/exercise';
export type { PhraseSummary, NoteResult, Verdict, AttemptComparison } from '@/entities/exercise';
