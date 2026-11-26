import { StyleSheet, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { difficultyLabel, exerciseById } from '@/features/ear-training';
import { AppText, BackButton, Button, Screen } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// bundled .lottie: decoded natively (see RoundVisuals)
const LOVE_IT = require('../../../assets/lottie/love-it.lottie');
const MASCOT_SIZE = 240;

/**
 * An ear drill's info screen, shaped like a melody's (see ExerciseIntro):
 * what it is, at which level, and Start. Shown when the drill is opened
 * through About; a row tap skips it.
 */
export function DrillIntro({ exerciseId, difficultyId, onBack, onStart }: {
  exerciseId: string;
  difficultyId?: string;
  onBack: () => void;
  onStart: () => void;
}) {
  const { t } = useTranslation();
  const drill = exerciseById(exerciseId);
  const meta = [t('profile.picker.earDrills'), difficultyId && difficultyLabel(exerciseId, difficultyId)].filter(Boolean).join(' · ');

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <AppText variant="small" color={palette.textFaint} style={styles.meta}>
        {meta}
      </AppText>
      <AppText variant="headline" weight="bold" style={styles.title}>
        {drill?.title ?? ''}
      </AppText>
      <AppText variant="body" color={palette.textSecondary}>
        {drill?.tagline ?? ''}
      </AppText>

      <View style={styles.art}>
        <LottieView source={LOVE_IT as unknown as { uri: string }} autoPlay loop style={styles.mascot} />
      </View>

      <Button title={t('common.start')} onPress={onStart} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { marginTop: spacing.xl },
  title: { marginTop: spacing.sm, marginBottom: spacing.md },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mascot: { width: MASCOT_SIZE, height: MASCOT_SIZE },
});
