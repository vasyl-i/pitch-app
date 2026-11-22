import { useState } from 'react';
import { usePaywall, usePremiumStatus } from '@/features/subscription';
import type { RootScreenProps } from '@/app/navigation/types';
import { usePracticeRounds } from './usePracticeRounds';
import { StaffSession } from './session/StaffSession';
import { ExerciseIntro } from './ExerciseIntro';
import { estimateMinutes } from './exerciseMeta';
import { useFirstDayExitGuard } from '../session/firstDay';

/**
 * A piano-roll exercise: its info screen first, then one `StaffSession` per
 * round, each in that round's key (see `usePracticeRounds`).
 */
export function StaffPracticeScreen({ navigation, route }: RootScreenProps<'MelodyPractice'>) {
  const guided = route.params.guided === true;
  // a whole song is a library choice; a lesson step always sings the excerpt
  const whole = route.params.whole === true && !guided;
  const rounds = usePracticeRounds(route.params.exerciseId, guided, whole);
  const premium = usePremiumStatus().isPremium;
  const openPaywall = usePaywall('melody-practice');
  const [started, setStarted] = useState(false);
  // a not-sure singer leaving their first day is asked whether they mean to
  useFirstDayExitGuard(navigation, guided);

  if (!started) {
    return (
      <ExerciseIntro
        exercise={rounds.exercise}
        minutes={estimateMinutes(rounds.exercise, rounds.rate, rounds.rounds, whole)}
        onBack={navigation.goBack}
        onStart={() => setStarted(true)}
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
