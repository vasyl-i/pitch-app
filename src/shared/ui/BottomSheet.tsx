import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { blackAlpha, palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { AppText } from './AppText';
import { useBottomInset } from './Screen';

/**
 * A sheet that slides up from the bottom over a dimmed screen; a tap on the
 * dim, or the system back gesture, closes it. Mounted only while `visible`,
 * so its content always opens fresh.
 */
export function BottomSheet({ visible, title, onClose, children }: PropsWithChildren<{ visible: boolean; title?: string; onClose: () => void }>) {
  const { t } = useTranslation();
  const bottomInset = useBottomInset();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={onClose} />
        <Animated.View entering={SlideInDown.duration(260)} style={[styles.sheet, { paddingBottom: bottomInset + spacing.md }]}>
          <View style={styles.handle} />
          {title && (
            <AppText variant="subtitle" style={styles.title}>
              {title}
            </AppText>
          )}
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: blackAlpha(0.6) },
  sheet: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: palette.surfaceSolid,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: whiteAlpha(0.2), marginBottom: spacing.md },
  title: { marginBottom: spacing.lg },
});
