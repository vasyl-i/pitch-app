/** The daily program: a fixed voice-lesson shape filled for the singer's level and tier. */
export { generateProgramDay, previewProgramDays, programCoolDown } from './generate';
export { programDayFor } from './day';
export type { ProgramInput } from './generate';
export { earDifficultyFor } from './earSettings';
export { isGated, programPools, programSlotOf } from './pools';
export {
  finaleModeFor,
  LEVEL_DIFFICULTIES,
  LEVEL_SESSION_MINUTES,
  PROGRAM_CYCLE_DAYS,
  PROGRAM_TEMPLATE,
  RANGE_RUN_MAX_KEYS,
  sessionMinutes,
} from './template';
export type { ProgramSlot, ProgramTier } from './template';
