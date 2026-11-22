import type { PropsWithChildren, ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette, spacing } from '@/shared/theme';
import { AppBackground } from './AppBackground';

/**
 * Bottom padding for content that ends at the screen's bottom edge: the safe
 * area inset, but never flush to the edge when there is none (older Android,
 * iPhone SE) — buttons always keep some room below them.
 */
export function useBottomInset() {
  return Math.max(useSafeAreaInsets().bottom, spacing.lg);
}

/**
 * Screen scaffold atom: dark background + the app's atmospheric corner-glow
 * backdrop + safe area + standard padding, so every screen gets the same
 * premium background without repeating the effect.
 *
 * `backdrop` lets a specific screen swap in its own background without
 * touching this default for every other screen — omit it and behavior is
 * unchanged.
 *
 * `dismissKeyboard` wraps content in a pressable that dismisses the keyboard
 * on tap — useful for screens with text inputs.
 */
export function Screen({ children, style, backdrop, overlay, dismissKeyboard, avoidKeyboard, noHorizontalPadding, noBottomPadding }: PropsWithChildren<{ style?: ViewStyle; backdrop?: ReactNode; overlay?: ReactNode; dismissKeyboard?: boolean; avoidKeyboard?: boolean; noHorizontalPadding?: boolean; noBottomPadding?: boolean }>) {
  const bottomInset = useBottomInset();
  // padded from the provider's insets (known from launch), not a native
  // SafeAreaView: that one measures after mounting, so every new screen drew
  // its first frame under the status bar and then jumped down
  const insets = useSafeAreaInsets();

  const content = (
    <View
      style={[
        styles.content,
        { paddingBottom: noBottomPadding ? 0 : bottomInset },
        !noHorizontalPadding && styles.horizontalPadding,
        style,
      ]}
    >
      {children}
    </View>
  );

  const inner = dismissKeyboard ? (
    <Pressable style={styles.safe} onPress={Keyboard.dismiss} accessible={false}>
      {content}
    </Pressable>
  ) : content;

  return (
    <View style={styles.root}>
      {backdrop ?? <AppBackground />}
      <View style={[styles.safe, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}>
        {avoidKeyboard ? (
          <KeyboardAvoidingView
            style={styles.safe}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {inner}
          </KeyboardAvoidingView>
        ) : inner}
      </View>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: '100%', width: '100%', backgroundColor: palette.background },
  safe: { height: '100%', width: '100%' },
  content: { height: '100%', width: '100%', paddingTop: spacing.lg },
  horizontalPadding: { paddingHorizontal: spacing.lg },
});
