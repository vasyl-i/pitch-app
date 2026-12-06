/**
 * Scoring for every ear-training exercise. Pure functions over the capture's
 * frame log — no timers, no audio, no store.
 *
 * The reliability contract: each exercise has exactly ONE evaluator, and the
 * session runs it both continuously while the user sings (for the live
 * readout) and once when the window closes (for the round result). Because
 * both calls are the same function over the same growing frame log, the final
 * score is by construction the value the live display was already showing —
 * it can never "jump" after singing ends.
 *
 * All sung-pitch comparison is octave-agnostic (`centsToNearestOctave`),
 * consistent with the rest of the app: singers answer in their own register.
 * Melodic *intervals* and contour are graded in the singer's own register,
 * where relative motion is meaningful.
 */
import { centsToNearestOctave, median, PERFECT_CENTS, pitchClassName, SLIGHT_CENTS } from '@/shared/lib/music';
import { segmentNotes, type SungFrame } from './capture';
import { t } from '@/shared/i18n';
import { chordDegreeName, noteName, type MelodyNote } from './theory';

/** ear training is more forgiving than melody grading: still "close", not "off" */
export const CLOSE_CENTS = 70;
/** fewer voiced frames than this means we never really heard a note */
const MIN_FRAMES = 6;

/* ------------------------------------------------------------------ *
 * Result shape (unified across all exercises)                         *
 * ------------------------------------------------------------------ */

export type OutcomeStatus = 'hit' | 'close' | 'missing' | 'extra' | 'wrong';

/** One row of per-note detail on the results screen. */
export interface NoteOutcome {
  /** e.g. "E — third" or "sung F♯" */
  label: string;
  status: OutcomeStatus;
  /** signed cents deviation where the note was heard */
  cents: number | null;
  /** target pitch, on rows that grade a target note — absent on 'extra' rows */
  midi?: number;
}

export interface OverlayNote {
  midi: number;
  start: number;
  duration: number;
}

