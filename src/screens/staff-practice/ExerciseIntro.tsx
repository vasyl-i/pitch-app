import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { soundedNotes, type Exercise } from '@/entities/exercise';
import { isGated } from '@/features/learning';
import { speedLevelsFor, useMelodyPreview } from '@/features/staff-practice';
import { AppText, BackButton, Button, Screen } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { HOW_TO_SING } from './howToSing';
import { useExerciseMeta } from './exerciseMeta';

// bundled .lottie: decoded natively (see RoundVisuals)
const LOVE_IT = require('../../../assets/lottie/love-it.lottie');
const MASCOT_SIZE = 240;

/**
 * The example plays brisker than the exercise's own tempo, so it is a quick
 * listen: about two-thirds up the speeds the exercise offers — above the
 * middle, never the fastest.
 */
function previewRate(exercise: Exercise): number {
  const levels = speedLevelsFor(exercise.notes);
  if (levels.length < 3) return levels[levels.length - 1] ?? 1;
  return levels[Math.min(levels.length - 2, Math.round((levels.length - 1) * 0.7))];
}

/**
 * What an exercise is and how to sing it, before it starts: its family, about
 * how long it takes and how hard it is, the technique note, a way to hear the
 * melody first, and Start.
 */
export function ExerciseIntro({ exercise, minutes, onBack, onStart }: {
  /** the exercise as its first round will sing it (key, notes) */
  exercise: Exercise;
  /** roughly how long the whole exercise takes */
  minutes: number;
  onBack: () => void;
  onStart: () => void;
}) {
  const { t } = useTranslation();
  const sounded = useMemo(() => soundedNotes(exercise), [exercise]);
  const preview = useMelodyPreview(sounded, previewRate(exercise));
  const meta = useExerciseMeta(exercise, minutes);

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <AppText variant="small" color={palette.textFaint} style={styles.meta}>
        {meta}
      </AppText>
      <AppText variant="headline" weight="bold" style={styles.title}>
        {exercise.title}
      </AppText>
      <AppText variant="body" color={palette.textSecondary}>
        {exercise.hint ?? HOW_TO_SING[exercise.category]}
      </AppText>
      {isGated(exercise) && (
        // power singing: always say when to stop
        <AppText variant="small" color={palette.textSecondary} style={styles.safety}>
          {t('learning.program.beltSafety')}
        </AppText>
      )}

      <View style={styles.art}>
        <LottieView source={LOVE_IT as unknown as { uri: string }} autoPlay loop style={styles.mascot} />
      </View>

      <Button
        title={preview.playing ? t('staff.intro.stopListening') : t('staff.intro.listen')}
        variant="ghost"
        onPress={preview.toggle}
        trailingIcon={<Ionicons name={preview.playing ? 'stop-outline' : 'play-outline'} size={18} color={palette.textPrimary} />}
      />
      <Button title={t('common.start')} onPress={onStart} style={styles.start} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { marginTop: spacing.xl },
  title: { marginTop: spacing.sm, marginBottom: spacing.md },
  safety: { marginTop: spacing.sm },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mascot: { width: MASCOT_SIZE, height: MASCOT_SIZE },
  start: { marginTop: spacing.md },
});
