import { StyleSheet, View } from 'react-native';
import type { RangeGrowth } from '@/features/progress';
import { RangeBar } from '@/features/vocal-range';
import { AppText } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/**
 * The notes sung in tune, lowest to highest, and how far that has stretched
 * in the last month. Note names only — never cents or frequencies.
 */
export function CleanRange({ growth }: { growth: RangeGrowth | null }) {
  const { t } = useTranslation();
  if (!growth) {
    return (
      <AppText variant="small" color={palette.textFaint}>
        {t('progress.range.empty')}
      </AppText>
    );
  }

  const { now, higherBy, lowerBy } = growth;
  const lines: string[] = [];
  if (higherBy === null || lowerBy === null) lines.push(t('progress.range.tooEarly'));
  else {
    if (higherBy > 0) lines.push(t('progress.range.higher', { count: higherBy }));
    if (lowerBy > 0) lines.push(t('progress.range.lower', { count: lowerBy }));
    if (higherBy === 0 && lowerBy === 0) lines.push(t('progress.range.steady'));
  }

  return (
    <View>
      <RangeBar lowMidi={now.lowMidi} highMidi={now.highMidi} currentMidi={null} />
      {lines.map((line) => (
        <AppText key={line} variant="small" color={palette.textFaint} style={styles.line}>
          {line}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { marginTop: spacing.md },
});