/** The one result shape every exercise produces. */
export interface RoundScore {
  ok: boolean;
  /** 0–100 */
  score: number;
  /** stable outcome the UI keys mascots and colors off — never the translated `label` */
  verdict: RoundVerdict;
  /** headline: "Love it!", "Almost", "Try once more", "Couldn't hear you" */label: string;
  /** coaching line, e.g. "just a touch sharp" */
  detail: string;
  expected: string;
  actual: string;
  /** mean |cents| across heard notes */
  avgCents: number | null;
  /** mean signed cents — powers the sharp/flat tendency tip */
  signedCents: number | null;
  pitchAccuracy: number | null;
  rhythmAccuracy: number | null;
  notes?: NoteOutcome[];
  /**
   * single-target rounds: the one target as an outcome row, for the live dots.
   * Kept apart from `notes` — those mark a round as multi-note for progress.
   */
  target?: NoteOutcome;
  /**
   * step-by-step rounds (sing the chord): how many notes are in so far, out of
   * how many. `index === total` means the round is complete.
   */
  step?: { index: number; total: number };
  /**
   * step-by-step rounds, while a step is open: signed cents of what is being
   * sung right now against the note asked for (null when silent). Live colour only.
   */
  currentCents?: number | null;
  /** target vs sung, register-aligned, for the melody overlay */
  overlay?: { target: OverlayNote[]; sung: OverlayNote[] };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** |cents| → 0–100. Full marks inside the "perfect" band, ~0 past a wrong note. */
export function centsScore(absCents: number): number {
  return clamp(Math.round(100 - Math.max(0, absCents - PERFECT_CENTS) * 0.9), 0, 100);
}

export type RoundVerdict = 'love' | 'almost' | 'retry' | 'unheard';

export function verdictLabel(verdict: RoundVerdict): string {
  switch (verdict) {
    case 'love':
      return t('earTraining.verdict.love');
    case 'almost':
      return t('earTraining.verdict.almost');
    case 'retry':
      return t('earTraining.verdict.retry');
    case 'unheard':
      return t('earTraining.verdict.unheard');
  }
}

const withVerdict = (verdict: RoundVerdict) => ({ verdict, label: verdictLabel(verdict) });

/** "just a touch sharp" inside the slight band, "a little flat" beyond it */
function sharpFlat(cents: number): string {
  const touch = Math.abs(cents) <= SLIGHT_CENTS;
  if (cents > 0) return touch ? t('earTraining.feedback.touchSharp') : t('earTraining.feedback.littleSharp');
  return touch ? t('earTraining.feedback.touchFlat') : t('earTraining.feedback.littleFlat');
}

// a function, not a constant, so the copy follows the current language
const notHeard = (expected: string): RoundScore => ({
  ok: false,
  score: 0,
  ...withVerdict('unheard'),
  detail: t('earTraining.feedback.tryAgain'),
  expected,
  actual: '—',
  avgCents: null,
  signedCents: null,
  pitchAccuracy: null,
  rhythmAccuracy: null,
});

/* ------------------------------------------------------------------ *
 * Single target note (echo, pitch memory, interval, finish melody)    *
 * ------------------------------------------------------------------ */

/**
 * Grade a window where the user sings one target pitch class. Median cents
 * over the whole log, so a shaky attack doesn't dominate a settled note.
 */
export function evaluateSingleTarget(
  frames: SungFrame[],
  targetPc: number,
  expectedName: string,
  /** short label for the live dot; defaults to `expectedName` */
  targetLabel = expectedName,
): RoundScore {
  if (frames.length < MIN_FRAMES) return notHeard(expectedName);

  const deviation = median(frames.map((f) => centsToNearestOctave(f.midi, targetPc)));
  const off = Math.abs(deviation);
  const sungName = pitchClassName(median(frames.map((f) => f.midi)));
  const base = {
    expected: expectedName,
    actual: sungName,
    avgCents: Math.round(off),
    signedCents: Math.round(deviation),
    pitchAccuracy: centsScore(off),
    rhythmAccuracy: null,
    score: centsScore(off),
    target: {
      label: targetLabel,
      status: (off <= SLIGHT_CENTS ? 'hit' : off <= CLOSE_CENTS ? 'close' : 'wrong') as OutcomeStatus,
      cents: Math.round(deviation),
    },
  };

  if (off <= SLIGHT_CENTS) {
    return {
      ...base,
      ok: true,
      ...withVerdict('love'),
      detail: off <= PERFECT_CENTS ? t('earTraining.feedback.deadCenter') : sharpFlat(deviation),
    };
  }
  if (off <= CLOSE_CENTS) {
    return {
      ...base,
      ok: false,
      ...withVerdict('almost'),
      detail: deviation > 0 ? t('earTraining.feedback.almostSharp') : t('earTraining.feedback.almostFlat'),
    };
  }
  return {
    ...base,
    ok: false,
    ...withVerdict('retry'),
    detail: t('earTraining.feedback.heardInstead', { note: sungName }),
  };
}

/* ------------------------------------------------------------------ *
 * Chord tones — one note at a time                                    *
 * ------------------------------------------------------------------ */

export interface ChordStepTarget {
  /** semitones above root, per chord tone (root included) */
  intervals: number[];
  rootMidi: number;
  /** indices into `intervals`, in the order the singer is asked for them */
  order: number[];
}

/** a sung note this long on the asked tone (within CLOSE_CENTS) catches it */
export const STEP_CATCH_SEC = 0.35;
/** a step with no catch by then is closed with whatever was sung, and the next one starts */
export const STEP_TIMEOUT_SEC = 4.5;
/** a new step's leading segment that starts this soon after the catch is the caught note still ringing */
const CARRY_OVER_SEC = 0.06;
/** the live colour reads this much of the latest singing */
const CURRENT_PITCH_SEC = 0.15;
/** older than this, the singer has stopped: no live colour */
const CURRENT_STALE_SEC = 0.25;

interface StepResult {
  status: 'hit' | 'close' | 'wrong' | 'missing';
  /** signed cents vs the asked tone, for hit/close/wrong */
  cents: number | null;
  /** the note that was sung, for hit/close/wrong */
  sungMidi: number | null;
}

/**
 * Walk the frame log step by step. Each step listens from where the previous
 * one ended: the first sung note that settles on the asked tone for
 * STEP_CATCH_SEC catches it; if none does within STEP_TIMEOUT_SEC the step is
 * closed with the longest note sung in it ('wrong'), or 'missing' if silent.
 *
 * Deterministic over (frames, elapsed), so the live readout and the final
 * verdict agree like every other evaluator.
 */
function walkSteps(frames: SungFrame[], elapsedSec: number, target: ChordStepTarget) {
  const results: StepResult[] = [];
  let stepStart = 0;
  let previousPc: number | null = null;
  /** live deviation from the open step's tone, if one is open and being sung */
  let currentCents: number | null = null;

  for (const idx of target.order) {
    const pc = (target.rootMidi + target.intervals[idx]) % 12;
    const deadline = stepStart + STEP_TIMEOUT_SEC;
    const inStep = frames.filter((f) => f.t >= stepStart && f.t < deadline);
    let segments = segmentNotes(inStep);
    const first = segments[0];
    if (
      first &&
      previousPc !== null &&
      first.start - stepStart < CARRY_OVER_SEC &&
      Math.abs(centsToNearestOctave(first.midi, previousPc)) <= CLOSE_CENTS
    ) {
      segments = segments.slice(1);
    }

    // earliest segment on the asked tone held long enough
    const caught = segments.find(
      (s) => s.duration >= STEP_CATCH_SEC && Math.abs(centsToNearestOctave(s.midi, pc)) <= CLOSE_CENTS
    );
    if (caught) {
      // graded over the catch window only, so holding on doesn't move a result already shown
      const held = inStep.filter((f) => f.t >= caught.start && f.t <= caught.start + STEP_CATCH_SEC);
      const cents = median(held.map((f) => centsToNearestOctave(f.midi, pc)));
      results.push({
        status: Math.abs(cents) <= SLIGHT_CENTS ? 'hit' : 'close',
        cents,
        sungMidi: median(held.map((f) => f.midi)),
      });
      stepStart = caught.start + STEP_CATCH_SEC;
      previousPc = pc;
      continue;
    }

    if (elapsedSec < deadline) {
      // this step is still open: how far the latest singing is from its tone
      const lastT = inStep.length ? inStep[inStep.length - 1].t : -Infinity;
      if (elapsedSec - lastT <= CURRENT_STALE_SEC) {
        const recent = inStep.filter((f) => f.t >= lastT - CURRENT_PITCH_SEC);
        currentCents = median(recent.map((f) => centsToNearestOctave(f.midi, pc)));
      }
      break;
    }

    const longest = [...segments].sort((a, b) => b.duration - a.duration)[0];
    results.push(
      longest
        ? { status: 'wrong', cents: centsToNearestOctave(longest.midi, pc), sungMidi: longest.midi }
        : { status: 'missing', cents: null, sungMidi: null }
    );
    stepStart = deadline;
    previousPc = null;
  }
  return { results, currentCents };
}

/**
 * Grade "sing the chord, one note at a time". The singer is asked for each
 * chord tone in turn; every caught note becomes a circle on screen, and the
 * round is over once the last one is in (`step.index === step.total`).
 */
export function evaluateChordSteps(frames: SungFrame[], elapsedSec: number, target: ChordStepTarget): RoundScore {
  const total = target.order.length;
  const { results: steps, currentCents } = walkSteps(frames, elapsedSec, target);
  const midiOf = (idx: number) => target.rootMidi + target.intervals[idx];
  const expectedNames = target.order.map((idx) => noteName(midiOf(idx)));

  const notes: NoteOutcome[] = target.order.map((idx, i) => {
    const s = steps[i];
    return {
      label: `${noteName(midiOf(idx))} — ${chordDegreeName(target.intervals[idx])}`,
      midi: midiOf(idx),
      status: s ? s.status : 'missing',
      cents: s?.cents == null ? null : Math.round(s.cents),
    };
  });

  const found = steps.filter((s) => s.status === 'hit' || s.status === 'close');
  const sungAny = steps.some((s) => s.sungMidi !== null);
  const step = { index: steps.length, total };

  if (frames.length < MIN_FRAMES && !sungAny) {
    return { ...notHeard(expectedNames.join('  ·  ')), notes, step, currentCents };
  }

  const score = Math.round(
    target.order.reduce((sum, _, i) => {
      const s = steps[i];
      return sum + (s && s.cents !== null && s.status !== 'wrong' ? centsScore(Math.abs(s.cents)) : 0);
    }, 0) / total
  );

  const allFound = found.length === total;
  const missingNames = expectedNames.filter((_, i) => {
    const s = steps[i];
    return !s || (s.status !== 'hit' && s.status !== 'close');
  });
  const detail = !allFound
    ? t('earTraining.feedback.missing', { notes: missingNames.join(t('common.and')), count: missingNames.length })
    : found.every((s) => s.status === 'hit')
      ? t('earTraining.feedback.chordInTune')
      : t('earTraining.feedback.chordPolish');

  const signed = found.map((s) => s.cents ?? 0);
  return {
    ok: allFound,
    score,
    ...withVerdict(allFound ? 'love' : found.length / total >= 0.5 ? 'almost' : sungAny ? 'retry' : 'unheard'),
    detail,
    expected: expectedNames.join('  ·  '),
    actual: sungAny ? steps.map((s) => (s.sungMidi === null ? '–' : noteName(Math.round(s.sungMidi)))).join('  ·  ') : '—',
    avgCents: signed.length ? Math.round(signed.reduce((a, c) => a + Math.abs(c), 0) / signed.length) : null,
    signedCents: signed.length ? Math.round(signed.reduce((a, c) => a + c, 0) / signed.length) : null,
    pitchAccuracy: found.length ? Math.round(found.reduce((a, s) => a + centsScore(Math.abs(s.cents ?? 0)), 0) / found.length) : 0,
    rhythmAccuracy: null,
    notes,
    step,
    currentCents,
  };
}

/* ------------------------------------------------------------------ *
 * Melody echo                                                         *
 * ------------------------------------------------------------------ */

/**
 * Grade an echoed melody note-for-note: pitch per position, rhythm from
 * inter-onset ratios, intervals and contour from the singer's own motion,
 * plus a landing check on the final note.
 */
export function evaluateMelodyEcho(frames: SungFrame[], target: MelodyNote[]): RoundScore {
  const expectedText = target.map((n) => noteName(n.midi)).join('  ·  ');
  if (frames.length < MIN_FRAMES) return notHeard(expectedText);

  const sung = segmentNotes(frames);
  if (sung.length === 0) return notHeard(expectedText);

  const pairs = Math.min(sung.length, target.length);
  const pairCents: number[] = [];
  for (let i = 0; i < pairs; i++) {
    pairCents.push(centsToNearestOctave(sung[i].midi, target[i].midi % 12));
  }

  // pitch: every target note counts; unsung notes score zero
  const pitchAccuracy = Math.round(pairCents.reduce((a, c) => a + centsScore(Math.abs(c)), 0) / target.length);

  // rhythm: compare consecutive inter-onset intervals as ratios (tempo-tolerant)
  let rhythmAccuracy: number | null = null;
  if (target.length >= 2) {
    const scores: number[] = [];
    for (let i = 0; i + 1 < pairs; i++) {
      const targetIoi = target[i + 1].start - target[i].start;
      const sungIoi = sung[i + 1].start - sung[i].start;
      if (targetIoi > 0 && sungIoi > 0) {
        scores.push(clamp(100 - Math.abs(Math.log2(sungIoi / targetIoi)) * 120, 0, 100));
      } else {
        scores.push(0);
      }
    }
    const denominator = target.length - 1;
    rhythmAccuracy = denominator > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / denominator) : null;
  }

