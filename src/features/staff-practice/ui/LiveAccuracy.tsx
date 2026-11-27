import { StyleSheet, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';
import { AnimatedText } from '@/shared/ui';
import { palette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { centsText, liveAccuracy } from '../model/livePitchDisplay';

/**
 * The sung note's accuracy beside the progress bar, e.g. '78%', and under it
 * the cents off ('-22¢') — Premium only: the free tier never shows cents.
 * Empty while silent. Drawn on the UI thread from shared values, like LiveReadout.
 */
export function LiveAccuracy({ showCents }: { showCents: boolean }) {
  const { t } = useTranslation();
  const template = t('staff.liveAccuracy', { value: '#' });
  const accuracyText = useDerivedValue(() => (Number.isNaN(liveAccuracy.value) ? '' : template.replace('#', `${liveAccuracy.value}`)));
  return (
    <View style={styles.box}>
      <AnimatedText text={accuracyText} color={palette.textPrimary} variant="subtitle" weight="medium" style={styles.text} />
      {showCents && <AnimatedText text={centsText} color={palette.textSecondary} variant="caption" style={styles.text} />}
    </View>
  );
}

const styles = StyleSheet.create({
  // fixed width: an animated text can't resize itself; fits '100%' and '+50¢'
  box: { width: 56, alignItems: 'flex-end' },
  text: { width: 56, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
