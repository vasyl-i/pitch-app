import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { blur, palette, radii } from '@/shared/theme';

/**
 * The design's round glass icon button (48pt, outlined), as the back button
 * draws it — for close, share and other header actions.
 */
export function CircleIconButton({ icon, label, onPress, disabled }: { icon: ReactNode; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.pressed]}
    >
      <BlurView intensity={blur.card} tint="dark" style={styles.glass} />
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.outline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pressed: { opacity: 0.7 },
  glass: { ...StyleSheet.absoluteFill, borderRadius: radii.pill },
});