  // intervals & contour, in the singer's own register
  let intervalHits = 0;
  let contourHits = 0;
  const motionCount = pairs - 1;
  for (let i = 0; i + 1 < pairs; i++) {
    const sungStep = sung[i + 1].midi - sung[i].midi;
    const targetStep = target[i + 1].midi - target[i].midi;
    if (Math.abs(sungStep - targetStep) <= 1.0) intervalHits++;
    const sign = (v: number) => (v > 0.5 ? 1 : v < -0.5 ? -1 : 0);
    if (sign(sungStep) === sign(targetStep)) contourHits++;
  }
  const targetMotions = target.length - 1;
  const intervalAccuracy = targetMotions > 0 ? (100 * intervalHits) / targetMotions : 100;
  const contourAccuracy = targetMotions > 0 ? (100 * contourHits) / targetMotions : 100;

  const lastCents =
    sung.length >= target.length
      ? centsToNearestOctave(sung[target.length - 1].midi, target[target.length - 1].midi % 12)
      : null;
  const finalNoteOk = lastCents !== null && Math.abs(lastCents) <= CLOSE_CENTS;

  const score = Math.round(
    pitchAccuracy * 0.45 +
      (rhythmAccuracy ?? 100) * 0.2 +
      intervalAccuracy * 0.15 +
      contourAccuracy * 0.1 +
      (finalNoteOk ? 100 : 0) * 0.1
  );

