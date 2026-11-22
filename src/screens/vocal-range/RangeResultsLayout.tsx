import { StyleSheet, View } from 'react-native';
import { Button, FlowHeading, FlowScreen } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { ResultsCard } from '@/features/vocal-range';

/** the detected range on the score board, with "start over" and "save" at the bottom */
export function RangeResultsLayout({ title, subtitle, low, high, startOverLabel, saveLabel, onBack, onStartOver, onSave, progress, busy = false }: {
  title: string;
  subtitle?: string;
  low: number;
  high: number;
  startOverLabel: string;
  saveLabel: string;
  onBack: () => void;
  onStartOver: () => void;
  onSave: () => void;
  /** the flow's dashes beside the back button (onboarding) */
  progress?: { step: number; total: number };
  busy?: boolean;
}) {
  return (
    <FlowScreen onBack={onBack} progress={progress}>
      <FlowHeading title={title} subtitle={subtitle} />
      <View style={styles.card}>
        <ResultsCard low={low} high={high} success />
      </View>
      <View style={styles.actions}>
        <Button title={startOverLabel} variant="transparent" onPress={onStartOver} disabled={busy} />
        <Button title={saveLabel} onPress={onSave} disabled={busy} />
      </View>
    </FlowScreen>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xxl },
  actions: { gap: spacing.md },
});
