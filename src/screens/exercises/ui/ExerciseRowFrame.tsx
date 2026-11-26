import { useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/shared/ui';
import { palette, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/** where a row's ⋮ sits on screen, for the menu to open beside it */
export interface MenuAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * One library row inside an open section: its name and a line under it, the
 * ⋮ menu on the right (a lock when it is locked), and any controls (level,
 * tempo) below. Locked rows are dimmed and open the paywall.
 */
export function ExerciseRowFrame({ title, description, infoFooter, locked, onPress, onMenu, children }: {
  title: string;
  description: ReactNode;
  /** under the description, e.g. the best score */
  infoFooter?: ReactNode;
  locked?: boolean;
  onPress: () => void;
  /** opens the row's menu (add to today, about) beside the ⋮ */
  onMenu: (anchor: MenuAnchor) => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const menuRef = useRef<View>(null);
  const openMenu = () => menuRef.current?.measureInWindow((x, y, width, height) => onMenu({ x, y, width, height }));

  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View style={[styles.card, pressed && styles.pressed]}>
          <View style={[styles.row, locked && styles.locked]}>
            <View style={styles.info}>
              <AppText variant="label" weight="medium" numberOfLines={1}>
                {title}
              </AppText>
              <AppText variant="caption" color={palette.textFaint} numberOfLines={1} style={styles.description}>
                {description}
              </AppText>
              {!locked && infoFooter}
            </View>
            {locked ? (
              <Ionicons name="lock-closed" size={16} color={palette.textFaint} />
            ) : (
              <Pressable
                ref={menuRef}
                accessibilityRole="button"
                accessibilityLabel={t('exercises.menu.label')}
                hitSlop={10}
                onPress={(e) => {
                  e.stopPropagation();
                  openMenu();
                }}
                style={styles.menu}
              >
                <Ionicons name="ellipsis-vertical" size={18} color={palette.textPrimary} />
              </Pressable>
            )}
          </View>
          {!locked && children}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: whiteAlpha(0.08),
  },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center' },
  locked: { opacity: 0.55 },
  info: { flex: 1 },
  description: { marginTop: spacing.xs },
  menu: { padding: spacing.xs, marginLeft: spacing.sm },
});