  const notes: NoteOutcome[] = target.map((n, i) => {
    if (i >= pairs) return { label: noteName(n.midi), midi: n.midi, status: 'missing', cents: null };
    const cents = pairCents[i];
    const status: OutcomeStatus =
      Math.abs(cents) <= SLIGHT_CENTS ? 'hit' : Math.abs(cents) <= CLOSE_CENTS ? 'close' : 'wrong';
    return { label: noteName(n.midi), midi: n.midi, status, cents: Math.round(cents) };
  });
  for (let i = target.length; i < sung.length; i++) {
    notes.push({ label: t('earTraining.feedback.sung', { note: noteName(Math.round(sung[i].midi)) }), status: 'extra', cents: null });
  }

  // register-align the sung line to the target for the overlay
  const octaveShift = pairs > 0 ? Math.round(median(pairCents.map((_, i) => target[i].midi - sung[i].midi)) / 12) * 12 : 0;
  const overlay = {
    target: target.map((n) => ({ midi: n.midi, start: n.start, duration: n.duration })),
    sung: sung.map((n) => ({ midi: n.midi + octaveShift, start: n.start, duration: n.duration })),
  };

  const detail =
    sung.length < target.length
      ? t('earTraining.feedback.heardCount', { sung: sung.length, count: target.length })
      : score >= 85
        ? t('earTraining.feedback.melodyAll')
        : contourAccuracy >= 99 && pitchAccuracy < 70
          ? t('earTraining.feedback.melodyShape')
          : rhythmAccuracy !== null && rhythmAccuracy < 60
            ? t('earTraining.feedback.melodyTiming')
            : t('earTraining.feedback.melodyGood');

