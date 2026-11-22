import { memo } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/shared/ui';
import { palette } from '@/shared/theme';
import { formatNumber, useTranslation } from '@/shared/i18n';
import { useBreathBest } from '@/features/breath';
import { ExerciseRowFrame } from './ExerciseRowFrame';

/** the long-"sss" breath exercise, with the personal best under it */
export const BreathRow = memo(function BreathRow({ id, color, onPress }: { id: string; color: string; onPress: () => void }) {
  const { t } = useTranslation();
  const best = useBreathBest();
  return (
    <ExerciseRowFrame
      id={id}
      color={color}
      title={t('breath.title')}
      description={t('breath.rowDescription')}
      infoFooter={
        best !== null && (
          <AppText variant="caption" color={palette.accent} style={styles.best}>
            {t('breath.best', { seconds: formatNumber(best, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })}
          </AppText>
        )
      }
      onPress={onPress}
    />
  );
});

const styles = StyleSheet.create({
  best: { marginTop: 2 },
});
