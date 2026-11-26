import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { AppText } from '@/shared/ui';
import { blackAlpha, palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { MenuAnchor } from './ExerciseRowFrame';

const MENU_W = 240;
/** room the menu needs below its top edge before it flips above the ⋮ */
const MENU_H = 112;

/**
 * A row's ⋮ menu, opened beside the button: add the exercise to today's
 * practice (when it is a lesson exercise), or read about it. A tap anywhere
 * else closes it.
 */
export function ExerciseMenu({ anchor, onAdd, onAbout, onClose }: {
  /** where the ⋮ is; the menu is closed while null */
  anchor: MenuAnchor | null;
  /** absent for exercises a lesson can't hold (the breath timer) */
  onAdd?: () => void;
  onAbout: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  if (!anchor) return null;

  // right edge just left of the ⋮, top level with it — or above it near the bottom
  const right = anchor.x - spacing.xs;
  const top = anchor.y + MENU_H > height - spacing.xxl ? anchor.y + anchor.height - MENU_H : anchor.y - spacing.xs;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} accessibilityLabel={t('common.close')} onPress={onClose} />
      <Animated.View entering={FadeIn.duration(120)} style={[styles.menu, { top, left: Math.max(spacing.lg, right - MENU_W) }]}>
        {onAdd && <Item icon="duplicate-outline" label={t('exercises.menu.addToToday')} onPress={onAdd} />}
        <Item icon="book-outline" label={t('exercises.menu.about')} onPress={onAbout} />
      </Animated.View>
    </Modal>
  );
}

function Item({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="menuitem" onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <Ionicons name={icon} size={18} color={palette.textPrimary} />
      <AppText variant="body" numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    width: MENU_W,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: palette.iconWell,
    borderWidth: 1,
    borderColor: whiteAlpha(0.1),
    shadowColor: blackAlpha(1),
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 10 },
  pressed: { backgroundColor: whiteAlpha(0.06) },
});