  return {
    ok: score >= 70,
    score,
    ...withVerdict(score >= 85 ? 'love' : score >= 55 ? 'almost' : 'retry'),
    detail,
    expected: expectedText,
    actual: sung.map((n) => noteName(Math.round(n.midi))).join('  ·  '),
    avgCents: pairCents.length ? Math.round(pairCents.reduce((a, c) => a + Math.abs(c), 0) / pairCents.length) : null,
    signedCents: pairCents.length ? Math.round(pairCents.reduce((a, c) => a + c, 0) / pairCents.length) : null,
    pitchAccuracy,
    rhythmAccuracy,
    notes,
    overlay,
  };
}

/* ------------------------------------------------------------------ *
 * Choice answers (major/minor, odd one out)                           *
 * ------------------------------------------------------------------ */

export function evaluateChoice(options: {
  chosen: string;
  correct: string;
  expectedLabel: string;
  chosenLabel: string;
  detail: string;
}): RoundScore {
  const ok = options.chosen === options.correct;
  return {
    ok,
    score: ok ? 100 : 0,
    ...withVerdict(ok ? 'love' : 'retry'),
    detail: options.detail,
    expected: options.expectedLabel,
    actual: options.chosenLabel,
    avgCents: null,
    signedCents: null,
    pitchAccuracy: null,
    rhythmAccuracy: null,
  };
}

/* ------------------------------------------------------------------ *
 * Session summary                                                     *
 * ------------------------------------------------------------------ */

export interface SessionSummary {
  /** mean round score, 0–100 */
  overall: number;
  correctRounds: number;
  totalRounds: number;
  /** means over rounds that reported the metric */
  pitchAccuracy: number | null;
  rhythmAccuracy: number | null;
  avgCents: number | null;
  /** friendly, specific coaching lines */
  improvements: string[];
}

const meanOf = (values: number[]): number | null =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;

export function summarizeSession(results: RoundScore[]): SessionSummary {
  const overall = meanOf(results.map((r) => r.score)) ?? 0;
  const pitchAccuracy = meanOf(results.flatMap((r) => (r.pitchAccuracy !== null ? [r.pitchAccuracy] : [])));
  const rhythmAccuracy = meanOf(results.flatMap((r) => (r.rhythmAccuracy !== null ? [r.rhythmAccuracy] : [])));
  const avgCents = meanOf(results.flatMap((r) => (r.avgCents !== null ? [r.avgCents] : [])));
  const tendency = meanOf(results.flatMap((r) => (r.signedCents !== null ? [r.signedCents] : [])));

  const improvements: string[] = [];
  if (tendency !== null && tendency > 15) improvements.push(t('earTraining.summary.sharp'));
  if (tendency !== null && tendency < -15) improvements.push(t('earTraining.summary.flat'));
  if (rhythmAccuracy !== null && rhythmAccuracy < 70) improvements.push(t('earTraining.summary.timing'));
  const unheard = results.filter((r) => r.actual === '—').length;
  if (unheard > 0) improvements.push(t('earTraining.summary.unheard'));
  if (improvements.length === 0) {
    improvements.push(overall >= 85 ? t('earTraining.summary.harder') : t('earTraining.summary.keepGoing'));
  }

  return {
    overall,
    correctRounds: results.filter((r) => r.ok).length,
    totalRounds: results.length,
    pitchAccuracy,
    rhythmAccuracy,
    avgCents,
    improvements,
  };
}
