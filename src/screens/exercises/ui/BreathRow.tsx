import { memo } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/shared/ui';
import { palette } from '@/shared/theme';
import { formatNumber, useTranslation } from '@/shared/i18n';
import { useBreathBest } from '@/features/breath';
import { ExerciseRowFrame, type MenuAnchor } from './ExerciseRowFrame';

/** the long-"sss" breath exercise, with the personal best under it */
export const BreathRow = memo(function BreathRow({ id, onPress, onMenu }: {
  id: string;
  onPress: () => void;
  onMenu: (itemId: string, anchor: MenuAnchor) => void;
}) {
  const { t } = useTranslation();
  const best = useBreathBest();
  return (
    <ExerciseRowFrame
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
      onMenu={(anchor) => onMenu(id, anchor)}
    />
  );
});

const styles = StyleSheet.create({
  best: { marginTop: 2 },
});
