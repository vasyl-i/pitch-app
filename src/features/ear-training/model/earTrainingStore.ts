/**
 * UI-facing state for the ear-training session. Written only by the session
 * engine; screens subscribe with selectors. Kept flat and serializable so the
 * screen layer stays dumb.
 */
import { create } from 'zustand';
import type { NoteOutcome, RoundScore, SessionSummary } from '../lib/evaluators';
import type { EarPhase, ExerciseId } from './types';

export interface LiveFeedback {
  /** note being sung right now, e.g. "A3" */
  note: string | null;
  /** the real, continuously-evaluated round score so far */
  score: RoundScore | null;
  /** per-note progress for multi-note exercises (which chord tones are in) */
  outcomes: NoteOutcome[] | null;
}

const IDLE_LIVE: LiveFeedback = { note: null, score: null, outcomes: null };

interface EarTrainingState {
  phase: EarPhase;
  exerciseId: ExerciseId | null;
  difficultyId: string | null;
  round: number;
  totalRounds: number;
  /** headline instruction for the current round */
  instruction: string;
  /** step-by-step rounds: one headline per step, chosen by the live score's `step.index` */
  stepPrompts: string[] | null;
  /** 3-2-1 value during the countdown phase */
  countdown: number | null;
  /** seconds left on the pitch-memory retention timer */
  waitSecondsLeft: number | null;
  /** choice buttons for listening exercises */
  choices: { id: string; label: string }[] | null;
  live: LiveFeedback;
  roundResult: RoundScore | null;
  /** the result's hold time is over: its elements are playing their exit animations */
  resultLeaving: boolean;
  results: RoundScore[];
  summary: SessionSummary | null;
  /** total prompt playback duration in ms (for progress ring UI) */
  promptDurationMs: number | null;
  /** wall-clock timestamp when prompt playback began */
  promptStartedAt: number | null;
  /** friendly banner on the picker (mic denied, interruption, audio failure) */
  notice: string | null;
  /** the notice is a denied mic permission: only the system Settings can fix it */
  noticeMicDenied: boolean;

  set: (partial: Partial<EarTrainingState>) => void;
  reset: () => void;
}

const initial = {
  phase: 'idle' as EarPhase,
  exerciseId: null,
  difficultyId: null,
  round: 0,
  totalRounds: 0,
  instruction: '',
  stepPrompts: null,
  countdown: null,
  waitSecondsLeft: null,
  choices: null,
  live: IDLE_LIVE,
  roundResult: null,
  resultLeaving: false,
  results: [] as RoundScore[],
  summary: null,
  promptDurationMs: null,
  promptStartedAt: null,
  notice: null,
  noticeMicDenied: false,
};

export const useEarTrainingStore = create<EarTrainingState>((set) => ({
  ...initial,
  set: (partial) => set(partial),
  reset: () => set(initial),
}));
