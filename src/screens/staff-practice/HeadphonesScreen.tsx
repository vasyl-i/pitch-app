import { StyleSheet, View } from 'react-native';
import { AppText, BackButton, Button, Screen } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import EarPods from '../../../assets/svg/EarPods';

/** the drawing's own bounds: the file names no viewBox */
const ART_VIEW_BOX = '42 45 143 137';
const ART_WIDTH = 128;
const ART_HEIGHT = (ART_WIDTH * 137) / 143;

/**
 * Before an exercise sung along with the melody, when no headphones are
 * connected: on the speaker the mic hears the melody as well as the singer.
 */
export function HeadphonesScreen({ onBack, onContinue }: { onBack: () => void; onContinue: () => void }) {
  const { t } = useTranslation();
  return (
    <Screen>
      <BackButton onPress={onBack} />
      <AppText variant="headline" weight="bold" style={styles.title}>
        {t('staff.headphones.title')}
      </AppText>
      <AppText variant="body" color={palette.textPrimary}>
        {t('staff.headphones.body')}
      </AppText>
      <View style={styles.art}>
        <EarPods width={ART_WIDTH} height={ART_HEIGHT} viewBox={ART_VIEW_BOX} />
      </View>
      <Button title={t('staff.headphones.go')} onPress={onContinue} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.xl, marginBottom: spacing.md },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
