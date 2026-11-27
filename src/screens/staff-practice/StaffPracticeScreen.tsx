import { useEffect, useState } from 'react';
import { runMode } from '@/features/staff-practice';
import { headphonesConnected } from '@/shared/audio';
import { Screen } from '@/shared/ui';
import { usePaywall, usePremiumStatus } from '@/features/subscription';
import type { RootScreenProps } from '@/app/navigation/types';
import { usePracticeRounds } from './usePracticeRounds';
import { StaffSession } from './session/StaffSession';
import { ExerciseIntro } from './ExerciseIntro';
import { HeadphonesScreen } from './HeadphonesScreen';
import { estimateMinutes } from './exerciseMeta';
import { useFirstDayExitGuard } from '../session/firstDay';
import { useLessonSessionStore, type LessonFinale } from '@/features/learning';

/** the open lesson step's finale, if it is one */
function activeFinale(): LessonFinale | undefined {
  const { steps, activeSlot } = useLessonSessionStore.getState();
  return steps.find((s) => s.slot === activeSlot)?.finale;
}

/**
 * The singer has gone past the headphones prompt since the app started: it
 * asks once per app session, not before every exercise of a daily plan.
 */
let headphonesPromptSeen = false;

/**
 * Where the screen is: the info screen, asking the device about headphones,
 * asking the singer to put them on, or the exercise itself.
 */
type Step = 'intro' | 'checking' | 'headphones' | 'run';

/**
 * A piano-roll exercise: its info screen first (unless `intro: false`), a
 * prompt for headphones when the melody will sound while they sing, then one `StaffSession` per
 * round, each in that round's key (see `usePracticeRounds`).
 */
export function StaffPracticeScreen({ navigation, route }: RootScreenProps<'MelodyPractice'>) {
  const guided = route.params.guided === true;
  // snapshotted: the step stays what it was when the screen opened
  const [finale] = useState(() => (guided ? activeFinale() : undefined));
  // sung along once, scrolling: a whole song (from the library, or a lesson's
  // finale) or a range run; any other lesson step sings its excerpt
  const whole = guided ? finale?.mode === 'whole-song' || finale?.mode === 'range-run' : route.params.whole === true;
  const rounds = usePracticeRounds(route.params.exerciseId, guided, whole, finale);
  const premium = usePremiumStatus().isPremium;
  const openPaywall = usePaywall('melody-practice');
  // a library row tap goes straight in; everything else reads the info screen first
  const hasIntro = route.params.intro !== false;
  const start: Step = runMode(rounds.exercise, whole).singAlongOnly ? 'checking' : 'run';
  const [step, setStep] = useState<Step>(hasIntro ? 'intro' : start);
  useEffect(() => {
    if (step !== 'checking') return;
    if (headphonesPromptSeen) {
      setStep('run');
      return;
    }
    let left = false;
    void headphonesConnected().then((connected) => {
      if (!left) setStep(connected ? 'run' : 'headphones');
    });
    return () => {
      left = true;
    };
  }, [step]);
  // a not-sure singer leaving their first day is asked whether they mean to
  useFirstDayExitGuard(navigation, guided);

  // the check is over in a few frames: nothing new is drawn for it
  if (step === 'checking' && !hasIntro) return <Screen />;

  if (step === 'headphones') {
    return (
      <HeadphonesScreen
        onBack={hasIntro ? () => setStep('intro') : navigation.goBack}
        onContinue={() => {
          headphonesPromptSeen = true;
          setStep('run');
        }}
      />
    );
  }

  if (step !== 'run') {
    return (
      <ExerciseIntro
        exercise={rounds.exercise}
        minutes={estimateMinutes(rounds.exercise, rounds.rate, rounds.rounds, whole)}
        onBack={navigation.goBack}
        onStart={() => setStep(start)}
      />
    );
  }

  return (
    <StaffSession
      // the round too: a range with room for one key repeats it, and each
      // round still needs a fresh run; not the rate: a new speed restarts the
      // run in place (see useStaffSession)
      key={`${rounds.exercise.id}-${whole}-${rounds.roundShift}-${rounds.round}`}
      navigation={navigation}
      guided={guided}
      whole={whole}
      exercise={rounds.exercise}
      shift={rounds.roundShift}
      round={rounds.round}
      rounds={rounds.rounds}
      endless={rounds.endless}
      keyChange={rounds.keyChange}
      ladderSpan={rounds.ladderSpan}
      onRoundDone={rounds.nextRound}
      onRoundRecorded={rounds.saveRoundDone}
      rate={rounds.rate}
      setRate={rounds.setRate}
      direction={rounds.direction}
      setDirection={rounds.setDirection}
      premium={premium}
      onLockedSpeed={openPaywall}
      // loop practice and the Hz readout have no switch on this screen yet
      loop={false}
      showHz={false}
    />
  );
}
