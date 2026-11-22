import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palette, spacing } from '@/shared/theme';
import { AppText } from './AppText';

/**
 * The title and subtitle every step of a flow opens with (onboarding, range
 * detection): a 32pt bold headline over a 16pt regular line, left-aligned.
 */
export function FlowHeading({ title, subtitle, style }: { title: string; subtitle?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style}>
      <AppText variant="headline" weight="bold">
        {title}
      </AppText>
      {subtitle !== undefined && (
        <AppText variant="body" weight="regular" color={palette.textSecondaryElevated} gradient={false} style={styles.subtitle}>
          {subtitle}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.md },
});
