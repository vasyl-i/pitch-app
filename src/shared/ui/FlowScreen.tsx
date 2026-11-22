import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { spacing } from '@/shared/theme';
import { BackButton } from './BackButton';
import { Screen, useBottomInset } from './Screen';
import { StepProgress } from './StepProgress';

/**
 * A step of a flow (onboarding, range detection, its results): a fixed back
 * button — with the flow's progress beside it, when it has steps — then
 * content that fills the screen down to the home indicator.
 *
 * The content scrolls rather than clips when it doesn't fit a short phone.
 * A live screen whose layout must hold still (`scroll={false}`) is sized to
 * the space instead, and has to fit it with flexible parts of its own.
 */
export function FlowScreen({ onBack, progress, scroll = true, children }: PropsWithChildren<{
  /** omitted: no back button (the first step of a flow) */
  onBack?: () => void;
  /** where this step sits in the flow, drawn as dashes beside the back button */
  progress?: { step: number; total: number };
  scroll?: boolean;
}>) {
  const bottomInset = useBottomInset();
  const body = <View style={[styles.fill, { paddingBottom: bottomInset + spacing.lg }]}>{children}</View>;
  return (
    <Screen noBottomPadding>
      {(onBack || progress) && (
        <View style={styles.header}>
          {onBack ? <BackButton onPress={onBack} /> : <View style={styles.backSpace} />}
          {progress && <StepProgress step={progress.step} total={progress.total} />}
        </View>
      )}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  backSpace: { height: 48 },
  scroll: { flexGrow: 1 },
  fill: { flex: 1 },
});
