import { exerciseById, useEarTrainingStore } from '@/features/ear-training';
import { colorForCents } from '@/shared/lib/music';
import { palette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/** What the round shows for its current phase, read from the session store. */
export function useRoundView() {
  const { t } = useTranslation();
  const phase = useEarTrainingStore((s) => s.phase);
  const exerciseId = useEarTrainingStore((s) => s.exerciseId);
  const round = useEarTrainingStore((s) => s.round);
  const totalRounds = useEarTrainingStore((s) => s.totalRounds);
  const instruction = useEarTrainingStore((s) => s.instruction);
  const stepPrompts = useEarTrainingStore((s) => s.stepPrompts);
  const countdown = useEarTrainingStore((s) => s.countdown);
  const waitSecondsLeft = useEarTrainingStore((s) => s.waitSecondsLeft);
  const choices = useEarTrainingStore((s) => s.choices);
  const live = useEarTrainingStore((s) => s.live);
  const roundResult = useEarTrainingStore((s) => s.roundResult);
  const resultLeaving = useEarTrainingStore((s) => s.resultLeaving);

  const exercise = exerciseId ? exerciseById(exerciseId) : undefined;
  const isChoice = choices !== null;
  const needsMic = exercise?.needsMic ?? false;
  // the sung note's colour: accuracy once scored, the accent while there's a note, nothing yet otherwise
  // (step rounds: against the note asked for right now, so it goes red as the singer drifts off it)
  const liveCents = live.score?.step ? live.score.currentCents : live.score?.signedCents;
  const noteColor = liveCents != null ? colorForCents(liveCents) : live.note ? palette.accent : undefined;

  const isResult = phase === 'round-result';
  // the result is on its way out and another round follows: bring the next screen's title in now
  const nextRoundComing = isResult && resultLeaving && round < totalRounds;

  // step-by-step rounds ask for one note at a time
  const step = live.score?.step ?? null;
  const stepPrompt = stepPrompts ? stepPrompts[Math.min(step?.index ?? 0, stepPrompts.length - 1)] : null;

  const subtitle =
    {
      'round-result': nextRoundComing ? t('session.round.listen') : '',
      preparing: t('session.round.preparing'),
      playing: t('session.round.listen'),
      waiting: t('session.round.hold'),
      countdown: t('session.round.getReady'),
      listening: isChoice ? instruction : (stepPrompt ?? t('earTraining.instructions.singBack')),
      evaluating: stepPrompts ? t('session.round.allNotesIn') : '...',
    }[phase as string] ?? '';

  return {
    phase,
    title: exercise?.title ?? '',
    subtitle,
    round,
    totalRounds,
    countdown: countdown ?? 0,
    waitSecondsLeft: waitSecondsLeft ?? 0,
    choices,
    isChoice,
    live,
    liveScore: live.score && live.score.actual !== '—' ? live.score.score : null,
    noteColor,
    roundResult,
    resultLeaving,
    needsMic,
    /** step-by-step round: one circle per asked note, the ones already in carrying their outcome */
    steps: stepPrompts
      ? {
          total: stepPrompts.length,
          current: step?.index ?? 0,
          done: step ? (live.outcomes ?? []).slice(0, step.index) : [],
        }
      : null,
    isResult,
    nextRoundComing,
  };
}
