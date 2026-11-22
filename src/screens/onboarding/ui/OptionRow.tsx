import type { ComponentType } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import { AppText, ProgressCircle } from '@/shared/ui';
import { palette, radii, spacing, whiteAlpha } from '@/shared/theme';

const ICON_SIZE = 20;
const MARK_SIZE = 16;

/** one answer on an onboarding question: icon, title and a line under it, and a mark when chosen */
export function OptionRow({ Icon, title, subtitle, selected, multi = false, onPress }: {
  Icon: ComponentType<SvgProps>;
  title: string;
  subtitle: string;
  selected: boolean;
  /** several may be chosen (a checkbox, not a radio) — for screen readers */
  multi?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Icon width={ICON_SIZE} height={ICON_SIZE} />
      </View>
      <View style={styles.text}>
        <AppText variant="small" weight="medium" color={palette.textPrimary}>
          {title}
        </AppText>
        <AppText variant="caption" color={palette.textFaint} gradient={false}>
          {subtitle}
        </AppText>
      </View>
      {selected ? (
        <ProgressCircle totalRounds={1} completedRounds={1} done size={MARK_SIZE} strokeWidth={0.5} />
      ) : (
        <View style={styles.mark} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
  },
  selected: { backgroundColor: whiteAlpha(0.1) },
  pressed: { opacity: 0.85 },
  icon: { width: ICON_SIZE, alignItems: 'center' },
  text: { flex: 1, gap: 2 },
  mark: { width: MARK_SIZE, height: MARK_SIZE, borderRadius: MARK_SIZE / 2, borderWidth: 1, borderColor: palette.textFaint },
});
