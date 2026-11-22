import { StyleSheet, View } from 'react-native';
import { Button, FlowHeading, FlowScreen } from '@/shared/ui';
import { useTranslation } from '@/shared/i18n';
import type { OnboardingScreenProps } from '@/app/navigation/types';
import SingingCat from '../../../assets/svg/cats/SingingCat';
import { onboardingProgress } from './steps';

/** the singing cat's artboard is 152 × 232 */
const CAT_WIDTH = 120;
const CAT_HEIGHT = (CAT_WIDTH * 232.124) / 152;

/** Before range detection: what's about to happen, the singing cat, and Start. */
export function VocalRangeStartScreen({ navigation }: OnboardingScreenProps<'RangeStart'>) {
  const { t } = useTranslation();
  return (
    <FlowScreen onBack={navigation.goBack} progress={onboardingProgress('RangeStart')}>
      <FlowHeading title={t('onboarding.rangeStart.title')} subtitle={t('onboarding.rangeStart.subtitle')} />
      <View style={styles.art}>
        <SingingCat width={CAT_WIDTH} height={CAT_HEIGHT} />
      </View>
      <Button title={t('common.start')} onPress={() => navigation.navigate('Lowest')} />
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  art: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 32 },
});
