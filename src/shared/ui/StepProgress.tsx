import { StyleSheet, View } from 'react-native';
import { palette, radii } from '@/shared/theme';

/**
 * A flow's place as a row of dashes: one per step, the steps reached so far
 * filled in. Stretches to the width it is given.
 */
export function StepProgress({ step, total }: {
  /** steps reached, 1-based (the current one included) */
  step: number;
  total: number;
}) {
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: Math.min(step, total) }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.dash, i < step && styles.filled]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', gap: 6 },
  dash: { flex: 1, height: 3, borderRadius: radii.pill, backgroundColor: palette.borderSubtle },
  filled: { backgroundColor: palette.progressFill },
});
