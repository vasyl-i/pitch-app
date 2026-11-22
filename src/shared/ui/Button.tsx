import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { palette, radii, spacing } from '@/shared/theme';
import { AppText } from './AppText';

type Variant = 'primary' | 'accent' | 'ghost' | 'transparent';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: Variant;
  /** a small glyph after the title, e.g. a play triangle */
  trailingIcon?: ReactNode;
}

/**
 * Pill button atom: solid white primary, an accent-filled variant for the
 * sign-in flow, translucent glass ghost for secondary actions, bare text for
 * tertiary ones.
 */
export function Button({ title, variant = 'primary', trailingIcon, disabled, style, ...rest }: ButtonProps) {
  const textColor = variant === 'primary' || variant === 'accent' ? palette.buttonPrimaryText : palette.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled ? styles.disabled : pressed && styles.pressed,
        style as ViewStyle,
      ]}
      {...rest}
    >
      {variant === 'ghost' && (
        <>
          <BlurView style={styles.ghostBlur} />
          <View style={styles.ghostSurface} />
        </>
      )}
      <View style={styles.content}>
        <AppText variant="label" color={textColor} gradient={false}>
          {title}
        </AppText>
        {trailingIcon}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 58,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: palette.white },
  accent: { backgroundColor: palette.buttonPrimaryBg },
  ghost: { overflow: 'hidden' },
  transparent: {},
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.3 },
  ghostBlur: { ...StyleSheet.absoluteFill, backgroundColor: palette.ghost },
  ghostSurface: { ...StyleSheet.absoluteFill, backgroundColor: palette.surface },
});
